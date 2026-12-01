import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/guard";
import { db } from "@/lib/db";
import sharp from "sharp";
import path from "path";
import fs from "fs/promises";

export async function POST(req: Request) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN", "STAFF"] });
  if (!guard.authorized) return guard.response;

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const altText = String(formData.get("alt") || "").trim();

    if (!file) {
      return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const rawBuffer = Buffer.from(bytes);

    // Compress & convert to WebP via sharp (preserving alpha)
    let outBuffer: Buffer = rawBuffer;
    let width: number | null = null;
    let height: number | null = null;
    let finalExt = ".webp";

    try {
      const pipeline = sharp(rawBuffer).rotate();
      const meta = await pipeline.metadata();
      const resized =
        meta.width && meta.width > 1920 ? pipeline.resize({ width: 1920 }) : pipeline;
      const webpResult = await resized
        .webp({ quality: 82 })
        .toBuffer({ resolveWithObject: true });
      outBuffer = webpResult.data;
      width = webpResult.info.width;
      height = webpResult.info.height;
    } catch (sharpErr) {
      console.warn("WebP conversion skipped (non-raster or unsupported):", sharpErr);
      finalExt = path.extname(file.name || "upload.png").toLowerCase() || ".png";
    }

    const originalName = file.name || "upload";
    const baseName = path
      .basename(originalName, path.extname(originalName))
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, "-");
    const uniqueName = `${baseName}-${Date.now()}${finalExt}`;

    // Cloudinary adapter if environment keys exist
    if (
      process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
    ) {
      try {
        const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
        const uploadUrl = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;
        const cloudFormData = new FormData();
        const base64 = outBuffer.toString("base64");
        cloudFormData.append(
          "file",
          `data:${finalExt === ".webp" ? "image/webp" : file.type || "image/png"};base64,${base64}`
        );
        cloudFormData.append(
          "upload_preset",
          process.env.CLOUDINARY_UPLOAD_PRESET || "ozelis_uploads"
        );

        const cloudRes = await fetch(uploadUrl, {
          method: "POST",
          body: cloudFormData,
        });

        if (cloudRes.ok) {
          const cloudData = await cloudRes.json();
          const media = await db.media.create({
            data: {
              url: cloudData.secure_url,
              alt: altText || baseName.replace(/-/g, " "),
              width,
              height,
            },
          });
          return NextResponse.json({
            success: true,
            url: cloudData.secure_url,
            name: uniqueName,
            media,
            provider: "cloudinary",
          });
        }
      } catch (cloudErr) {
        console.warn("Cloudinary upload failed, falling back to local storage:", cloudErr);
      }
    }

    // Default Local Storage Adapter (/public/uploads)
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadsDir, { recursive: true });

    const filePath = path.join(uploadsDir, uniqueName);
    await fs.writeFile(filePath, outBuffer);

    const publicUrl = `/uploads/${uniqueName}`;
    const media = await db.media.create({
      data: {
        url: publicUrl,
        alt: altText || baseName.replace(/-/g, " "),
        width,
        height,
      },
    });

    return NextResponse.json({
      success: true,
      url: publicUrl,
      name: uniqueName,
      media,
      provider: "local",
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Failed to process file upload." }, { status: 500 });
  }
}

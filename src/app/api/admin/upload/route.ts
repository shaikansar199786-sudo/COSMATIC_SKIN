import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/guard";
import path from "path";
import fs from "fs/promises";

export async function POST(req: Request) {
  const guard = await requireAdmin(req);
  if (!guard.authorized) return guard.response;

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Sanitize filename and create unique timestamped name
    const originalName = file.name || "upload.png";
    const ext = path.extname(originalName).toLowerCase() || ".png";
    const baseName = path
      .basename(originalName, ext)
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, "-");
    const uniqueName = `${baseName}-${Date.now()}${ext}`;

    // Cloudinary adapter if environment keys exist
    if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
      try {
        console.log("[Storage Provider: Cloudinary] Uploading image...");
        // Cloudinary direct REST API upload
        const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
        const uploadUrl = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;
        const cloudFormData = new FormData();
        const base64 = buffer.toString("base64");
        cloudFormData.append("file", `data:${file.type || "image/png"};base64,${base64}`);
        cloudFormData.append("upload_preset", process.env.CLOUDINARY_UPLOAD_PRESET || "ozelis_uploads");

        const cloudRes = await fetch(uploadUrl, {
          method: "POST",
          body: cloudFormData,
        });

        if (cloudRes.ok) {
          const cloudData = await cloudRes.json();
          return NextResponse.json({
            success: true,
            url: cloudData.secure_url,
            name: uniqueName,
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
    await fs.writeFile(filePath, buffer);

    const publicUrl = `/uploads/${uniqueName}`;

    return NextResponse.json({
      success: true,
      url: publicUrl,
      name: uniqueName,
      provider: "local",
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Failed to process file upload." }, { status: 500 });
  }
}


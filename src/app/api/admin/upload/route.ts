import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/guard";
import { db } from "@/lib/db";
import { isS3Configured, uploadBufferToS3, type S3Target } from "@/lib/s3";
import sharp from "sharp";
import ffmpegPath from "ffmpeg-static";
import { execFile } from "child_process";
import { promisify } from "util";
import os from "os";
import path from "path";
import fs from "fs/promises";

const execFileAsync = promisify(execFile);

const S3_ALLOWED_FOLDERS = new Set<S3Target>(["products", "banners", "videos", "offers"]);
const MAX_UPLOAD_BYTES = 25 * 1024 * 1024; // 25 MB for images
const MAX_VIDEO_BYTES = 10 * 1024 * 1024; // 10 MB for videos
const VIDEO_WARN_BYTES = 3 * 1024 * 1024; // 3 MB recommendation threshold
const VIDEO_COMPRESS_MESSAGE =
  "Compress this video before uploading (720p, no sound recommended)";
const ALLOWED_EXTENSIONS = new Set([
  ".webp", ".jpg", ".jpeg", ".png", ".avif", ".gif",
  ".mp4", ".webm", ".mov", ".m4v", ".ogg",
]);
const ALLOWED_MIME_TYPES = new Set([
  "image/webp",
  "image/jpeg",
  "image/png",
  "image/avif",
  "image/gif",
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "video/x-m4v",
  "video/ogg",
]);

export async function POST(req: Request) {
  const guard = await requireAdmin(req, { allowedRoles: ["ADMIN", "STAFF"] });
  if (!guard.authorized) return guard.response;

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const altText = String(formData.get("alt") || "").trim();
    const folder = String(formData.get("folder") || "").trim().toLowerCase();

    if (!file) {
      return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
    }

    const originalExt = path.extname(file.name || "").toLowerCase();
    const mime = (file.type || "").toLowerCase();
    const isVideo =
      mime.startsWith("video/") ||
      [".mp4", ".webm", ".mov", ".m4v", ".ogg"].includes(originalExt);

    if (isVideo && file.size > MAX_VIDEO_BYTES) {
      return NextResponse.json(
        {
          error: `Video too large (max 10 MB). ${VIDEO_COMPRESS_MESSAGE}.`,
        },
        { status: 400 }
      );
    }

    if (!isVideo && file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "File too large. Maximum allowed size is 25 MB." },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const rawBuffer = Buffer.from(bytes);

    if (
      !originalExt ||
      !ALLOWED_EXTENSIONS.has(originalExt) ||
      (mime && !ALLOWED_MIME_TYPES.has(mime)) ||
      mime === "image/svg+xml" ||
      mime.includes("html") ||
      mime.includes("javascript")
    ) {
      return NextResponse.json(
        { error: "Unsupported or unsafe file type." },
        { status: 400 }
      );
    }

    const skipSharp = isVideo || mime === "image/gif" || originalExt === ".gif";
    const compressVideo = String(formData.get("compressVideo") || "") === "true";
    let videoNotice: string | null =
      isVideo && file.size > VIDEO_WARN_BYTES ? VIDEO_COMPRESS_MESSAGE : null;
    let videoCompressed = false;

    // Compress & convert raster images to WebP via sharp (preserving alpha); optionally compress background videos > 3 MB
    let outBuffer: Buffer = rawBuffer;
    let width: number | null = null;
    let height: number | null = null;
    let finalExt = originalExt || ".png";

    if (isVideo && file.size > VIDEO_WARN_BYTES && compressVideo && ffmpegPath) {
      const tmpId = `ozelis-vid-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const inTmp = path.join(os.tmpdir(), `${tmpId}${originalExt || ".mp4"}`);
      const outTmp = path.join(os.tmpdir(), `${tmpId}-compressed.mp4`);
      try {
        await fs.writeFile(inTmp, rawBuffer);
        await execFileAsync(
          ffmpegPath,
          [
            "-y",
            "-i",
            inTmp,
            "-vf",
            "scale='min(1280,iw)':-2",
            "-c:v",
            "libx264",
            "-crf",
            "28",
            "-preset",
            "veryfast",
            "-movflags",
            "+faststart",
            "-an",
            outTmp,
          ],
          { timeout: 60000 }
        );
        const compressedBuf = await fs.readFile(outTmp);
        if (compressedBuf.length > 0 && compressedBuf.length < rawBuffer.length) {
          outBuffer = compressedBuf;
          finalExt = ".mp4";
          videoCompressed = true;
          videoNotice = `Video compressed to 720p H.264 (no audio): ${Math.round(
            rawBuffer.length / 1024
          )} KB → ${Math.round(compressedBuf.length / 1024)} KB.`;
        }
      } catch (ffmpegErr) {
        console.warn("Video compression skipped:", ffmpegErr);
      } finally {
        await fs.unlink(inTmp).catch(() => {});
        await fs.unlink(outTmp).catch(() => {});
      }
    }

    if (!skipSharp) {
      try {
        const pipeline = sharp(rawBuffer).rotate();
        const meta = await pipeline.metadata();
        const resized =
          meta.width && meta.width > 1600 ? pipeline.resize({ width: 1600 }) : pipeline;
        const webpResult = await resized
          .webp({ quality: 75 })
          .toBuffer({ resolveWithObject: true });
        outBuffer = webpResult.data;
        width = webpResult.info.width;
        height = webpResult.info.height;
        finalExt = ".webp";
      } catch (sharpErr) {
        console.warn("WebP conversion skipped (non-raster or unsupported):", sharpErr);
        finalExt = originalExt || ".png";
      }
    }

    const originalName = file.name || "upload";
    const baseName = path
      .basename(originalName, path.extname(originalName))
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, "-");
    const uniqueName = `${baseName}-${Date.now()}${finalExt}`;
    const contentType =
      finalExt === ".webp"
        ? "image/webp"
        : videoCompressed
        ? "video/mp4"
        : file.type || "image/png";

    // AWS S3 adapter — ONLY for product and banner images (never falls back to local disk)
    if (S3_ALLOWED_FOLDERS.has(folder as S3Target)) {
      const target = folder as S3Target;
      if (!isS3Configured(target)) {
        return NextResponse.json(
          { error: `AWS S3 is not configured for ${target} image uploads.` },
          { status: 500 }
        );
      }
      const s3Key = `${target}/${uniqueName}`;
      await uploadBufferToS3({
        key: s3Key,
        body: outBuffer,
        contentType,
        target,
      });
      const publicUrl = `/api/media/s3/${s3Key}`;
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
        provider: "s3",
        videoNotice,
        videoCompressed,
      });
    }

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
      videoNotice,
      videoCompressed,
    });
  } catch (error: any) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to process file upload." },
      { status: 500 }
    );
  }
}

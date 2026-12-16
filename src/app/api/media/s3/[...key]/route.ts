import { NextResponse } from "next/server";
import { getObjectFromS3, isS3Configured, type S3Target } from "@/lib/s3";

export async function GET(
  req: Request,
  { params }: { params: { key: string[] } }
) {
  const segments = params.key || [];
  if (segments.some((s) => s === ".." || s === "." || s.includes("\\"))) {
    return NextResponse.json({ error: "Invalid key" }, { status: 400 });
  }
  const key = segments.join("/");
  const target: S3Target | null = key.startsWith("products/")
    ? "products"
    : key.startsWith("banners/")
    ? "banners"
    : key.startsWith("videos/")
    ? "videos"
    : key.startsWith("offers/")
    ? "offers"
    : null;

  if (!target) {
    return NextResponse.json({ error: "Invalid key" }, { status: 400 });
  }

  if (!isS3Configured(target)) {
    return NextResponse.json({ error: "S3 not configured" }, { status: 500 });
  }

  try {
    const rangeHeader = req.headers.get("range");
    const s3Res = await getObjectFromS3(key, target, rangeHeader);
    if (!s3Res.ok && s3Res.status !== 206) {
      return new NextResponse("Not found", { status: s3Res.status });
    }

    const rawType = (s3Res.headers.get("content-type") || "image/webp").toLowerCase();
    const contentType =
      rawType.startsWith("image/") && rawType !== "image/svg+xml"
        ? rawType
        : rawType.startsWith("video/")
        ? rawType
        : "application/octet-stream";
    const headers: Record<string, string> = {
      "Content-Type": contentType,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=31536000, immutable",
      "Accept-Ranges": s3Res.headers.get("accept-ranges") || "bytes",
    };
    const contentLength = s3Res.headers.get("content-length");
    if (contentLength) {
      headers["Content-Length"] = contentLength;
    }
    const contentRange = s3Res.headers.get("content-range");
    if (contentRange) {
      headers["Content-Range"] = contentRange;
    }

    const status = s3Res.status === 206 ? 206 : 200;

    if (s3Res.body) {
      return new NextResponse(s3Res.body, {
        status,
        headers,
      });
    }

    const buffer = await s3Res.arrayBuffer();
    return new NextResponse(buffer, {
      status,
      headers,
    });
  } catch (err) {
    console.error("S3 proxy error:", err);
    return new NextResponse("Error loading image", { status: 500 });
  }
}

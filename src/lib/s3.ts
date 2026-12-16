import crypto from "crypto";

export type S3Target = "products" | "banners" | "videos" | "offers";

interface S3Config {
  accessKeyId: string;
  secretAccessKey: string;
  bucket: string;
  region: string;
}

function getS3Config(target: S3Target = "products"): S3Config | null {
  const accessKeyId =
    target === "banners"
      ? process.env.AWS_S3_BANNER_ACCESS_KEY_ID
      : target === "videos"
      ? process.env.AWS_S3_VIDEO_ACCESS_KEY_ID
      : target === "offers"
      ? process.env.AWS_S3_OFFER_ACCESS_KEY_ID
      : process.env.AWS_S3_ACCESS_KEY_ID;
  const secretAccessKey =
    target === "banners"
      ? process.env.AWS_S3_BANNER_SECRET_ACCESS_KEY
      : target === "videos"
      ? process.env.AWS_S3_VIDEO_SECRET_ACCESS_KEY
      : target === "offers"
      ? process.env.AWS_S3_OFFER_SECRET_ACCESS_KEY
      : process.env.AWS_S3_SECRET_ACCESS_KEY;
  const bucket =
    target === "banners"
      ? process.env.AWS_S3_BANNER_BUCKET
      : target === "videos"
      ? process.env.AWS_S3_VIDEO_BUCKET
      : target === "offers"
      ? process.env.AWS_S3_OFFER_BUCKET
      : process.env.AWS_S3_BUCKET;
  const region =
    target === "banners"
      ? process.env.AWS_S3_BANNER_REGION
      : target === "videos"
      ? process.env.AWS_S3_VIDEO_REGION
      : target === "offers"
      ? process.env.AWS_S3_OFFER_REGION
      : process.env.AWS_S3_REGION;

  if (!accessKeyId || !secretAccessKey || !bucket || !region) return null;
  return { accessKeyId, secretAccessKey, bucket, region };
}

function hmacSha256(key: Buffer | string, data: string): Buffer {
  return crypto.createHmac("sha256", key).update(data, "utf8").digest();
}

function sha256Hex(data: Buffer | string): string {
  return crypto.createHash("sha256").update(data).digest("hex");
}

function encodeS3Key(key: string): string {
  return key
    .split("/")
    .map((seg) => encodeURIComponent(seg))
    .join("/");
}

function signS3Request(params: {
  cfg: S3Config;
  method: "GET" | "PUT";
  encodedKey: string;
  payload: Buffer | string;
  contentType?: string;
}) {
  const host = `${params.cfg.bucket}.s3.${params.cfg.region}.amazonaws.com`;
  const endpoint = `https://${host}/${params.encodedKey}`;
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const payloadHash = sha256Hex(params.payload);

  const canonicalHeaders =
    (params.contentType ? `content-type:${params.contentType}\n` : "") +
    `host:${host}\n` +
    `x-amz-content-sha256:${payloadHash}\n` +
    `x-amz-date:${amzDate}\n`;

  const signedHeaders = params.contentType
    ? "content-type;host;x-amz-content-sha256;x-amz-date"
    : "host;x-amz-content-sha256;x-amz-date";

  const canonicalRequest = [
    params.method,
    `/${params.encodedKey}`,
    "",
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join("\n");

  const credentialScope = `${dateStamp}/${params.cfg.region}/s3/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const kDate = hmacSha256(`AWS4${params.cfg.secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, params.cfg.region);
  const kService = hmacSha256(kRegion, "s3");
  const kSigning = hmacSha256(kService, "aws4_request");
  const signature = crypto
    .createHmac("sha256", kSigning)
    .update(stringToSign, "utf8")
    .digest("hex");

  const authorization =
    `AWS4-HMAC-SHA256 Credential=${params.cfg.accessKeyId}/${credentialScope}, ` +
    `SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const headers: Record<string, string> = {
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": amzDate,
    Authorization: authorization,
  };
  if (params.contentType) {
    headers["Content-Type"] = params.contentType;
  }

  return { endpoint, headers };
}

export function isS3Configured(target: S3Target = "products"): boolean {
  return getS3Config(target) !== null;
}

/**
 * Uploads a buffer to AWS S3 using Signature Version 4.
 */
export async function uploadBufferToS3(params: {
  key: string;
  body: Buffer;
  contentType: string;
  target?: S3Target;
}): Promise<string> {
  const cfg = getS3Config(params.target || "products");
  if (!cfg) {
    throw new Error(`AWS S3 (${params.target || "products"}) is not configured.`);
  }

  const { endpoint, headers } = signS3Request({
    cfg,
    method: "PUT",
    encodedKey: encodeS3Key(params.key),
    payload: params.body,
    contentType: params.contentType,
  });

  const res = await fetch(endpoint, {
    method: "PUT",
    headers: {
      ...headers,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
    body: new Uint8Array(params.body),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`S3 upload failed (${res.status}): ${errText}`);
  }

  return endpoint;
}

/**
 * Fetches an object from AWS S3 using Signature Version 4.
 */
export async function getObjectFromS3(
  key: string,
  target: S3Target = "products",
  rangeHeader?: string | null
): Promise<Response> {
  const cfg = getS3Config(target);
  if (!cfg) {
    throw new Error(`AWS S3 (${target}) is not configured.`);
  }

  const { endpoint, headers } = signS3Request({
    cfg,
    method: "GET",
    encodedKey: encodeS3Key(key),
    payload: "",
  });

  const fetchHeaders = rangeHeader ? { ...headers, Range: rangeHeader } : headers;
  return fetch(endpoint, { method: "GET", headers: fetchHeaders, cache: "no-store" });
}

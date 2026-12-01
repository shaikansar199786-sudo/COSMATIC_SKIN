/* eslint-disable @typescript-eslint/no-var-requires */
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

sharp.cache(false);

const IMAGES_DIR = path.join(process.cwd(), "public", "images");
const MAX_BYTES = 200 * 1024; // 200 KB

function walk(dir) {
  let results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results = results.concat(walk(fullPath));
    } else if (/\.(png|jpe?g|webp)$/i.test(entry.name)) {
      results.push(fullPath);
    }
  }
  return results;
}

function getMaxDimension(filePath) {
  const rel = path.relative(IMAGES_DIR, filePath).replace(/\\/g, "/");
  if (
    rel.startsWith("categories/") ||
    rel.startsWith("products/") ||
    rel.startsWith("creators/")
  ) {
    return 600;
  }
  if (rel.includes("logo")) {
    return 480;
  }
  return 1600;
}

async function encodeWebpUnderLimit(inputBuffer, maxDim) {
  let quality = 80;
  let buffer = await sharp(inputBuffer)
    .resize({ width: maxDim, height: maxDim, fit: "inside", withoutEnlargement: true })
    .webp({ quality, effort: 5 })
    .toBuffer();

  while (buffer.length > MAX_BYTES && quality > 35) {
    quality -= 10;
    buffer = await sharp(inputBuffer)
      .resize({ width: maxDim, height: maxDim, fit: "inside", withoutEnlargement: true })
      .webp({ quality, effort: 6 })
      .toBuffer();
  }

  return buffer;
}

async function main() {
  if (!fs.existsSync(IMAGES_DIR)) {
    console.error("public/images directory not found.");
    process.exit(1);
  }

  const files = walk(IMAGES_DIR);
  console.log(`Found ${files.length} image files in public/images...`);

  for (const filePath of files) {
    const ext = path.extname(filePath).toLowerCase();
    const maxDim = getMaxDimension(filePath);
    const webpPath = ext === ".webp" ? filePath : filePath.replace(/\.(png|jpe?g)$/i, ".webp");

    try {
      const inputBuffer = fs.readFileSync(filePath);
      const webpBuffer = await encodeWebpUnderLimit(inputBuffer, maxDim);
      fs.writeFileSync(webpPath, webpBuffer);

      // Also resize oversized PNG/JPG originals so DB-referenced URLs stay lightweight
      if ((ext === ".png" || ext === ".jpg" || ext === ".jpeg") && inputBuffer.length > MAX_BYTES) {
        let fallbackBuf;
        if (ext === ".png") {
          fallbackBuf = await sharp(inputBuffer)
            .resize({ width: maxDim, height: maxDim, fit: "inside", withoutEnlargement: true })
            .png({ compressionLevel: 9, palette: true, quality: 75 })
            .toBuffer();
        } else {
          fallbackBuf = await sharp(inputBuffer)
            .resize({ width: maxDim, height: maxDim, fit: "inside", withoutEnlargement: true })
            .jpeg({ quality: 75, mozjpeg: true })
            .toBuffer();
        }
        fs.writeFileSync(filePath, fallbackBuf);
      }

      const rel = path.relative(IMAGES_DIR, webpPath);
      console.log(`✓ ${rel} -> ${(webpBuffer.length / 1024).toFixed(1)} KB (max ${maxDim}px)`);
    } catch (err) {
      console.error(`✗ Failed ${filePath}:`, err.message);
    }
  }
}

main();

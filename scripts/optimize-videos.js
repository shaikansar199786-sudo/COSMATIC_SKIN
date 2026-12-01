/* eslint-disable @typescript-eslint/no-var-requires */
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const ffmpegPath = require("ffmpeg-static");

const VIDEOS_DIR = path.join(process.cwd(), "public", "videos");
const MAX_BYTES = 3 * 1024 * 1024; // 3 MB

function main() {
  if (!ffmpegPath || !fs.existsSync(VIDEOS_DIR)) {
    console.error("ffmpeg-static or public/videos not found.");
    process.exit(1);
  }

  const files = fs.readdirSync(VIDEOS_DIR).filter((f) => f.endsWith(".mp4"));
  for (const file of files) {
    const fullPath = path.join(VIDEOS_DIR, file);
    const stat = fs.statSync(fullPath);
    if (stat.size <= MAX_BYTES) {
      console.log(`✓ ${file} already ${(stat.size / 1024 / 1024).toFixed(2)} MB (<= 3MB)`);
      continue;
    }

    const tmpPath = path.join(VIDEOS_DIR, `tmp-${file}`);
    console.log(`Compressing ${file} (${(stat.size / 1024 / 1024).toFixed(2)} MB)...`);
    try {
      execFileSync(
        ffmpegPath,
        [
          "-y",
          "-i",
          fullPath,
          "-vf",
          "scale='min(720,iw)':-2",
          "-c:v",
          "libx264",
          "-crf",
          "28",
          "-preset",
          "veryfast",
          "-movflags",
          "+faststart",
          "-an",
          tmpPath,
        ],
        { stdio: "inherit" }
      );
      const newStat = fs.statSync(tmpPath);
      fs.renameSync(tmpPath, fullPath);
      console.log(`✓ ${file} compressed to ${(newStat.size / 1024 / 1024).toFixed(2)} MB`);
    } catch (err) {
      if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
      console.error(`✗ Failed compressing ${file}:`, err.message);
    }
  }
}

main();


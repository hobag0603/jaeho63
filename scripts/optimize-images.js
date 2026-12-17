#!/usr/bin/env node
/**
 * Automatic portfolio image optimizer for parkjaeho.kr
 * - Resizes/compresses large project images in-place (max 2000x2400, MozJPEG q84)
 * - Skips already-optimized images (<=2000x2400 and <=450KB) to avoid quality loss on re-runs
 * - Generates lightweight WebP thumbnails (max 800px wide) under images/_thumbs/ for works.html
 */

const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

// Disable libvips file cache to prevent stale reads after overwriting files in-place
sharp.cache(false);

const IMAGES_DIR = path.resolve(__dirname, "..", "images");
const THUMBS_DIR = path.join(IMAGES_DIR, "_thumbs");

const MAX_WIDTH = 2000;
const MAX_HEIGHT = 2400;
const SKIP_SIZE_BYTES = 450 * 1024;
const JPEG_QUALITY = 84;

const THUMB_MAX_WIDTH = 800;
const THUMB_WEBP_QUALITY = 80;

const SUPPORTED_EXTS = new Set([".jpg", ".jpeg", ".png"]);
const SHARP_OPTS = { failOn: "error", limitInputPixels: false };

function walk(dir, results = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "_thumbs" || entry.name.startsWith(".")) continue;
      walk(full, results);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (SUPPORTED_EXTS.has(ext)) {
        results.push(full);
      }
    }
  }
  return results;
}

async function generateThumbWebp(srcBuf, srcMtimeMs, relPath, force = false) {
  const parsed = path.parse(relPath);
  const outRel = path.join(parsed.dir, `${parsed.name}.webp`);
  const outPath = path.join(THUMBS_DIR, outRel);

  if (!force && fs.existsSync(outPath)) {
    const outStat = fs.statSync(outPath);
    if (outStat.mtimeMs >= srcMtimeMs) {
      return { created: false, outPath };
    }
  }

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const buf = await sharp(srcBuf, SHARP_OPTS)
    .rotate()
    .resize({
      width: THUMB_MAX_WIDTH,
      height: THUMB_MAX_WIDTH,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: THUMB_WEBP_QUALITY, effort: 5 })
    .toBuffer();

  fs.writeFileSync(outPath, buf);
  return { created: true, outPath, bytes: buf.length };
}

async function optimizeImage(filePath) {
  const relPath = path.relative(IMAGES_DIR, filePath);
  // Keep top-level site assets (e.g. shark.png) untouched
  if (!relPath.includes(path.sep)) {
    return { skipped: true, reason: "root-asset" };
  }

  const ext = path.extname(filePath).toLowerCase();
  const baseName = path.basename(filePath, ext).toLowerCase();
  const stat = fs.statSync(filePath);
  const origSize = stat.size;
  let currentBuf = fs.readFileSync(filePath);

  let meta;
  try {
    meta = await sharp(currentBuf, SHARP_OPTS).metadata();
  } catch (err) {
    console.warn(`[WARN] Could not read metadata: ${relPath} (${err.message})`);
    return { skipped: true, reason: "metadata-error" };
  }

  const width = meta.width || 0;
  const height = meta.height || 0;
  const needsResize = width > MAX_WIDTH || height > MAX_HEIGHT;
  const needsCompress = origSize > SKIP_SIZE_BYTES;

  let optimized = false;
  let newSize = origSize;

  if (needsResize || needsCompress) {
    try {
      let pipeline = sharp(currentBuf, SHARP_OPTS).rotate();
      if (needsResize) {
        pipeline = pipeline.resize({
          width: MAX_WIDTH,
          height: MAX_HEIGHT,
          fit: "inside",
          withoutEnlargement: true,
        });
      }

      let outBuf;
      if (ext === ".jpg" || ext === ".jpeg") {
        outBuf = await pipeline
          .jpeg({
            quality: JPEG_QUALITY,
            progressive: true,
            mozjpeg: true,
          })
          .toBuffer();
      } else if (ext === ".png") {
        outBuf = await pipeline
          .png({
            compressionLevel: 9,
            adaptiveFiltering: true,
          })
          .toBuffer();
      }

      if (outBuf && outBuf.length < origSize * 0.95) {
        fs.writeFileSync(filePath, outBuf);
        currentBuf = outBuf;
        newSize = outBuf.length;
        optimized = true;
      }
    } catch (err) {
      console.warn(`[WARN] Could not optimize ${relPath}: ${err.message}`);
    }
  }

  let thumbInfo = null;
  if (baseName === "thumb") {
    try {
      const mtimeMs = optimized ? Date.now() : stat.mtimeMs;
      thumbInfo = await generateThumbWebp(currentBuf, mtimeMs, relPath, optimized);
    } catch (err) {
      console.warn(`[WARN] Could not generate thumb for ${relPath}: ${err.message}`);
    }
  }

  return {
    relPath,
    origSize,
    newSize,
    optimized,
    thumbInfo,
  };
}

async function main() {
  if (!fs.existsSync(IMAGES_DIR)) {
    console.error(`Images directory not found: ${IMAGES_DIR}`);
    process.exit(1);
  }

  const files = walk(IMAGES_DIR);
  let totalOrig = 0;
  let totalAfter = 0;
  let optimizedCount = 0;
  let thumbCount = 0;

  for (const file of files) {
    const res = await optimizeImage(file);
    if (res.skipped) continue;
    totalOrig += res.origSize;
    totalAfter += res.newSize;
    if (res.optimized) {
      optimizedCount++;
      const origMB = (res.origSize / 1024 / 1024).toFixed(2);
      const newKB = (res.newSize / 1024).toFixed(0);
      console.log(`[OPT] ${res.relPath}: ${origMB} MB -> ${newKB} KB`);
    }
    if (res.thumbInfo && res.thumbInfo.created) {
      thumbCount++;
      const thumbKB = (res.thumbInfo.bytes / 1024).toFixed(0);
      console.log(`[THUMB] ${path.relative(IMAGES_DIR, res.thumbInfo.outPath)}: ${thumbKB} KB`);
    }
  }

  const origMB = (totalOrig / 1024 / 1024).toFixed(2);
  const afterMB = (totalAfter / 1024 / 1024).toFixed(2);
  const savedPct = totalOrig > 0 ? (((totalOrig - totalAfter) / totalOrig) * 100).toFixed(1) : "0.0";
  console.log(`\nDone! Scanned ${files.length} images.`);
  console.log(`Optimized: ${optimizedCount} files | Generated thumbs: ${thumbCount} files`);
  console.log(`Total size: ${origMB} MB -> ${afterMB} MB (saved ${savedPct}%)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

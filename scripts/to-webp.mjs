/**
 * Convert public PNG/JPG assets to compressed WebP and rewrite source refs.
 *
 * Usage: node scripts/to-webp.mjs
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const publicDir = path.join(root, "public");

const IMAGE_EXTS = new Set([".png", ".jpg", ".jpeg"]);
const CODE_EXTS = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".css", ".json"]);
const SKIP_DIRS = new Set(["node_modules", ".next", ".next-dev", "public_html", ".git"]);

/** Photos / mockups: resize + lossy WebP. Logos keep full res + higher quality. */
const MAX_WIDTH = 1920;
const PHOTO_QUALITY = 78;
const LOGO_QUALITY = 90;

async function walk(dir, filter) {
  const out = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      out.push(...(await walk(full, filter)));
    } else if (filter(full, entry.name)) {
      out.push(full);
    }
  }
  return out;
}

function isLogo(file) {
  const rel = path.relative(publicDir, file).replaceAll("\\", "/");
  return rel.startsWith("logos/") || /transparent/i.test(path.basename(file));
}

async function convertOne(file) {
  const ext = path.extname(file).toLowerCase();
  const outPath = file.slice(0, -ext.length) + ".webp";
  const input = sharp(file, { failOn: "none" });
  const meta = await input.metadata();
  const logo = isLogo(file);

  let pipeline = sharp(file, { failOn: "none" }).rotate();

  if (!logo && meta.width && meta.width > MAX_WIDTH) {
    pipeline = pipeline.resize({
      width: MAX_WIDTH,
      withoutEnlargement: true,
    });
  }

  await pipeline
    .webp({
      quality: logo ? LOGO_QUALITY : PHOTO_QUALITY,
      alphaQuality: logo ? 100 : 85,
      effort: 5,
    })
    .toFile(outPath);

  const before = (await fs.stat(file)).size;
  const after = (await fs.stat(outPath)).size;
  await fs.unlink(file);

  return {
    from: path.relative(root, file).replaceAll("\\", "/"),
    to: path.relative(root, outPath).replaceAll("\\", "/"),
    before,
    after,
  };
}

function rewriteContent(content, renames) {
  let next = content;
  for (const { fromExt, toExt, basename } of renames) {
    // Match path references that end with the old filename.
    const escaped = basename.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`${escaped}\\${fromExt}`, "g");
    next = next.replace(re, `${basename}${toExt}`);
  }
  return next;
}

async function main() {
  const images = await walk(publicDir, (full) =>
    IMAGE_EXTS.has(path.extname(full).toLowerCase()),
  );

  console.log(`Converting ${images.length} images…`);
  const results = [];
  for (const file of images) {
    try {
      const result = await convertOne(file);
      results.push(result);
      const pct = (((result.before - result.after) / result.before) * 100).toFixed(0);
      console.log(
        `✓ ${result.from} → ${path.basename(result.to)} (${formatBytes(result.before)} → ${formatBytes(result.after)}, -${pct}%)`,
      );
    } catch (err) {
      console.error(`✗ ${file}: ${err.message}`);
    }
  }

  const renames = results.map((r) => {
    const base = path.basename(r.from);
    const fromExt = path.extname(base);
    const basename = base.slice(0, -fromExt.length);
    return { fromExt, toExt: ".webp", basename };
  });

  const codeFiles = await walk(root, (full, name) => {
    const ext = path.extname(name).toLowerCase();
    if (!CODE_EXTS.has(ext)) return false;
    const rel = path.relative(root, full).replaceAll("\\", "/");
    if (rel.startsWith("scripts/to-webp.mjs")) return false;
    if (rel.startsWith("public/")) return false;
    return true;
  });

  let rewritten = 0;
  for (const file of codeFiles) {
    const original = await fs.readFile(file, "utf8");
    const next = rewriteContent(original, renames);
    if (next !== original) {
      await fs.writeFile(file, next, "utf8");
      rewritten += 1;
      console.log(`↻ ${path.relative(root, file)}`);
    }
  }

  const before = results.reduce((s, r) => s + r.before, 0);
  const after = results.reduce((s, r) => s + r.after, 0);
  console.log("\nDone.");
  console.log(`Images: ${results.length}`);
  console.log(`Code files updated: ${rewritten}`);
  console.log(
    `Size: ${formatBytes(before)} → ${formatBytes(after)} (saved ${formatBytes(before - after)})`,
  );
}

function formatBytes(n) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

/**
 * Package the Next.js static export for cPanel:
 * 1. Rename `_next` → `next` (many hosts block underscore folders)
 * 2. Rewrite asset paths in HTML/JS/CSS/TXT
 * 3. Emit a flat ZIP whose contents go straight into public_html
 *
 * Usage: node scripts/package-public-html.mjs
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const outDir = path.join(root, "out");
const packageDir = path.join(root, "public_html");
const zipPath = path.join(root, "public_html.zip");

const TEXT_EXTS = new Set([
  ".html",
  ".htm",
  ".js",
  ".css",
  ".json",
  ".txt",
  ".xml",
  ".svg",
  ".map",
]);

async function exists(p) {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

async function rmrf(p) {
  await fs.rm(p, { recursive: true, force: true });
}

async function walk(dir) {
  const out = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else out.push(full);
  }
  return out;
}

async function rewriteFiles(dir) {
  const files = await walk(dir);
  let count = 0;
  for (const file of files) {
    const ext = path.extname(file).toLowerCase();
    if (!TEXT_EXTS.has(ext)) continue;
    const original = await fs.readFile(file, "utf8");
    // Cover absolute, relative-looking, and escaped JSON forms.
    const next = original
      .replaceAll("/_next/", "/next/")
      .replaceAll("\\/_next\\/", "\\/next\\/")
      .replaceAll('"_next/', '"next/')
      .replaceAll("'_next/", "'next/");
    if (next !== original) {
      await fs.writeFile(file, next, "utf8");
      count += 1;
    }
  }
  return count;
}

async function main() {
  if (!(await exists(outDir))) {
    throw new Error('Missing "out/" folder. Run `npm run build` first.');
  }

  console.log("Preparing public_html…");
  await rmrf(packageDir);
  await fs.cp(outDir, packageDir, { recursive: true });

  const nextAssets = path.join(packageDir, "_next");
  const renamed = path.join(packageDir, "next");
  if (await exists(nextAssets)) {
    if (await exists(renamed)) await rmrf(renamed);
    await fs.rename(nextAssets, renamed);
    console.log("Renamed _next → next");
  } else if (!(await exists(renamed))) {
    throw new Error("No _next or next asset folder found in export.");
  }

  const rewritten = await rewriteFiles(packageDir);
  console.log(`Rewrote asset paths in ${rewritten} files`);

  // Spot-check homepage CSS hrefs.
  const index = await fs.readFile(path.join(packageDir, "index.html"), "utf8");
  if (index.includes("/_next/")) {
    throw new Error("Homepage still references /_next/ — rewrite failed.");
  }
  if (!index.includes("/next/static/css/")) {
    throw new Error("Homepage is missing /next/static/css/ links.");
  }

  console.log("Creating public_html.zip (flat contents, POSIX paths)…");
  await rmrf(zipPath);

  // PowerShell Compress-Archive writes backslash entry names, which some
  // Linux/cPanel unzip tools mishandle for nested folders. Create entries
  // ourselves with forward-slash arc names.
  const ps = `
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$root = (Resolve-Path 'public_html').Path
$out = Join-Path (Get-Location) 'public_html.zip'
if (Test-Path $out) { Remove-Item $out -Force }
$zip = [System.IO.Compression.ZipFile]::Open($out, 'Create')
try {
  $files = Get-ChildItem -Path $root -Recurse -File
  foreach ($file in $files) {
    $arc = $file.FullName.Substring($root.Length + 1).Replace('\\', '/')
    [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
      $zip,
      $file.FullName,
      $arc,
      [System.IO.Compression.CompressionLevel]::Optimal
    )
  }
  Write-Host ("zipped " + $files.Count + " files")
}
finally {
  $zip.Dispose()
}
`;

  execFileSync("powershell.exe", ["-NoProfile", "-Command", ps], {
    cwd: root,
    stdio: "inherit",
  });

  const { size } = await fs.stat(zipPath);
  console.log(`Done. public_html.zip = ${(size / (1024 * 1024)).toFixed(1)} MB`);
  console.log("Upload zip → extract INTO public_html (not as a nested folder).");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

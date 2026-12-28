// Builds responsive AVIF / WebP / JPEG variants of the photos into public/img/opt.
// Runs before `next build` (see package.json "prebuild"). Widths must match lib/images.ts.
import sharp from "sharp";
import { mkdir, stat } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const src = path.join(root, "assets/photos");
const out = path.join(root, "public/img/opt");

// keep in sync with lib/images.ts
const sets = {
  sky: { file: "sky-clean.webp", widths: [828, 1280, 1920, 2400] },
  forest: { file: "forest.jpg", widths: [640, 1125] },
  ridge: { file: "ridge.jpg", widths: [640, 1125] },
  glacier: { file: "glacier.jpg", widths: [640, 1125] },
  summit: { file: "summit.jpg", widths: [640, 1125] },
  trail: { file: "trail.jpg", widths: [640, 1125] },
  // full-screen film scans behind Mentors (wide, and upright for phones) and Awards
  "frozen-lake": { file: "frozen-lake.jpg", widths: [828, 1280, 2000], hq: true },
  "frozen-lake-tall": { file: "frozen-lake-tall.jpg", widths: [828, 1333], hq: true },
  "sunrise-ridge": { file: "sunrise-ridge.jpg", widths: [828, 1280, 2000], hq: true },
  // About photos: sharp and large, since each fills half a wide screen and drifts slightly zoomed in
  "about-1": { file: "about-1.jpg", widths: [828, 1600, 2400], hq: true },
  "about-2": { file: "about-2.jpg", widths: [828, 1600, 2400], hq: true },
  ...Object.fromEntries(
    Array.from({ length: 9 }, (_, i) => [`p${i + 1}`, { file: `people/p${i + 1}.jpg`, widths: [320, 640] }]),
  ),
};

const fresh = async (from, to) => {
  try {
    return (await stat(to)).mtimeMs >= (await stat(from)).mtimeMs;
  } catch {
    return false;
  }
};

await mkdir(out, { recursive: true });
let made = 0;
for (const [name, { file, widths, hq }] of Object.entries(sets)) {
  const input = path.join(src, file);
  for (const w of widths) {
    // `hq` photos are film scans whose grain and fine detail blur at the usual settings
    for (const [ext, opts] of [
      ["avif", { quality: hq ? 72 : 55 }],
      ["webp", { quality: hq ? 90 : 78 }],
      ["jpg", { quality: hq ? 90 : 82, mozjpeg: true }],
    ]) {
      const target = path.join(out, `${name}-${w}.${ext}`);
      if (await fresh(input, target)) continue;
      const img = sharp(input).resize({ width: w, withoutEnlargement: true });
      await (ext === "jpg" ? img.jpeg(opts) : img[ext](opts)).toFile(target);
      made++;
    }
  }
}
console.log(`images: ${made} variants written to public/img/opt`);

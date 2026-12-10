// Generates a wispy, high-altitude cloud texture (white with soft alpha) that tiles left to right,
// for the drifting sky in About. Usage: node scripts/clouds.mjs  (writes public/img/sky/clouds.webp)
import sharp from "sharp";

const W = 1600, H = 500;
let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

// value noise on a grid that wraps horizontally, so the texture tiles seamlessly
function layer(cells, rows) {
  const g = Array.from({ length: rows + 1 }, () => Array.from({ length: cells }, rand));
  const s = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    const gx = (x / W) * cells, gy = (y / H) * rows;
    const x0 = Math.floor(gx), y0 = Math.floor(gy), fx = s(gx - x0), fy = s(gy - y0);
    const a = g[y0][x0 % cells], b = g[y0][(x0 + 1) % cells], c = g[y0 + 1][x0 % cells], d = g[y0 + 1][(x0 + 1) % cells];
    return (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy;
  };
}
// cirrus: long in x, thin in y, so each octave has ~3x more rows than columns per unit
const octaves = [[4, 6, 0.5], [8, 14, 0.25], [16, 30, 0.13], [32, 60, 0.07], [64, 110, 0.05]].map(([c, r, w]) => [layer(c, r), w]);
const out = Buffer.alloc(W * H * 4);
for (let y = 0; y < H; y++) {
  // thicker in the middle band, thinning out at the top and bottom of the texture
  const band = Math.sin((y / H) * Math.PI) ** 1.4;
  for (let x = 0; x < W; x++) {
    let n = 0;
    for (const [f, w] of octaves) n += f(x, y) * w;
    let a = Math.max(0, Math.min(1, (n - 0.5) / 0.32)) * band;
    a = a * a * (3 - 2 * a);
    const i = (y * W + x) * 4;
    out[i] = out[i + 1] = out[i + 2] = 255;
    out[i + 3] = Math.round(a * 0.85 * 255);
  }
}
await sharp(out, { raw: { width: W, height: H, channels: 4 } }).blur(1.2).webp({ quality: 82, alphaQuality: 90 }).toFile("public/img/sky/clouds.webp");
console.log("clouds written");

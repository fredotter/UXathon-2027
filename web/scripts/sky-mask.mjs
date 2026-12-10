// Builds a soft alpha mask of the sky in the second About photo (white = sky), so the drifting
// cloud layer is clipped to the sky and never crosses the mountains. The ridge line is traced by
// hand (fractions of the photo's width and height): in this film scan the pale haze above the
// peaks is the same colour as the snow, so detecting it automatically isn't reliable.
// Usage: node scripts/sky-mask.mjs  (writes public/img/sky/about-2-sky.png)
import sharp from "sharp";

const RIDGE = [
  [0, 0.402], [0.08, 0.407], [0.13, 0.402], [0.19, 0.407], [0.26, 0.402], [0.315, 0.387],
  [0.38, 0.357], [0.42, 0.342], [0.48, 0.315], [0.525, 0.302], [0.59, 0.297], [0.635, 0.33],
  [0.7, 0.332], [0.76, 0.317], [0.83, 0.297], [0.9, 0.287], [0.96, 0.277], [1, 0.267],
];
const W = 400, H = 600; // same 2:3 shape as the photo; a soft mask needs few pixels
const LIFT = 0.006, FADE = 0.04; // keep clear of the peaks, then fade out above them

const ridgeAt = (fx) => {
  for (let i = 1; i < RIDGE.length; i++)
    if (fx <= RIDGE[i][0]) {
      const [x0, y0] = RIDGE[i - 1], [x1, y1] = RIDGE[i];
      return y0 + ((fx - x0) / (x1 - x0)) * (y1 - y0);
    }
  return RIDGE[RIDGE.length - 1][1];
};
const out = Buffer.alloc(W * H * 4);
for (let x = 0; x < W; x++) {
  const edge = ridgeAt(x / (W - 1)) - LIFT;
  for (let y = 0; y < H; y++) {
    const a = Math.max(0, Math.min(1, (edge - y / H) / FADE));
    const i = (y * W + x) * 4;
    out[i] = out[i + 1] = out[i + 2] = 255;
    out[i + 3] = Math.round(a * a * (3 - 2 * a) * 255);
  }
}
await sharp(out, { raw: { width: W, height: H, channels: 4 } }).png({ compressionLevel: 9 }).toFile("public/img/sky/about-2-sky.png");
console.log("sky mask written");

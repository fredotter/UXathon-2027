// Six engraved award arts, drawn live by useAwardArt in the cards' 500×480 view box.
//
// They follow the rules of the first four cards: one real thing from the mountain, drawn large and
// built only from one family of lines. No outlines, dashes or flat fills. Light and depth come from
// line weight alone, and nearer forms hide farther ones with the paper colour.
//
// Each art is a pure function of time that returns its shapes back to front.

/** `d` is filled with ink, or with the paper colour when `paper` is set (to hide what's behind). */
export type Shape = { d: string; paper?: boolean };
export type Art = (t: number) => Shape[];
type Pt = [x: number, y: number, weight: number];

const { sin, cos, PI, hypot, max, min, abs, pow, exp } = Math;
const cl = (v: number, a = 0, b = 1) => min(b, max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const sm = (a: number, b: number, v: number) => {
  const t = cl((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const n1 = (v: number) => v.toFixed(1);
/** repeatable 0–1 noise per integer */
const rnd = (i: number) => {
  const v = sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** An engraved line: a ribbon whose width follows each point's weight and tapers away to nothing. */
function burin(pts: Pt[]): string {
  let out = "",
    run: Pt[] = [];
  const flush = () => {
    if (run.length > 1) {
      const L: string[] = [],
        R: string[] = [];
      for (let i = 0; i < run.length; i++) {
        const a = run[max(0, i - 1)],
          b = run[min(run.length - 1, i + 1)],
          tx = b[0] - a[0],
          ty = b[1] - a[1],
          l = hypot(tx, ty) || 1,
          [x, y, w] = run[i],
          ox = (-ty / l) * w * 0.5,
          oy = (tx / l) * w * 0.5;
        L.push(n1(x + ox) + " " + n1(y + oy));
        R.push(n1(x - ox) + " " + n1(y - oy));
      }
      out += "M" + L.join("L") + "L" + R.reverse().join("L") + "Z";
    }
    run = [];
  };
  for (const p of pts) {
    if (p[2] > 0.18) run.push(p);
    else flush();
  }
  flush();
  return out;
}
const poly = (p: number[][]) => "M" + p.map(([x, y]) => n1(x) + " " + n1(y)).join("L") + "Z";

// ---------- stone, shared by the cairn and the stream ----------
type Stone = { x: number; y: number; a: number; b: number; c: number; tilt: number; seed: number; n: number };
/** A river stone cut into level slices and seen slightly from above. `shadow` darkens its top, under another stone. */
function stone(s: Stone, light: number, shadow = 0, weight = 1): Shape[] {
  const ct = cos(s.tilt),
    st = sin(s.tilt),
    lx = cos(light) * 0.8,
    ly = 0.62,
    lz = 0.35 + 0.25 * sin(light);
  let ink = "",
    body = "";
  const at = (h: number, th: number) => {
    const sq = pow(max(0, 1 - pow(abs(h), 2.5)), 1 / 2.3),
      lump = 1 + 0.045 * sin(2 * th + s.seed + h * 1.7) + 0.03 * sin(3 * th - s.seed * 2 + h * 3);
    const X = s.a * sq * lump * cos(th),
      Y = -s.b * h + s.c * sq * lump * sin(th) * 0.42;
    return [s.x + X * ct - Y * st, s.y + X * st + Y * ct, sq];
  };
  for (let i = 0; i < s.n; i++) {
    const h = 1 - (2 * (i + 0.5)) / s.n;
    const ring: number[][] = [];
    for (let k = 0; k < 40; k++) ring.push(at(h, (k * PI) / 20));
    body += poly(ring);
    const pts: Pt[] = [];
    for (let k = 0; k <= 44; k++) {
      const th = (k * PI) / 44,
        [x, y, sq] = at(h, th);
      const nx = cos(th) * sq,
        nz = sin(th) * sq,
        lit = cl(-nx * lx + h * ly + nz * lz),
        core = pow(1 - lit, 1.7);
      const under = shadow * sm(0.1, 0.95, h) * (1 - 0.5 * abs(nx));
      const edge = sm(0, 0.05, th / PI) * sm(0, 0.05, 1 - th / PI);
      pts.push([x, y, (0.35 + 4.3 * max(core, under) + 0.5 * rnd(i + s.seed * 9)) * weight * mix(0.35, 1, edge)]);
    }
    ink += burin(pts);
  }
  return [{ d: body, paper: true }, { d: ink }];
}

/** 3rd place: a cairn of three stones. The sun moves around it, and the shading follows. */
export const cairnArt: Art = (t) => {
  const light = PI / 2 - 1.0 + 0.95 * sin(t * 0.22);
  let ground = "";
  for (let i = 0; i < 15; i++) {
    const y = 338 + i * 10 + i * i * 0.35,
      pts: Pt[] = [];
    for (let x = -10; x <= 510; x += 13) {
      const cast = exp(-pow((x - 262 - cos(light) * 95) / 165, 2) - pow((y - 392) / 34, 2));
      pts.push([x, y + 2.2 * sin(x / 47 + i * 1.7), 0.6 + i * 0.09 + 5 * cast]);
    }
    ground += burin(pts);
  }
  return [
    { d: ground },
    ...stone({ x: 248, y: 332, a: 172, b: 62, c: 120, tilt: -0.03, seed: 1.2, n: 17 }, light, 0.75),
    ...stone({ x: 262, y: 211, a: 118, b: 55, c: 86, tilt: 0.07, seed: 3.9, n: 15 }, light, 0.7),
    ...stone({ x: 243, y: 108, a: 74, b: 45, c: 56, tilt: -0.1, seed: 5.3, n: 12 }, light),
  ];
};

/** 2nd place: an eagle's feather, barb by barb. Air moves along it and the barbs part and close. */
export const featherArt: Art = (t) => {
  const P0 = [408, 505],
    P1 = [330, 250],
    P2 = [128, 104];
  const sway = 7 * sin(t * 0.55);
  const shaft = (s: number) => {
    const u = 1 - s,
      bend = sway * s * s;
    return [u * u * P0[0] + 2 * u * s * P1[0] + s * s * P2[0] + bend, u * u * P0[1] + 2 * u * s * P1[1] + s * s * P2[1] - bend * 0.6];
  };
  const N = 128;
  let barbs = "";
  for (const side of [-1, 1])
    for (let i = 0; i < N; i++) {
      const s = 0.13 + (0.865 * i) / (N - 1),
        [x, y] = shaft(s),
        [xb, yb] = shaft(s + 0.01);
      const l = hypot(xb - x, yb - y),
        tx = (xb - x) / l,
        ty = (yb - y) / l,
        nx = -ty * side,
        ny = tx * side;
      // the vane: narrow on the leading edge, wide on the other, closing to a rounded tip
      const env = pow(sm(0.1, 0.42, s), 0.8) * pow(1 - pow(cl((s - 0.42) / 0.6), 2.6), 0.62),
        full = (side < 0 ? 78 : 128) * env + 7;
      // barbs lock into groups; the vane splits where two groups part
      const clump = side < 0 ? 17 : 13,
        g = Math.floor((i + (side < 0 ? 4 : 0)) / clump),
        c = ((i + (side < 0 ? 4 : 0)) % clump) / clump - 0.5;
      const split = rnd(g + (side + 1) * 40) > 0.62 ? 1 : 0.12;
      const part = 0.052 * split * (1 + 0.45 * sin(t * 0.7 + g * 1.1));
      const len = full * (1 - 0.12 * abs(c) * split - 0.025 * rnd(i * 3 + side));
      const down = 1 - sm(0.13, 0.27, s); // loose down near the quill
      const pts: Pt[] = [];
      for (let k = 0; k <= 14; k++) {
        const v = k / 14,
          fwd = 0.92 * v - 0.2 * v * v - c * part * 5 * v * v,
          curl = down * 9 * sin(v * 7 + i * 1.9 + t * 0.6) * v;
        const px = x + (nx * v * (1 - 0.12 * v) + tx * fwd * 0.82) * len + curl,
          py = y + (ny * v * (1 - 0.12 * v) + ty * fwd * 0.82) * len + curl * 0.5;
        // the bars of an eagle's feather, told only by weight
        const bar = sm(0.05, 0.75, sin(s * 34 + v * 1.6 + side * 0.35)) * sm(0.25, 0.36, s) * (1 - sm(0.8, 0.9, s)),
          tip = sm(0.8, 0.92, s);
        const w = mix(0.95, 2.75, max(bar, tip * 0.95)) * (side < 0 ? 1.08 : 1);
        pts.push([px, py, w * (1 - 0.35 * down) * (1 - pow(v, 6) * 0.8)]);
      }
      barbs += burin(pts);
    }
  const quill: Pt[] = [],
    hollow: Pt[] = [];
  for (let k = 0; k <= 60; k++) {
    const s = k / 60,
      [x, y] = shaft(s);
    quill.push([x, y, mix(13, 1.4, pow(s, 0.7))]);
    if (s < 0.86) hollow.push([x - 1.2, y + 0.4, mix(7.5, 0.3, pow(s / 0.86, 0.75))]);
  }
  return [{ d: barbs }, { d: burin(quill) }, { d: burin(hollow), paper: true }];
};

/** Best pitch: a pitched tent. Lines run along the cloth between its two poles, and wind moves through them. */
export const tentArt: Art = (t) => {
  const A = [178, 92],
    B = [418, 122],
    L = [42, 386],
    F = [292, 420],
    R = [492, 346];
  const out: Shape[] = [];
  let ground = "";
  for (let i = 0; i < 14; i++) {
    const y = 336 + i * 9.5 + i * i * 0.4,
      pts: Pt[] = [];
    for (let x = -10; x <= 510; x += 13) {
      const cast = exp(-pow((x - 420) / 120, 2) - pow((y - 400) / 24, 2));
      pts.push([x, y + 2 * sin(x / 39 + i * 2.1), 0.65 + i * 0.1 + 4.2 * cast]);
    }
    ground += burin(pts);
  }
  out.push({ d: ground });
  /** lines from one edge to the other, plus the paper shape behind them */
  const cloth = (n: number, edge: (s: number) => number[][], bend: (u: number, s: number) => number, tone: (u: number, s: number) => number) => {
    let ink = "";
    const first: number[][] = [],
      last: number[][] = [],
      left: number[][] = [],
      right: number[][] = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n,
        [a, b] = edge(s),
        pts: Pt[] = [];
      for (let k = 0; k <= 36; k++) {
        const u = k / 36,
          x = mix(a[0], b[0], u),
          y = mix(a[1], b[1], u) + bend(u, s);
        pts.push([x, y, tone(u, s)]);
        if (i === 0) first.push([x, y]);
        if (i === n) last.push([x, y]);
      }
      left.push(pts[0]);
      right.push(pts[36]);
      ink += burin(pts);
    }
    out.push({ d: poly([...first, ...right, ...last.reverse(), ...left.reverse()]), paper: true }, { d: ink });
  };
  const lerp = (a: number[], b: number[], s: number) => [mix(a[0], b[0], s), mix(a[1], b[1], s)];
  const gust = (u: number, s: number) => u * 8 + s * 4 - t * 1.5;
  // the long side, in shade: the ridge sags between the poles and the hem lifts between three pegs
  cloth(
    36,
    (s) => [lerp(A, F, s), lerp(B, R, s)],
    (u, s) => 15 * sin(PI * u) * (1 - 0.6 * s) - 13 * pow(s, 5) * abs(sin(2 * PI * u)) + 2.6 * s * sin(gust(u, s)) * sin(PI * u),
    (u, s) => {
      const fold = 0.5 + 0.5 * cos(gust(u, s));
      return 2.5 + 2.9 * fold * sm(0, 0.35, s) * (1 - 0.35 * u) + 1.6 * (1 - sm(0, 0.12, u));
    },
  );
  // the front, in light
  const front = (s: number) => [lerp(A, L, s), lerp(A, F, s)];
  cloth(36, front, (u, s) => 7 * s * sin(PI * u), (u, s) => 0.7 + 1.5 * pow(abs(u - 0.5) * 2, 3) + 0.5 * s);
  // the door: dark inside, both panels tied back
  const door = (q: number) => {
    const s = mix(0.2, 1, q),
      [a, b] = front(s),
      half = 0.27 * pow(sin(q * PI * 0.5), 0.85);
    const at = (u: number) => [mix(a[0], b[0], u), mix(a[1], b[1], u) + 7 * s * sin(PI * u)];
    return [at(0.5 - half), at(0.5 + half)];
  };
  cloth(30, door, () => 0, (u) => 6.6 - 1.8 * u);
  for (const side of [0, 1]) {
    const sign = side ? 1 : -1;
    cloth(
      30,
      (q) => {
        const p = door(q)[side],
          w = (4 + 40 * pow(sin(PI * pow(q, 0.85)), 1.2)) * (1 + 0.05 * sin(t * 1.3 + side));
        return [p, [p[0] + sign * w, p[1] - 7 + sign * 3]];
      },
      (u, s) => 7 * sin(PI * u) * s,
      (u) => 0.7 + 3 * pow(1 - u, 1.8) + 2.2 * pow(u, 6),
    );
  }
  return out;
};

/** Best beginner-stream team: a calm stream parting around stones. Light runs down with the water. */
export const streamArt: Art = (t) => {
  const S = [
    { x: 168, y: 142, r: 58 },
    { x: 352, y: 262, r: 72 },
    { x: 122, y: 366, r: 44 },
  ];
  const psi = (x: number, y: number) => {
    let v = x;
    for (const s of S) {
      const dx = x - s.x,
        dy = y - s.y;
      v -= (s.r * s.r * dx) / max(s.r * s.r, dx * dx + dy * dy);
    }
    return v;
  };
  let water = "";
  for (let i = 0; i < 62; i++) {
    const c = -70 + i * 10.4,
      pts: Pt[] = [];
    for (let y = -12; y <= 492; y += 9) {
      // the line where the flow function equals c; it rises steadily with x, so halve the interval
      let a = c - 170,
        b = c + 170;
      for (let k = 0; k < 13; k++) {
        const m = (a + b) / 2;
        if (psi(m, y) < c) a = m;
        else b = m;
      }
      const x = (a + b) / 2;
      let near = 0;
      for (const s of S) near = max(near, exp(-pow((hypot(x - s.x, y - s.y) - s.r) / 24, 2)) * (y > s.y - s.r * 0.5 ? 1 : 0.45));
      const glint = pow(0.5 + 0.5 * sin(y / 44 - t * 1.05 + 1.5 * sin(c / 57) + c / 90), 2);
      pts.push([x + 13 * sin(y / 118 + 0.6) + 1.5 * sin(y / 23 - t * 0.9 + i), y, 0.6 + 2.5 * glint + 2.6 * near]);
    }
    water += burin(pts);
  }
  const out: Shape[] = [{ d: water }];
  S.forEach((s, i) =>
    out.push(...stone({ x: s.x + 13 * sin(s.y / 118 + 0.6), y: s.y, a: s.r * 0.97, b: s.r * 0.62, c: s.r * 0.86, tilt: [-0.12, 0.1, -0.05][i], seed: 2 + i * 1.7, n: [13, 16, 10][i] }, 0.75, 0, 0.92)),
  );
  return out;
};

/** Best advanced-stream team: the same water in free fall, over a wall of stone columns and off a ledge. */
let cliff = ""; // the rock never moves, so it is drawn once
export const fallsArt: Art = (t) => {
  const lip = 112,
    ledge = 286;
  // the right half drops off its ledge higher up than the left, so the fall breaks unevenly
  const edge = (side: number, y: number) =>
    side < 0
      ? 176 - 14 * sm(lip, ledge, y) - 46 * sm(ledge - 4, ledge + 70, y) + 5 * sin(y / 31)
      : 318 + 34 * sm(ledge - 84, ledge - 20, y) + 26 * sm(ledge, 470, y) + 5 * sin(y / 27 + 1);
  const breakAt = (u: number) => mix(ledge, ledge - 78, sm(-0.15, 0.35, u));
  // each column is a round prism: level lines that bow across it, bright on the side facing the water
  if (!cliff)
   for (const side of [-1, 1])
    for (let c = 0; c < 7; c++) {
      const w = 35,
        inner = 58 + c * 37,
        a = 250 + side * inner,
        b = 250 + side * (inner + w),
        top = 92 - c * 9 + 46 * rnd(c * 3 + side * 5 + 20),
        phase = rnd(c * 5 + side) * 8;
      let next = top + 90 + 90 * rnd(c + side * 31);
      for (let y0 = top; y0 < 490; y0 += 7.4) {
        // cracks, where a block has slipped
        if (y0 > next) {
          next += 70 + 110 * rnd(Math.floor(y0) + c);
          y0 += 5;
        }
        const pts: Pt[] = [];
        for (let k = 0; k <= 12; k++) {
          const v = k / 12,
            x = mix(a, b, v),
            hide = side * (x - edge(side, y0)) > 3 ? 1 : 0;
          const lit = pow(1 - v, 1.5) * (0.65 + 0.35 * sin(y0 / 41 + phase));
          pts.push([x, y0 + 6.5 * sin(PI * v), (0.45 + 4.2 * lit * mix(1, 0.3, c / 6)) * hide * (v > 0.94 ? 0 : 1)]);
        }
        cliff += burin(pts);
      }
    }
  let water = "";
  const N = 46;
  for (let i = 0; i < N; i++) {
    const u = (i / (N - 1)) * 2 - 1,
      j = rnd(i),
      pts: Pt[] = [];
    for (let k = 0; k <= 74; k++) {
      const y = mix(72, 492, k / 74);
      const back = 1 - sm(72, lip, y),
        l = edge(-1, max(y, lip)) + 3,
        half = (edge(1, max(y, lip)) - 3 - l) / 2,
        at = breakAt(u);
      // upstream the river narrows with distance; below the ledge strands drift a little apart
      const x = l + half + u * half * (1 + 0.1 * back) - 30 * back * back + 4 * (j - 0.5) * sm(at, 440, y) * (1 + sin(y / 38 + j * 9));
      const fall = pow(0.5 + 0.5 * sin(y / (34 + 22 * j) - t * 3.6 + j * 21), 2);
      const strand = 0.35 + 0.65 * pow(0.5 + 0.5 * sin(u * 15 + 1.3), 1.4);
      const brk = exp(-pow((y - at - 6 * j) / 13, 2)) + 0.7 * exp(-pow((y - lip) / 8, 2));
      const gap = (half * 2) / N;
      pts.push([x, y, min(gap * 1.12, (0.75 + 3.1 * fall * strand + 2.6 * brk) * mix(1, 0.42, back)) * sm(72, 84, y)]);
    }
    water += burin(pts);
  }
  return [{ d: cliff }, { d: water }];
};

/** Best use of sponsor tech: a locking carabiner. Steel told by lines that follow the bar; a glint travels round it. */
export const carabinerArt: Art = (t) => {
  const swing = 0.3 + 0.07 * sin(t * 0.6),
    cx = 250,
    cy = 232,
    cs = cos(swing),
    sn = sin(swing);
  const put = (x: number, y: number) => [cx + x * cs - y * sn, cy + x * sn + y * cs];
  // the D: spine on the left, wider at the top, corner radii joined by straight bars
  const corners = [
    [-84, -178, 56],
    [100, -150, 58],
    [74, 176, 46],
    [-84, 178, 52],
  ];
  const line: number[][] = [];
  corners.forEach((c, i) => {
    const p = corners[(i + 3) % 4],
      q = corners[(i + 1) % 4];
    const d1 = hypot(p[0] - c[0], p[1] - c[1]),
      d2 = hypot(q[0] - c[0], q[1] - c[1]);
    const a = [mix(c[0], p[0], (c[2] * 1.25) / d1), mix(c[1], p[1], (c[2] * 1.25) / d1)],
      b = [mix(c[0], q[0], (c[2] * 1.25) / d2), mix(c[1], q[1], (c[2] * 1.25) / d2)];
    for (let k = 0; k <= 16; k++) {
      const u = k / 16,
        w = 1 - u;
      line.push([w * w * a[0] + 2 * w * u * c[0] + u * u * b[0], w * w * a[1] + 2 * w * u * c[1] + u * u * b[1]]);
    }
  });
  line.push(line[0]);
  const path: number[][] = [];
  for (let i = 0; i < line.length - 1; i++) {
    const [a, b] = [line[i], line[i + 1]],
      n = max(1, Math.round(hypot(b[0] - a[0], b[1] - a[1]) / 7));
    for (let k = 0; k < n; k++) path.push([mix(a[0], b[0], k / n), mix(a[1], b[1], k / n)]);
  }
  const LA = -2.25 + 0.5 * sin(t * 0.45);
  /** a round bar along pts, engraved lengthwise */
  const bar = (pts: number[][], R: (i: number) => number, K: number, closed: boolean): Shape[] => {
    const m = pts.length,
      rows: Pt[][] = Array.from({ length: K }, () => []),
      A: number[][] = [],
      B: number[][] = [];
    for (let i = 0; i <= (closed ? m : m - 1); i++) {
      const p = pts[i % m],
        a = closed ? pts[(i - 1 + m) % m] : pts[max(0, i - 1)],
        b = closed ? pts[(i + 1) % m] : pts[min(m - 1, i + 1)],
        l = hypot(b[0] - a[0], b[1] - a[1]) || 1,
        nx = -(b[1] - a[1]) / l,
        ny = (b[0] - a[0]) / l,
        r = R(i);
      const facing = nx * cos(LA - swing) + ny * sin(LA - swing);
      for (let k = 0; k < K; k++) {
        const ph = -PI / 2 + (PI * (k + 0.5)) / K,
          v = sin(ph),
          lit = v * facing * 0.86 + cos(ph) * 0.5;
        const glow = pow(cl(lit), 1.4) + 0.75 * exp(-pow((lit + 0.52) / 0.13, 2)); // key light, and light bounced off the rock
        const [x, y] = put(p[0] + nx * v * r, p[1] + ny * v * r);
        rows[k].push([x, y, max(0.42, ((r * 2) / K) * 1.12 * (1 - 1.05 * glow))]);
      }
      A.push(put(p[0] + nx * r, p[1] + ny * r));
      B.push(put(p[0] - nx * r, p[1] - ny * r));
    }
    // one quad per step, so the paper body also covers a closed loop
    let body = "";
    for (let i = 0; i < A.length - 1; i++) body += poly([A[i], A[i + 1], B[i + 1], B[i]]);
    return [{ d: body, paper: true }, { d: rows.map(burin).join("") }];
  };
  const out = bar(path, () => 19, 11, true);
  // the gate's locking sleeve: a fatter barrel, engraved around instead of along
  const g0 = [94.5, -80],
    g1 = [81, 88],
    gl = hypot(g1[0] - g0[0], g1[1] - g0[1]),
    ux = (g1[0] - g0[0]) / gl,
    uy = (g1[1] - g0[1]) / gl;
  let rings = "",
    body = "";
  const T = 30;
  for (let i = 0; i <= T; i++) {
    const s = (i / T) * gl,
      collar = i < 3 || i > T - 3 || abs(i - T / 2) < 1.5,
      r = collar ? 31 : 27,
      pts: Pt[] = [],
      full: number[][] = [];
    for (let k = 0; k <= 22; k++) {
      const ph = -PI / 2 + (PI * k) / 22,
        v = sin(ph),
        bow = 6.5 * cos(ph);
      const facing = -uy * cos(LA - swing) + ux * sin(LA - swing),
        lit = v * facing * 0.86 + cos(ph) * 0.5,
        glow = pow(cl(lit), 1.4) + 0.6 * exp(-pow((lit + 0.55) / 0.14, 2));
      const [x, y] = put(g0[0] + ux * (s + bow) - uy * v * r, g0[1] + uy * (s + bow) + ux * v * r);
      pts.push([x, y, max(0.45, (collar ? 5.4 : 4.7) * (1 - glow))]);
      full.push([x, y]);
    }
    rings += burin(pts);
    const [ax, ay] = put(g0[0] + ux * (s - 4) + uy * r, g0[1] + uy * (s - 4) - ux * r),
      [bx, by] = put(g0[0] + ux * (s - 4) - uy * r, g0[1] + uy * (s - 4) + ux * r);
    body += poly([[ax, ay], ...full, [bx, by]]);
  }
  out.push({ d: body, paper: true }, { d: rings });
  return out;
};


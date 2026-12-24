const { sin, cos, PI, hypot, min, max } = Math,
  tau = PI * 2;
type Point = [number, number];
type Vector = [number, number, number];
export const forms: (
  | [string]
  | [string, (t: number) => Vector, number, number]
)[] = [
  ["Helix"],
  ["Attractor"],
  ["Signal"],
  ["Lattice"],
  ["Terrain"],
  [
    "Trefoil",
    (t) => [
      sin(t) + 2 * sin(2 * t),
      cos(t) - 2 * cos(2 * t),
      -1.18 * sin(3 * t),
    ],
    0.83,
    336,
  ],
  [
    "Orbit",
    (t) => [
      (2 + 0.85 * cos(4 * t)) * cos(t),
      (2 + 0.85 * cos(4 * t)) * sin(t),
      1.35 * sin(4 * t),
    ],
    0.71,
    300,
  ],
  [
    "Cinquefoil",
    (t) => [
      (2.3 + 0.74 * cos(5 * t)) * cos(2 * t),
      (2.3 + 0.74 * cos(5 * t)) * sin(2 * t),
      1.08 * sin(5 * t),
    ],
    0.61,
    450,
  ],
];

const cross = ([x, y, z]: Vector, [a, b, c]: Vector): Vector => [
  y * c - z * b,
  z * a - x * c,
  x * b - y * a,
];
const unit = (v: Vector) => {
  const length = hypot(...v);
  return v.map((n) => n / length) as Vector;
};
const sub = (v: Vector, w: Vector) => v.map((n, i) => n - w[i]) as Vector;

export function createRenderer(ctx: CanvasRenderingContext2D, form: number) {
  let angle = -0.13,
    pitch = form === 6 ? 0.56 : -0.14,
    phase = 0,
    W = 0,
    H = 0;
  const roll = -0.41,
    mesh: Vector[][] = [];
  let dark = false,
    paper = "#f8f7f2",
    ink = "#191917",
    red = "#fa481b";
  function theme() {
    dark = document.documentElement.classList.contains("dark");
    const styles = getComputedStyle(ctx.canvas);
    paper = dark ? styles.getPropertyValue("--paper").trim() : "#f8f7f2";
    ink = dark ? styles.getPropertyValue("--ink").trim() : "#191917";
    red = dark ? styles.getPropertyValue("--acc").trim() : "#fa481b";
  }
  function build() {
    const [, curve, r, N] = forms[form];
    if (!curve) return;
    for (let i = 0; i < N; i++) {
      const t = (tau * i) / N,
        p = curve(t),
        tangent = unit(sub(curve(t + 0.001), curve(t - 0.001))),
        u = unit(cross(tangent, [0, 0, 1])),
        v = cross(tangent, u);
      const ring: Vector[] = [];
      for (let j = 0; j < 48; j++) {
        const a = (tau * j) / 48;
        ring.push(
          p.map((n, d) => n + r * (u[d] * cos(a) + v[d] * sin(a))) as Vector,
        );
      }
      mesh.push(ring);
    }
  }
  // Four ink studies. Project the geometry into a common, centered drawing area.
  const orbitPoints: Vector[] = [];
  const coords: Point[] = [];
  function study() {
    const s = min(W / 600, H / 455),
      p = ctx;

    p.setTransform(1, 0, 0, 1, 0, 0);
    p.clearRect(0, 0, W, H);
    p.setTransform(s, 0, 0, s, W / 2, H / 2);
    p.lineJoin = "round";
    p.lineCap = "round";
    const turn = angle + 0.13,
      tilt = pitch + 0.14;
    function pen(
      points: Point[],
      width: number,
      color: string,
      fill?: string,
      start = 0,
      end = points.length,
    ) {
      p.beginPath();
      p.moveTo(...points[start]);
      for (let i = start + 1; i < end; i++) p.lineTo(...points[i]);
      if (fill) {
        p.closePath();
        p.fillStyle = fill;
        p.fill();
      }
      p.strokeStyle = color;
      p.lineWidth = width;
      p.stroke();
    }
    if (form === 0) {
      // A stack of rotating square plates, each with a square aperture.
      const lean = 0.405 + 0.116 * sin(tilt),
        twist = 1.92 + 0.92 * sin(phase * 1.1),
        N = 38;
      for (let i = 0; i < N; i++) {
        const f = i / (N - 1),
          a = turn + 0.38 + twist * (f - 0.5) + 0.24 * cos(phase * 0.8);
        const y = (0.5 - f) * 245;
        const point = (j: number, r: number, b = 0): Point => [
          r * cos(a + (j * PI) / 2),
          y + b + lean * r * sin(a + (j * PI) / 2),
        ];
        const corners = [0, 1, 2, 3];
        const hot = i >= 16 && i <= 20,
          paint = hot ? red : paper;
        for (const j of corners) {
          const A = point(j, 182),
            B = point(j + 1, 182);
          if (A[0] < B[0]) continue;
          pen(
            [A, B, point(j + 1, 182, 3), point(j, 182, 3)],
            1,
            hot ? red : ink,
            hot ? red : ink,
          );
        }
        p.beginPath();
        for (const r of [182, 74]) {
          p.moveTo(...point(0, r));
          for (let k = 1; k < 4; k++) p.lineTo(...point(k, r));
          p.closePath();
        }
        p.fillStyle = paint;
        p.fill("evenodd");
        p.strokeStyle = ink;
        p.lineWidth = 1.7;
        p.stroke();
        if (i === N - 1) {
          for (let k = 0; k < 4; k++)
            for (let d = 0; d < 38; d++) {
              const r = 76 + d * 2.78;
              if (k === 0 || k === 3)
                pen([point(k, r), point(k + 1, r)], 0.85, ink);
            }
        }
      }
    } else if (form === 1) {
      // Lorenz flow, integrated once. Rotate the projection and follow the trajectory.
      if (!orbitPoints.length) {
        let x = 0.21,
          y = 0.3,
          z = 13;
        for (let i = 0; i < 26000; i++) {
          const dt = 0.005,
            dx = 10 * (y - x),
            dy = x * (28 - z) - y,
            dz = x * y - (8 * z) / 3;
          x += dx * dt;
          y += dy * dt;
          z += dz * dt;
          if (i > 900) {
            orbitPoints.push([x, y, z - 25]);
            coords.push([0, 0]);
          }
        }
      }
      const a = turn + 0.55 + sin(phase * 0.62) * 0.34,
        b = tilt - 0.26;
      let l = Infinity,
        r = -Infinity,
        u = Infinity,
        d = -Infinity;
      for (let i = 0; i < orbitPoints.length; i++) {
        const [x, y, z] = orbitPoints[i];
        const X = x * cos(a) + y * sin(a),
          Y = -z * cos(b) + (y * cos(a) - x * sin(a)) * sin(b);
        l = min(l, X);
        r = max(r, X);
        u = min(u, Y);
        d = max(d, Y);
        coords[i][0] = X;
        coords[i][1] = Y;
      }
      const k = min(517 / (r - l), 385 / (d - u));
      p.save();
      p.scale(k, k);
      p.translate(-(l + r) / 2, -(u + d) / 2);
      p.globalAlpha = 0.72;
      pen(coords, 1.13 / k, ink);
      p.globalAlpha = 1;
      const lead = 550 + (Math.floor(phase * 585) % (coords.length - 551));
      pen(coords, 3.2 / k, red, undefined, lead - 540, lead);
      p.fillStyle = red;
      p.beginPath();
      p.arc(...coords[lead - 1], 6 / k, 0, tau);
      p.fill();
      p.restore();
    } else if (form === 2) {
      // A ribbon made of individual contour lines.
      const a = turn + 0.6 * sin(phase * 0.6),
        b = 0.25 * sin(tilt);
      for (let i = 0; i < 122; i++) {
        const path: Point[] = [],
          v = (i / 121) * 2 - 1;
        for (let j = 0; j <= 260; j++) {
          const u = j / 130 - 1,
            theta = u * 4.45 + phase * 0.89 + a,
            edge = Math.sqrt(1 - u * u);
          const x = 239 * u + v * 42 * sin(theta);
          const y =
            edge *
              (100 * sin(u * 4.3 + a + phase * 0.62) +
                v * 114 * cos(theta + b) +
                26 * sin(3 * v + 2 * u + phase)) +
            v * 35;
          path.push([x, y]);
        }
        pen(
          path,
          i >= 51 && i < 62 ? 2.65 : 1.24,
          i >= 51 && i < 62 ? red : ink,
        );
      }
    } else {
      // Isometric columns. A moving wave lifts one diagonal at a time.
      const a = turn + 0.74 + 0.21 * sin(0.54 * phase),
        slope = 0.46 + 0.14 * sin(tilt);
      const iso = (x: number, y: number): Point => [
        24 * (x * cos(a) - y * sin(a)),
        24 * (x * sin(a) + y * cos(a)),
      ];
      const blocks: number[][] = [];
      for (let i = -6; i <= 6; i++)
        for (let j = -6; j <= 6; j++) {
          const [x, y] = iso(i, j),
            r = hypot(i, j);
          const v = 0.5 + 0.5 * cos(0.87 * r - phase * 2.8);
          const h = 19 + v * (130 - 9 * r);
          blocks.push([x, y, h, v, r]);
        }
      blocks.sort((a, b) => a[1] - b[1]);
      for (const [x, y, h, v, r] of blocks) {
        const top = [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ].map(([i, j]): Point => {
          const [u, w] = iso(i * 0.455, j * 0.455);
          return [x + u, 57 + (y + w) * slope - h];
        });
        const hot = v > 0.875 && r < 5;
        for (let j = 0; j < 4; j++) {
          const A = top[j],
            B = top[(j + 1) % 4];
          if (A[0] < B[0]) continue;
          pen(
            [A, B, [B[0], B[1] + h], [A[0], A[1] + h]],
            1.25,
            ink,
            B[1] > A[1] ? (hot ? "#cd3510" : ink) : hot ? red : paper,
          );
          if (B[1] < A[1])
            for (let d = 4; d < h; d += 3.5)
              pen(
                [
                  [A[0], A[1] + d],
                  [B[0], B[1] + d],
                ],
                0.72,
                ink,
              );
        }
        pen(top, 1.4, ink, hot ? red : paper);
      }
    }
  }

  function terrain() {
    const s = min(W / 600, H / 455);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.setTransform(s, 0, 0, s, W / 2, H / 2);
    ctx.fillStyle = red;
    ctx.beginPath();
    ctx.arc(76, -96, 97, 0, tau);
    ctx.fill();
    const theta = angle + 0.13 + 0.14 * sin(phase),
      C = cos(theta),
      S = sin(theta),
      incline = 0.91 + 0.34 * sin(pitch + 0.14);
    const hill = (
      u: number,
      v: number,
      x: number,
      y: number,
      w: number,
      h: number,
    ) => Math.exp(-((u - x) ** 2 / w + (v - y) ** 2 / h));
    ctx.lineJoin = "round";
    ctx.strokeStyle = dark ? ink : "#181917";
    ctx.fillStyle = paper;
    for (let i = 0; i <= 98; i++) {
      const z = (i - 49) / 49,
        depth = z * 1.5;
      ctx.beginPath();
      for (let j = 0; j <= 250; j++) {
        const x = j / 125 - 1,
          u = x * C - depth * S,
          v = x * S + depth * C;
        const wave =
          sin(7 * u - 2 * v + 0.7 * sin(4 * v)) +
          cos(9 * v + 5 * u) +
          0.42 * sin(17 * u + 7 * v);
        const height =
          185 * hill(u, v, -0.28, -0.46, 0.088, 0.35) +
          116 * hill(u, v, 0.32, 0.31, 0.114, 0.29) +
          68 * hill(u, v, -0.68, 0.39, 0.12, 0.192) +
          49 * hill(u, v, 0.75, -0.6, 0.083, 0.29) +
          13 * wave;
        const edge =
          Math.pow(max(0, 1 - x * x), 0.52) * Math.pow(max(0, 1 - z * z), 0.56);
        const X = x * 205 + z * 65,
          Y = 62 + z * 104 * incline - x * 36 - height * edge;
        if (j) ctx.lineTo(X, Y);
        else ctx.moveTo(X, Y);
      }
      ctx.lineWidth = 1.42;
      ctx.stroke();
      ctx.lineTo(400, 320);
      ctx.lineTo(-400, 320);
      ctx.fill();
    }
  }
  function draw() {
    if (!W) return;
    if (form < 4) return study();
    if (form === 4) return terrain();
    const a = cos(angle),
      b = sin(angle),
      c = cos(pitch),
      d = sin(pitch),
      e = cos(roll),
      f = sin(roll);
    let left = 99,
      right = -99,
      top = 99,
      bottom = -99;
    const points = mesh.map((ring) =>
      ring.map(([x, y, z]) => {
        const X = a * x + b * z,
          Z = a * z - b * x,
          Y = c * y - d * Z;
        const U = e * X - f * Y,
          V = f * X + e * Y;
        left = min(left, U);
        right = max(right, U);
        top = min(top, V);
        bottom = max(bottom, V);
        return [U, V, c * Z + d * y];
      }),
    );
    const scale = min((W * 0.94) / (right - left), (H * 0.91) / (bottom - top));
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.setTransform(
      scale,
      0,
      0,
      scale,
      W / 2 - (scale * (left + right)) / 2,
      H / 2 - (scale * (bottom + top)) / 2,
    );
    const bands: [
      number,
      number[],
      number[],
      number[],
      number[],
      number,
      number,
    ][] = [];
    for (let i = 0; i < points.length; i++) {
      const ring = points[i],
        next = points[(i + 1) % points.length];
      for (let j = 0; j < 48; j++) {
        const j2 = (j + 1) % 48,
          A = ring[j],
          B = ring[j2],
          C = next[j2],
          D = next[j];
        const nx = B[0] - A[0],
          ny = B[1] - A[1],
          vx = D[0] - A[0],
          vy = D[1] - A[1];
        const area = nx * vy - ny * vx;
        if (area <= 0) continue;
        bands.push([A[2] + C[2], A, B, C, D, i, j]);
      }
    }
    bands.sort((a, b) => a[0] - b[0]);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    const px = W / 570 / scale;
    for (const [, A, B, C, D, i, j] of bands) {
      const accent = i > mesh.length * 0.26 && i < mesh.length * 0.302;
      ctx.beginPath();
      ctx.moveTo(A[0], A[1]);
      ctx.lineTo(B[0], B[1]);
      ctx.lineTo(C[0], C[1]);
      ctx.lineTo(D[0], D[1]);
      ctx.closePath();
      ctx.fillStyle = ctx.strokeStyle = accent ? "#ff531e" : paper;
      ctx.lineWidth = px * 1.3;
      ctx.stroke();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(B[0], B[1]);
      ctx.lineTo(A[0], A[1]);
      ctx.moveTo(C[0], C[1]);
      ctx.lineTo(D[0], D[1]);
      ctx.lineWidth = px * (accent ? 1.3 : 1.7);
      ctx.strokeStyle = accent
        ? dark
          ? ink
          : "#b53709"
        : dark
          ? ink
          : "#191916";
      ctx.stroke();
      if (j % 2 === 0) {
        ctx.beginPath();
        ctx.moveTo(A[0], A[1]);
        ctx.lineTo(D[0], D[1]);
        ctx.lineWidth = px * 0.85;
        ctx.strokeStyle = accent
          ? dark
            ? ink
            : "#8c2409"
          : dark
            ? ink
            : "#262622";
        ctx.stroke();
      }
    }
  }

  build();
  theme();
  return {
    theme,
    draw,
    rotate(dx: number, dy: number) {
      angle += dx;
      pitch += dy;
    },
    resize(width: number, height: number) {
      const ratio = min(window.devicePixelRatio * 1.8, 2.5);
      W = ctx.canvas.width = Math.round(width * ratio);
      H = ctx.canvas.height = Math.round(height * ratio);
    },
    advance(ms: number) {
      phase += min(ms, 85) * 0.00044;
      if (form > 4)
        ctx.canvas.style.transform = "rotate(" + 6 * sin(phase) + "deg)";
      else draw();
    },
  };
}

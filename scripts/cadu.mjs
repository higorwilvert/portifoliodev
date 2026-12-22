// Esculpe o Cadu e o carrinho de F1 e grava as malhas prontas em public/room/cadu.bin.
// Rode `node scripts/cadu.mjs` depois de mexer nas formas. O navegador só lê o arquivo.
import { gzipSync } from "node:zlib";
import { writeFileSync } from "node:fs";

// ---------- argila: cada forma devolve a distância até a superfície, em metros
const { abs, min, max, sqrt, exp, sin, cos, hypot, PI } = Math;
const clamp = (v, a = 0, b = 1) => min(b, max(a, v));
const step01 = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const blend = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - (h * h * h * k) / 6; };
const carve = (a, b, k) => -blend(-a, b, k);
const egg = (x, y, z, w, h, d) => {
  const p = x / w, q = y / h, r = z / d, a = hypot(p, q, r), b = hypot(p / w, q / h, r / d);
  return b < 1e-6 ? -min(w, h, d) : (a * (a - 1)) / b;
};
const limb = (x, y, z, ax, ay, az, ar, bx, by, bz, br) => {
  const dx = bx - ax, dy = by - ay, dz = bz - az, px = x - ax, py = y - ay, pz = z - az;
  const t = clamp((px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz));
  return hypot(px - dx * t, py - dy * t, pz - dz * t) - ar - (br - ar) * t;
};

// Malha por surface nets, com os vértices puxados até a superfície exata e a normal tirada do campo.
const gradient = (f, x, y, z, e) => {
  const g = [f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)];
  const l = hypot(...g) || 1;
  return g.map((v) => v / l);
};
function surface(f, lo, hi, step, skin = f) {
  const [nx, ny, nz] = lo.map((v, i) => Math.ceil((hi[i] - v) / step) + 1), slab = nx * ny;
  const grid = new Float32Array(slab * nz);
  for (let k = 0, n = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) grid[n++] = f(lo[0] + i * step, lo[1] + j * step, lo[2] + k * step);
  const ids = new Int32Array(grid.length).fill(-1), p = [], n = [], index = [];
  const corner = [0, 1, nx, nx + 1, slab, slab + 1, slab + nx, slab + nx + 1];
  const edges = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const each = (visit) => { for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) visit(i, j, k, i + j * nx + k * slab); };
  each((i, j, k, at) => {
    let sum = [0, 0, 0], count = 0;
    for (const [a, b] of edges) {
      const u = grid[at + corner[a]], v = grid[at + corner[b]];
      if (u < 0 === v < 0) continue;
      const t = u / (u - v);
      [0, 1, 2].forEach((c) => (sum[c] += ((a >> c) & 1) + t * (((b >> c) & 1) - ((a >> c) & 1))));
      count++;
    }
    if (!count) return;
    let q = [i, j, k].map((c, d) => lo[d] + (c + sum[d] / count) * step), g;
    for (let pass = 0; pass < 3; pass++) {
      g = gradient(pass < 2 ? f : skin, ...q, step * 0.35);
      const d = clamp(f(...q), -step, step);
      if (pass < 2) q = q.map((v, c) => v - g[c] * d);
    }
    ids[at] = p.length / 3;
    p.push(...q);
    n.push(...g);
  });
  each((i, j, k, at) => {
    const inside = grid[at] < 0;
    const quad = (next, u, v) => {
      if (grid[at + next] < 0 === inside) return;
      const [a, b, c, d] = [ids[at], ids[at - u], ids[at - u - v], ids[at - v]];
      if (min(a, b, c, d) < 0) return;
      index.push(...(inside ? [a, b, c, a, c, d] : [a, c, b, a, d, c]));
    };
    if (j && k) quad(1, nx, slab);
    if (i && k) quad(nx, slab, 1);
    if (i && j) quad(slab, 1, nx);
  });
  return { p, n, index };
}

// ---------- Cadu
// Medidas tiradas da foto dele sorrindo: ovo largo, sem degrau entre a testa e o focinho,
// olhos pequenos e altos, nariz com um terço da largura da cabeça, boca aberta até a bochecha.
const SKULL = [0.8, 0.04], NECK = [0.605, -0.01];
const toHead = (y, z) => [y - SKULL[0], z - SKULL[1]];
const EYE = [0.074, 0.07], NOSE = [-0.012, 0.268];
const spine = [[0.012, -0.05, 0.124], [0.018, 0.03, 0.13], [0.008, 0.1, 0.122], [-0.008, 0.165, 0.106], [-0.024, 0.215, 0.088]];
const upperSkull = (x, y, z) => {
  const s = abs(x);
  let d = 9;
  for (let i = 0; i < spine.length - 1; i++) {
    const [a, b] = [spine[i], spine[i + 1]];
    d = blend(d, limb(x, y, z, 0, a[0], a[1], a[2], 0, b[0], b[1], b[2]), 0.03);
  }
  d = blend(d, egg(s - 0.074, y + 0.03, z - 0.035, 0.072, 0.09, 0.1), 0.05); // bochecha
  d = blend(d, egg(s - 0.05, y + 0.055, z - 0.2, 0.052, 0.05, 0.075), 0.035); // beiço
  return carve(d, egg(s - 0.09, y - 0.084, z - 0.178, 0.034, 0.03, 0.036), 0.034); // órbita virada para a frente
};
// Queixo: um ovo achatado em cima, como uma colher, inclinado para baixo e encaixado no focinho.
// A boca é o vão entre os dois, então ela fecha sozinha na bochecha, sem corte reto.
const HINGE = [-0.12, 0.115], TILT = 0.59, ct = cos(TILT), st = sin(TILT);
const jawAt = (y, z) => [(y - HINGE[0]) * ct + (z - HINGE[1]) * st, (z - HINGE[1]) * ct - (y - HINGE[0]) * st]; // altura e avanço no queixo
const jaw = (x, y, z) => { const [up, on] = jawAt(y, z); return carve(egg(x, up, on, 0.074, 0.047, 0.108), 0.026 - up, 0.02); };
const skull = (x, y, z) => blend(upperSkull(x, y, z), jaw(x, y, z), 0.026);
const head = (x, y, z) => skull(x, ...toHead(y, z));
const neck = (x, y, z) => limb(x, y, z, 0, 0.76, -0.02, 0.122, 0, 0.53, -0.02, 0.152);
const body = (x, y, z) => {
  const s = abs(x);
  let d = egg(x, y - 0.285, z + 0.12, 0.18, 0.15, 0.17);
  d = blend(d, limb(x, y, z, 0, 0.33, -0.07, 0.168, 0, 0.46, -0.01, 0.165), 0.09);
  d = blend(d, egg(x, y - 0.43, z - 0.055, 0.165, 0.14, 0.115), 0.07); // peito
  d = blend(d, egg(s - 0.158, y - 0.43, z - 0.012, 0.07, 0.125, 0.09), 0.055); // ombro
  d = blend(d, neck(x, y, z), 0.09);
  d = blend(d, limb(s, y, z, 0.165, 0.41, 0.03, 0.064, 0.163, 0.2, 0.075, 0.048), 0.065);
  d = blend(d, egg(s - 0.165, y - 0.178, z - 0.1, 0.056, 0.039, 0.062), 0.03);
  d = blend(d, egg(s - 0.195, y - 0.255, z + 0.075, 0.085, 0.115, 0.14), 0.07); // coxa
  d = blend(d, limb(s, y, z, 0.24, 0.235, 0.0, 0.055, 0.262, 0.185, 0.05, 0.042), 0.045);
  d = blend(d, limb(s, y, z, 0.262, 0.18, 0.04, 0.039, 0.29, 0.178, 0.12, 0.038), 0.035);
  for (let i = 0; i < 4; i++) {
    const t = i - 1.5;
    d = blend(d, egg(s - 0.165 - t * 0.0265, y - 0.171, z - 0.152 + t * t * 0.006, 0.016, 0.024, 0.026), 0.009);
    d = blend(d, egg(s - 0.296 - t * 0.0215, y - 0.17, z - 0.152 + t * t * 0.005 + t * 0.007, 0.0138, 0.0215, 0.024), 0.009);
  }
  return max(d, 0.147 - y);
};
const strapAt = (z) => NECK[0] - (z - NECK[1]) * 0.24;
const whole = (x, y, z) => (y < 0.55 ? body(x, y, z) : blend(blend(body(x, y, z), neck(x, y, z), 0.05), head(x, y, z), 0.05));

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const hex = (h) => [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2);
const WHITE = hex("#fffdf9"), PINK = hex("#f3b9ab"), GREY = hex("#8d8790");
const near = (r, ...d) => exp(-((hypot(...d) / r) ** 2));
// Sombra de contato assada na cor: quanto o próprio corpo fecha a luz em volta de cada ponto.
const shade = (f, [x, y, z], [a, b, c]) => {
  let o = 0;
  for (const [h, w] of [[0.012, 0.3], [0.03, 0.34], [0.07, 0.36], [0.12, 0.3]]) o += w * clamp(1 - f(x + a * h, y + b * h, z + c * h) / h);
  return clamp(o);
};
const coat = ([x, y, z]) => {
  const [v, w] = toHead(y, z), s = abs(x);
  let c = WHITE;
  if (y > 0.6) {
    c = mix(c, PINK, 0.55 * near(0.042, x, v - 0.055, w - 0.235)); // pele rosada acima do nariz
    c = mix(c, PINK, 0.4 * near(0.026, s - EYE[0], v - EYE[1], w - 0.14));
    c = mix(c, GREY, 0.3 * near(0.012, x - 0.022, v - 0.088, w - 0.185)); // a manchinha dele
    // A pele preta do nariz sobe um pouco pelo focinho, com a borda irregular.
  } else {
    c = mix(c, PINK, 0.5 * near(0.1, x, y - 0.3, z - 0.09));
    c = mix(c, PINK, 0.35 * step01(0.2, 0.155, y));
  }
  return c;
};
const paint = (mesh, color, occluder) => {
  mesh.c = [];
  for (let i = 0; i < mesh.p.length; i += 3) {
    const p = mesh.p.slice(i, i + 3), base = color(p, mesh.n.slice(i, i + 3));
    const o = occluder ? shade(occluder, p, mesh.n.slice(i, i + 3)) : 0;
    mesh.c.push(...base.map((v, k) => v * (1 - o * [0.2, 0.27, 0.27][k])));
  }
  return mesh;
};
const join = (...list) => {
  const out = { p: [], n: [], c: [], index: [] };
  for (const m of list) {
    const base = out.p.length / 3;
    for (const k of ["p", "n", "c"]) for (const v of m[k]) out[k].push(v);
    for (const v of m.index) out.index.push(v + base);
  }
  return out;
};
function cadu() {
  const occluder = whole;
  // As patas têm malha mais fina. No encontro, uma mergulha de leve por baixo da outra.
  const torso = paint(surface((x, y, z) => max(body(x, y, z) + max(0, 0.21 - y) * 0.12, y - strapAt(z) - 0.004, 0.188 - y), [-0.34, 0.17, -0.34], [0.34, 0.69, 0.24], 0.0175, body), coat, occluder);
  const paws = paint(surface((x, y, z) => max(body(x, y, z) + max(0, y - 0.21) * 0.12, y - 0.232), [-0.38, 0.135, -0.34], [0.38, 0.25, 0.23], 0.0128, body), coat, occluder);
  const top = (x, y, z) => max(blend(neck(x, y, z) + max(0, strapAt(z) - 0.004 - y) * 0.3, head(x, y, z), 0.05), strapAt(z) - 0.095 - y);
  const face = paint(surface(top, [-0.2, 0.44, -0.22], [0.2, 0.99, 0.37], 0.0105), coat, occluder);
  // Língua curta e redonda, deitada no queixo, com a pontinha passando do beiço.
  const lick = (x, y, z) => {
    const [up, on] = jawAt(y, z), tip = max(0, on - 0.07), bed = 0.03 - 9 * tip * tip, slope = 18 * tip;
    const outline = hypot(x, max(0, on - 0.08, 0.02 - on)) - 0.034;
    return hypot(max(0, outline + 0.01), (up - bed) / hypot(1, slope)) - 0.01;
  };
  const tongue = paint(surface((x, y, z) => lick(x, ...toHead(y, z)), [-0.05, 0.56, 0.1], [0.05, 0.76, 0.31], 0.0065), () => hex("#f09aa5"));
  for (const m of [face, tongue]) m.p = m.p.map((v, i) => v - [0, ...NECK][i % 3]); // giram em volta da coleira
  const front = (x, y) => { let z = 0.36; while (z > 0 && upperSkull(x, y, z) > 0) z -= 0.0005; return z; };
  const e = front(...EYE), g = gradient(upperSkull, ...EYE, e, 0.004);
  console.log("olho z =", e.toFixed(4), "normal", g.map((v) => v.toFixed(2)).join(" "), "| nariz z =", front(0, NOSE[0]).toFixed(4));

  const strap = (y, gap) => Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * 2 * PI;
    let r = 0.24;
    const at = () => [sin(a) * r, NECK[0] + y - cos(a) * r * 0.24, NECK[1] + cos(a) * r];
    while (r > 0.05 && body(...at()) > gap) r -= 0.001;
    return at();
  });
  const rows = [[-0.021, 0.001], [-0.02, 0.007], [-0.0155, 0.0095], [-0.0125, 0.0095], [0.0125, 0.0095], [0.0155, 0.0095], [0.02, 0.007], [0.021, 0.001]].map(([y, g]) => strap(y, g));
  const collar = { p: rows.flat(2), n: [], c: [], index: [] };
  rows.forEach((row, j) => row.forEach((_, i) => {
    const a = (i / 48) * 2 * PI, u = [-0.9, -0.6, -0.1, 0, 0, 0.1, 0.6, 0.9][j], k = sqrt(1 - u * u);
    collar.n.push(sin(a) * k, u, cos(a) * k);
    collar.c.push(...hex(j === 2 || j === 5 ? "#f0c27a" : "#b8261c"));
    if (j < rows.length - 1) { const o = j * 48, b = o + ((i + 1) % 48); collar.index.push(o + i, b, o + i + 48, b, b + 48, o + i + 48); }
  }));
  let chest = 0.3;
  while (body(0, 0.5, chest) > 0.006) chest -= 0.001;
  console.log("medalha encosta em z =", chest.toFixed(3));

  // Orelha em pé: um triângulo de ponta redonda, curvado como uma concha, com frente e costas.
  const ear = () => {
    const U = 10, V = 12, m = { p: [], n: [], c: [], index: [] };
    const at = (side, u, v) => {
      const w = 0.044 * (1 - v ** 1.7) ** 0.62 * (0.86 + 0.5 * v * (1 - v)), edge = (1 - u * u) * (1 - v ** 6);
      return [u * w, -0.04 + 0.158 * v, 0.02 * u * u * (1 - 0.6 * v) - 0.016 * v * v + side * 0.0055 * edge - 0.004 * (1 - v)];
    };
    for (const side of [1, -1])
      for (let j = 0; j <= V; j++)
        for (let i = 0; i <= U; i++) {
          const u = (i / U) * 2 - 1, v = (j / V) * 0.995, e = 0.004;
          const [a, b, c, d] = [at(side, clamp(u - e, -1, 1), v), at(side, clamp(u + e, -1, 1), v), at(side, u, max(0, v - e)), at(side, u, min(0.999, v + e))];
          const p = b.map((q, k) => q - a[k]), q = d.map((r, k) => r - c[k]);
          const n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], l = hypot(...n) || 1;
          m.p.push(...at(side, u, v));
          m.n.push(...(j > V - 2 ? [0, 0.3, side * 0.95] : n.map((r) => (r * side) / l)));
          const inside = side > 0 ? step01(0.94, 0.6, abs(u)) * step01(0.97, 0.8, v) : 0;
          let color = mix(WHITE, hex("#f2ada1"), 0.92 * inside);
          m.c.push(...color);
          if (i < U && j < V) {
            const o = (side > 0 ? 0 : (U + 1) * (V + 1)) + j * (U + 1) + i, f = [o, o + 1, o + U + 1, o + 1, o + U + 2, o + U + 1];
            m.index.push(...(side > 0 ? f : f.reverse()));
          }
        }
    return m;
  };
  // Nariz grande: a pele preta sobe um pouco pelo focinho, com a borda irregular.
  const snout = (x, y, z) => {
    const s = abs(x);
    let d = egg(x, y, z, 0.049 + 0.12 * y, 0.038, 0.03);
    d = blend(d, egg(x, y - 0.021, z + 0.012, 0.037, 0.021, 0.022), 0.02);
    d = carve(d, egg(s - 0.021, y + 0.004, z - 0.028, 0.0095, 0.0075, 0.013), 0.008);
    return carve(d, limb(x, y, z, 0, -0.01, 0.032, 0.0012, 0, -0.036, 0.02, 0.0016), 0.004);
  };
  const nose = paint(surface(snout, [-0.065, -0.05, -0.045], [0.065, 0.06, 0.04], 0.0062), () => hex("#1d181d"));
  const whip = (x, y, z) => blend(limb(x, y, z, 0, 0, 0, 0.032, 0, 0.0, -0.1, 0.025), limb(x, y, z, 0, 0.0, -0.1, 0.025, 0, 0.05, -0.26, 0.014), 0.02);
  const tail = paint(surface(whip, [-0.045, -0.045, -0.31], [0.045, 0.075, 0.045], 0.016), () => WHITE);
  return { body: join(torso, paws, collar), head: face, tongue, ear: ear(), nose, tail };
}

// ---------- miniatura de F1: bico, cockpit, tomada de ar, laterais e tampa do motor
const racer = (x, y, z) => {
  const s = abs(z);
  let d = limb(x, y, z, -0.168, 0.017, 0, 0.0075, -0.055, 0.032, 0, 0.0205);
  d = blend(d, limb(x, y, z, -0.055, 0.032, 0, 0.0205, 0.03, 0.036, 0, 0.0245), 0.02);
  d = blend(d, limb(x, y, z, 0.03, 0.04, 0, 0.0225, 0.142, 0.03, 0, 0.0085), 0.02);
  d = blend(d, limb(x, y, z, 0.012, 0.066, 0, 0.0105, 0.095, 0.043, 0, 0.005), 0.014);
  d = blend(d, limb(x, y, s, 0.008, 0.027, 0.036, 0.0185, 0.098, 0.018, 0.014, 0.0105), 0.012);
  d = carve(d, egg(x - 0.004, y - 0.03, s - 0.04, 0.012, 0.0085, 0.0105), 0.004);
  d = carve(d, egg(x + 0.026, y - 0.061, z, 0.027, 0.02, 0.0135), 0.004);
  d = carve(d, egg(x, y - 0.068, z, 0.007, 0.0065, 0.0062), 0.002);
  return max(d, 0.0085 - y);
};

// ---------- arquivo: por peça, [vértices, índices] e depois posição, índice, normal e cor
const parts = { ...cadu(), racer: paint(surface(racer, [-0.185, 0, -0.065], [0.16, 0.085, 0.065], 0.0064), () => [1, 1, 1]) };
const chunks = [];
// Guarda só a diferença para o ponto anterior, eixo por eixo: números pequenos, que o gzip aperta quase três vezes mais.
function steps(values, axes, bits) {
  const n = values.length, out = Buffer.alloc((n * bits) / 8);
  let at = 0;
  for (let k = 0; k < axes; k++)
    for (let i = k, last = 0; i < n; i += axes, at++) {
      const d = ((values[i] - last) << (32 - bits)) >> (32 - bits), z = (d << 1) ^ (d >> 31);
      last = values[i];
      out[at] = z;
      if (bits === 16) out[n + at] = z >> 8;
    }
  return out;
}
for (const [name, m] of Object.entries(parts)) {
  const count = m.p.length / 3;
  chunks.push(
    Buffer.from(Uint16Array.of(count, m.index.length / 3).buffer),
    steps(m.p.map((v) => Math.round(v * 30000)), 3, 16),
    steps(m.index, 1, 16),
    steps(m.n.map((v) => Math.round(clamp(v, -1, 1) * 127)), 3, 8),
    steps(m.c.map((v) => Math.round(clamp(v) ** (1 / 2.2) * 255)), 3, 8),
  );
  console.log(name.padEnd(9), count, "vértices,", m.index.length / 3, "triângulos");
}
const file = gzipSync(Buffer.concat(chunks), { level: 9 });
writeFileSync(new URL("../public/room/cadu.bin", import.meta.url), file);
console.log("public/room/cadu.bin", (file.length / 1024).toFixed(0), "KB");

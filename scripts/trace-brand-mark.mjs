import sharp from "sharp";
import { mkdir, writeFile, copyFile } from "node:fs/promises";
import path from "node:path";

const source = process.argv[2];
if (!source) throw new Error("Usage: node scripts/trace-brand-mark.mjs /path/to/official-isotipo.png");

const { data, info } = await sharp(source).trim().resize({ height: 360 }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height, channels } = info;
const solid = (x, y) => x >= 0 && x < width && y >= 0 && y < height && data[(y * width + x) * channels + 3] >= 128;
const edges = new Map();
const edge = (x, y, nx, ny) => edges.set(`${x},${y}`, [nx, ny]);
for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
  if (!solid(x, y)) continue;
  if (!solid(x, y - 1)) edge(x, y, x + 1, y);
  if (!solid(x + 1, y)) edge(x + 1, y, x + 1, y + 1);
  if (!solid(x, y + 1)) edge(x + 1, y + 1, x, y + 1);
  if (!solid(x - 1, y)) edge(x, y + 1, x, y);
}

function simplify(points, epsilon) {
  if (points.length < 3) return points;
  const [a, b] = [points[0], points.at(-1)];
  let max = 0, index = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
    const distance = Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
    if (distance > max) { max = distance; index = i; }
  }
  return max > epsilon ? [...simplify(points.slice(0, index + 1), epsilon).slice(0, -1), ...simplify(points.slice(index), epsilon)] : [a, b];
}
const area = (points) => points.reduce((sum, p, i) => { const n = points[(i + 1) % points.length]; return sum + p[0] * n[1] - n[0] * p[1]; }, 0) / 2;
const inside = (p, polygon) => {
  let found = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i], b = polygon[j];
    if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) found = !found;
  }
  return found;
};

const loops = [];
while (edges.size) {
  const start = edges.keys().next().value;
  let current = start;
  const points = [];
  do {
    points.push(current.split(",").map(Number));
    const next = edges.get(current);
    if (!next) throw new Error("Open contour in official logo");
    edges.delete(current);
    current = next.join(",");
  } while (current !== start);
  const simplified = simplify([...points, points[0]], 1.05).slice(0, -1);
  if (Math.abs(area(simplified)) > 8) loops.push(simplified);
}
const shells = loops.filter((points) => area(points) > 0).map((outer) => ({ outer, holes: [] }));
for (const hole of loops.filter((points) => area(points) < 0)) {
  const parent = shells.filter((shell) => inside(hole[0], shell.outer)).sort((a, b) => area(a.outer) - area(b.outer))[0];
  if (!parent) throw new Error("Hole has no parent contour");
  parent.holes.push(hole);
}
shells.sort((a, b) => area(b.outer) - area(a.outer));
await mkdir("lib/three", { recursive: true });
await mkdir("public/brand", { recursive: true });
await writeFile("lib/three/wavys-mark.json", JSON.stringify({ source: "Official Wavys isotipo.png — alpha contour", width, height, shapes: shells }));
await copyFile(source, path.join("public/brand", "wavys-isotipo.png"));
console.log(JSON.stringify({ width, height, shapes: shells.map((s) => ({ points: s.outer.length, holes: s.holes.length })), points: shells.reduce((n, s) => n + s.outer.length + s.holes.reduce((a, h) => a + h.length, 0), 0) }));

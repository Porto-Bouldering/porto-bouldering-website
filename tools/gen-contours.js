// Generates faint topographic contour lines for the page background:
// assets/contours.svg (landscape, desktop) and assets/contours-portrait.svg (tall, phones).
// Hills never overlap (checked below) and rings are spaced by `gap` px, so the terrain stays airy.
const fs = require("fs");
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

function ring(cx, cy, r, ph) {
  const pts = [];
  for (let i = 0; i < 90; i++) {
    const t = (i / 90) * Math.PI * 2;
    const wob = 1 + 0.14 * Math.sin(2 * t + ph[0]) + 0.08 * Math.sin(3 * t + ph[1]) + 0.04 * Math.sin(5 * t + ph[2]);
    pts.push([cx + Math.cos(t) * r * wob * 1.35, cy + Math.sin(t) * r * wob]);
  }
  return pts;
}
const inside = (p, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > p[1]) !== (yj > p[1]) && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) c = !c; } return c; };

function write(file, W, H, hills, gap, opacity = 0.07) {
  const built = hills.map(([cx, cy, R]) => {
    const ph = [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28];
    const n = Math.max(3, Math.round(R / gap));
    const rings = []; for (let k = 1; k <= n; k++) rings.push(ring(cx, cy, (R * k) / n, ph));
    return rings;
  });
  // no two hills may overlap: the outer ring of one must not contain any point of the other's outer ring (with a margin)
  for (let a = 0; a < built.length; a++) for (let b = a + 1; b < built.length; b++) {
    const oa = built[a][built[a].length - 1], ob = built[b][built[b].length - 1];
    const grow = (poly, c) => poly.map(([x, y]) => [c[0] + (x - c[0]) * 1.08, c[1] + (y - c[1]) * 1.08]);
    const ca = hills[a], cb = hills[b];
    if (ob.some((p) => inside(p, grow(oa, ca))) || oa.some((p) => inside(p, grow(ob, cb)))) console.warn("OVERLAP", file, a, b);
  }
  const paths = built.map((rings) => rings.map((pts) => `<path d="M${pts.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join("L")}Z"/>`).join("")).join("");
  fs.writeFileSync(file,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke="#fff" stroke-opacity="${opacity}" stroke-width="1.5">${paths}</g></svg>\n`);
  console.log(file, "written,", built.reduce((s, r) => s + r.length, 0), "rings");
}

write("assets/contours.svg", 1600, 1000, [[250, 250, 170], [1260, 190, 140], [830, 650, 190], [150, 860, 120], [1450, 830, 150]], 30);
// Phones: hills spread from top to bottom so the terrain shows on the whole screen.
write("assets/contours-portrait.svg", 800, 1600, [[190, 190, 150], [620, 450, 130], [190, 730, 150], [620, 1010, 140], [180, 1280, 140], [610, 1520, 110]], 27, 0.11);

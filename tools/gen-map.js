// Builds the Lavadores map on the home pages (index.html, en/index.html).
// Run: node tools/gen-map.js   It rewrites the <nav class="boulders">…</nav> block in both files.
//
// The map is a top-down sketch of Lavadores beach (coast, rock platforms and road traced from OpenStreetMap, see
// tools/lavadores-geo.json) with the site menu laid out on it as boulders. Terrain contours are drawn in the SVG and
// masked out around each boulder so the rocks and their labels stay clean.
const fs = require("fs");
const path = require("path");
const GEO = JSON.parse(fs.readFileSync(path.join(__dirname, "lavadores-geo.json"), "utf8"));

// Boulder outlines: corner lists (the same five shapes the home page has always used, notch facing different ways),
// recentred on `at` and scaled by `k` (times the layout's `size`). fs = label size in map units. dir/dist/ang place the
// label: it sits `dist` away from the rock edge in direction `dir` (degrees, 0 = right, 90 = down), tilted by `ang`.
const OUTLINES = [
  [[60,300],[150,200],[215,175],[300,215],[375,320],[350,380],[260,365],[215,470],[120,455],[50,380]],
  [[450,150],[520,85],[640,80],[700,115],[690,190],[610,215],[560,250],[485,225]],
  [[765,170],[850,98],[935,125],[975,210],[930,235],[880,300],[800,280],[750,230]],
  [[420,420],[480,360],[590,350],[660,420],[640,500],[595,520],[560,570],[470,555],[405,490]],
  [[730,470],[790,420],[880,415],[950,460],[930,540],[890,600],[800,590],[725,530]],
];
const flip = (pts, f) => { // mirror inside its own bounding box so the notch faces another way
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const sx = Math.min(...xs) + Math.max(...xs), sy = Math.min(...ys) + Math.max(...ys);
  return pts.map(([x, y]) => [f.includes("x") ? sx - x : x, f.includes("y") ? sy - y : y]);
};
const OUT = [OUTLINES[0], flip(OUTLINES[1], "x"), flip(OUTLINES[2], "y"), flip(OUTLINES[3], "xy"), OUTLINES[4]];

// Two layouts on the same map: D (landscape, boulders spread along the beach) and M (phones, portrait: the crop runs
// inland from the coast and the boulders are stacked in a zig-zag so the whole menu fits without scrolling).
const LAYOUTS = {
  d: { cls: "d-only", size: 0.75, // size: overall boulder multiplier (labels keep their size)
    vb: [250, 120, 1200, 580], sea: [300, 170], scale: [1290, 650], roadAt: "66%", boulders: [
    { at: [520, 500], k: 0.72, fs: 36, dir: 235, dist: 75, ang: -10 },
    { at: [820, 425], k: 0.78, fs: 32, dir: 270, dist: 80, ang: -5 },
    { at: [1075, 480], k: 0.72, fs: 32, dir: 255, dist: 70, ang: -8 },
    { at: [850, 592], k: 0.66, fs: 32, dir: 190, dist: 80, ang: 8 },
    { at: [1300, 555], k: 0.62, fs: 30, dir: 270, dist: 80, ang: 6 },
  ] },
  m: { cls: "m-only", par: "xMidYMin", size: 1, vb: [370, 255, 520, 830], sea: null, scale: [430, 1065], roadAt: "52%", boulders: [
    { at: [525, 525], k: 0.62, fs: 40, dir: 270, dist: 65, ang: -8 },
    { at: [735, 585], k: 0.6, fs: 36, dir: 270, dist: 65, ang: 6 },
    { at: [650, 745], k: 0.62, fs: 36, dir: 180, dist: 60, ang: -5 },
    { at: [790, 895], k: 0.56, fs: 36, dir: 90, dist: 65, ang: 6 },
    { at: [515, 950], k: 0.52, fs: 34, dir: 270, dist: 60, ang: -4 },
  ] },
};
const LABELS = {
  "index.html": [["Missão", "/sobre/", ""], ["Croquis", "/topos/", ""], ["Blog", 0, "Brevemente"], ["Galeria", 0, "Brevemente"], ["Contacta-nos", "/contactos/", ""]],
  "en/index.html": [["Mission", "/en/about/", ""], ["Topos", "/en/topos/", ""], ["Blog", 0, "Coming soon"], ["Gallery", 0, "Coming soon"], ["Contact us", "/en/contact/", ""]],
};
const TEXT = {
  "index.html": { nav: "Mapa de Lavadores", map: "Mapa de Lavadores com os blocos do menu", sea: "Oceano Atlântico", road: "AVENIDA DA BEIRA MAR" },
  "en/index.html": { nav: "Lavadores map", map: "Map of Lavadores with the menu as boulders", sea: "Atlantic Ocean", road: "AVENIDA DA BEIRA MAR" },
};

// --- geometry helpers ---
const cen = (p) => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
const TENSION = 1 / 6; // Catmull-Rom handles: lower hugs the corners, higher is rounder
function bezSegs(pts) {
  const n = pts.length, at = (i) => pts[(i + n) % n];
  return pts.map((p1, i) => { const p0 = at(i - 1), p2 = at(i + 1), p3 = at(i + 2);
    return [p1, [p1[0] + (p2[0] - p0[0]) * TENSION, p1[1] + (p2[1] - p0[1]) * TENSION], [p2[0] - (p3[0] - p1[0]) * TENSION, p2[1] - (p3[1] - p1[1]) * TENSION], p2]; });
}
const f1 = (v) => v[0].toFixed(1) + "," + v[1].toFixed(1);
const smooth = (pts) => "M" + f1(pts[0]) + " " + bezSegs(pts).map(([, c1, c2, b]) => "C" + f1(c1) + " " + f1(c2) + " " + f1(b)).join(" ") + " Z";
function sampled(pts, steps = 10) {
  const out = [];
  for (const [a, c1, c2, b] of bezSegs(pts)) for (let k = 0; k < steps; k++) { const t = k / steps, u = 1 - t;
    out.push([0, 1].map(j => u * u * u * a[j] + 3 * u * u * t * c1[j] + 3 * u * t * t * c2[j] + t * t * t * b[j])); }
  return out;
}
function rayHit(c, d, poly) { // farthest crossing of the ray c + t*d with the polygon: the point on the rock's edge
  let best = null;
  for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], ex = b[0] - a[0], ey = b[1] - a[1], den = d[0] * ey - d[1] * ex; if (Math.abs(den) < 1e-9) continue;
    const t = ((a[0] - c[0]) * ey - (a[1] - c[1]) * ex) / den, u = ((a[0] - c[0]) * d[1] - (a[1] - c[1]) * d[0]) / den; if (t > 0 && u >= 0 && u <= 1 && (best === null || t > best)) best = t; }
  return [c[0] + d[0] * best, c[1] + d[1] * best];
}
// Leader line ends at the edge of the (padded, tilted) label box rather than running through the word.
function stopAtBox(A, P, ang, w, fs, sub) {
  const r = -ang * Math.PI / 180, dx = A[0] - P[0], dy = A[1] - P[1];
  const a = [dx * Math.cos(r) - dy * Math.sin(r), dx * Math.sin(r) + dy * Math.cos(r)];
  const hw = w / 2 + 7, top = -fs * 0.55 - 7, bot = (sub ? fs * 0.35 + 22 + 16 : fs * 0.55) + 7;
  const inside = (t) => { const x = a[0] * (1 - t), y = a[1] * (1 - t); return Math.abs(x) <= hw && y >= top && y <= bot; };
  if (inside(0)) return A;
  let lo = 0, hi = 1;
  for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (inside(m)) hi = m; else lo = m; }
  return [A[0] + (P[0] - A[0]) * hi, A[1] + (P[1] - A[1]) * hi];
}

// Placed rocks per layout (shared by both languages: same outlines and label positions).
for (const L of Object.values(LAYOUTS)) L.rocks = L.boulders.map((b, i) => {
  const src = OUT[i], c0 = cen(src);
  const ctrl = src.map(p => [b.at[0] + (p[0] - c0[0]) * b.k * L.size, b.at[1] + (p[1] - c0[1]) * b.k * L.size]);
  return { ...b, ctrl, poly: sampled(ctrl) };
});
const allLabels = Object.values(LABELS);

function boulderSvg(L, id, labels, i) {
  const [name, href, sub] = labels[i], r = L.rocks[i];
  const longest = allLabels.map(l => l[i][0]).reduce((a, b) => (b.length > a.length ? b : a));
  const longSub = allLabels.map(l => l[i][2]).reduce((a, b) => (b.length > a.length ? b : a));
  const w = Math.max(longest.length * r.fs * 0.62, longSub.length * 15) + 10;
  const rad = r.dir * Math.PI / 180, d = [Math.cos(rad), Math.sin(rad)];
  const c = cen(r.ctrl), A = rayHit(c, d, r.poly), P = [A[0] + d[0] * r.dist, A[1] + d[1] * r.dist];
  const E = stopAtBox(A, P, r.ang, w, r.fs, longSub);
  const f = (v) => v.map(n => n.toFixed(0)).join(",");
  const path = smooth(r.ctrl);
  const tag = href ? "a" : "g";
  const attrs = href ? 'class="boulder" href="' + href + '" aria-label="' + name + '"' : 'class="boulder soon" role="img" aria-label="' + name + (sub ? " (" + sub + ")" : "") + '"';
  return '        <' + tag + " " + attrs + ' style="--i:' + i + '">\n'
    + (href ? '          <path class="shadow" d="' + path + '"/>\n' : "")
    + (href ? '          <path class="rockbase" d="' + path + '"/>\n' : "")
    + '          <path class="rock" fill="url(#hatch-' + id + ')" d="' + path + '"/>\n'
    + '          <path class="leader" d="M' + f(A) + " L" + f(E) + '"/>\n'
    + '          <circle class="dot" cx="' + A[0].toFixed(0) + '" cy="' + A[1].toFixed(0) + '" r="5"/>\n'
    + '          <g transform="translate(' + f(P) + ") rotate(" + r.ang + ')">\n'
    + '            <text class="name" text-anchor="middle" y="' + Math.round(r.fs * 0.35) + '" font-size="' + r.fs + '">' + name + "</text>"
    + (sub ? '\n              <text class="sub" y="' + Math.round(r.fs * 0.35 + 30) + '" text-anchor="middle">' + sub + "</text>" : "")
    + "\n            </g>\n          </" + tag + ">";
}

const indent = (text, n) => text.replace(/^(?=.)/gm, " ".repeat(n));

function svg(file, id) {
  const L = LAYOUTS[id], labels = LABELS[file], T = TEXT[file], rocks = L.rocks;
  const coast = GEO.coast;
  // Generous bounds: the map sits in a box of any proportions and the sea/land must still fill it edge to edge.
  const seaPts = coast + " 40,495 -900,495 -900,-900 3000,-900 3000,428";
  const landPts = coast + " 40,495 -900,495 -900,1500 3000,1500 3000,428";
  const holes = rocks.map(r => '<path d="' + smooth(r.ctrl) + '"/>').join("");
  const swell = [14, 32, 56, 86, 122].map((o, i) => '<polyline points="' + coast + '" transform="translate(0 ' + (-o) + ')" opacity="' + (0.85 - i * 0.15).toFixed(2) + '"/>').join("");
  return '      <svg class="' + L.cls + '" viewBox="' + L.vb.join(" ") + '" preserveAspectRatio="' + (L.par || "xMidYMid") + ' meet" role="group" aria-label="' + T.map + '">\n'
    + '        <defs>\n'
    + '          <pattern id="hatch-' + id + '" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><line x1="0" y1="0" x2="0" y2="14" stroke="#d9d9d9" stroke-width="2.2" stroke-opacity=".55"/></pattern>\n'
    + '          <pattern id="plat-' + id + '" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)"><line x1="0" y1="0" x2="0" y2="10" stroke="#d9d9d9" stroke-opacity=".16" stroke-width="1.2"/></pattern>\n'
    + '          <filter id="soft-' + id + '" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="34"/></filter>\n'
    + '          <clipPath id="land-' + id + '"><polygon points="' + landPts + '"/></clipPath>\n'
    + '          <mask id="clear-' + id + '" maskUnits="userSpaceOnUse" x="-900" y="-900" width="3900" height="2400"><rect x="-900" y="-900" width="3900" height="2400" fill="#fff"/><g fill="#000" stroke="#000" stroke-width="70" stroke-linejoin="round" filter="url(#soft-' + id + ')">' + holes + '</g></mask>\n'
    + '        </defs>\n'
    + '        <g class="map-bg" aria-hidden="true">\n'
    + '          <polygon class="sea" points="' + seaPts + '"/>\n'
    + '          <g class="swell" fill="none">' + swell + '</g>\n'
    + '          <g clip-path="url(#land-' + id + ')"><image class="contours" href="/assets/contours.svg" x="-400" y="-500" width="2400" height="1500" preserveAspectRatio="none" mask="url(#clear-' + id + ')"/></g>\n'
    + '          <g class="platforms">' + GEO.rock.map(p => '<polygon points="' + p + '" fill="url(#plat-' + id + ')"/>').join("") + '</g>\n'
    + '          <polyline class="coast" points="' + coast + '"/>\n'
    + '          <path id="road-' + id + '" class="road" d="M' + GEO.road[0].replace(/ /g, " L") + '"/>\n'
    + '          <text class="map-label road-name"><textPath href="#road-' + id + '" startOffset="' + L.roadAt + '">' + T.road + '</textPath></text>\n'
    + (L.sea ? '          <text class="map-label sea-name" x="' + L.sea[0] + '" y="' + L.sea[1] + '">' + T.sea + '</text>\n' : "")
    + '          <g class="scale" transform="translate(' + L.scale.join(" ") + ')" fill="none"><path d="M0 0h128.7" stroke-width="2"/><path d="M0-5v10M128.7-5v10"/><text x="64" y="20" text-anchor="middle" class="map-label" stroke="none">100 m</text><path d="M-46-6h28l-7-6M-18-6l-7 6" stroke-width="2"/><text x="-32" y="14" text-anchor="middle" class="map-label" stroke="none">N</text></g>\n'
    + '        </g>\n'
    + labels.map((_, i) => boulderSvg(L, id, labels, i)).join("\n") + "\n"
    + "      </svg>";
}

for (const file of Object.keys(LABELS)) {
  let s = fs.readFileSync(path.join(__dirname, "..", file), "utf8");
  const a = s.indexOf('<nav class="boulders"'), b = s.indexOf("</nav>", a) + 6;
  s = s.slice(0, a) + '<nav class="boulders" aria-label="' + TEXT[file].nav + '">\n' + indent(svg(file, "d") + "\n" + svg(file, "m"), 6) + "\n          </nav>" + s.slice(b);
  fs.writeFileSync(path.join(__dirname, "..", file), s);
}
console.log("map written");

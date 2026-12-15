// Generates assets/contours.svg: faint topographic contour lines for the page background.
const fs = require("fs");
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const W = 1600, H = 1000;
const hills = [[260, 260, 230], [1250, 200, 190], [820, 640, 260], [160, 860, 170], [1450, 820, 220]];
let paths = "";
for (const [cx, cy, R] of hills) {
  const ph = [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28];
  for (let k = 1; k <= 9; k++) {
    const base = (R * k) / 9;
    let d = "";
    for (let i = 0; i <= 90; i++) {
      const t = (i / 90) * Math.PI * 2;
      const wob = 1 + 0.14 * Math.sin(2 * t + ph[0]) + 0.08 * Math.sin(3 * t + ph[1]) + 0.04 * Math.sin(5 * t + ph[2]);
      const r = base * wob;
      d += (i ? "L" : "M") + (cx + Math.cos(t) * r * 1.35).toFixed(1) + "," + (cy + Math.sin(t) * r).toFixed(1);
    }
    paths += `<path d="${d}Z"/>`;
  }
}
fs.writeFileSync("assets/contours.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke="#fff" stroke-opacity="0.07" stroke-width="1.5">${paths}</g></svg>\n`);
console.log("contours.svg written");

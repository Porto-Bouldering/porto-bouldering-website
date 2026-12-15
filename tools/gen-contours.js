// Generates faint topographic contour lines for the page background:
// assets/contours.svg (landscape, desktop) and assets/contours-portrait.svg (tall, phones).
const fs = require("fs");
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

function write(file, W, H, hills, opacity = 0.07) {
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
  fs.writeFileSync(file,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke="#fff" stroke-opacity="${opacity}" stroke-width="1.5">${paths}</g></svg>\n`);
  console.log(file, "written");
}

write("assets/contours.svg", 1600, 1000, [[260, 260, 230], [1250, 200, 190], [820, 640, 260], [160, 860, 170], [1450, 820, 220]]);
// Phones: hills spread from top to bottom so the terrain shows on the whole screen, not just the lower part.
write("assets/contours-portrait.svg", 800, 1600, [[170, 190, 210], [640, 330, 190], [200, 620, 230], [620, 860, 210], [150, 1100, 200], [610, 1330, 200], [260, 1500, 170]], 0.11);

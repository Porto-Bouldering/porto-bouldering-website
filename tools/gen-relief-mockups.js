// Builds two throw-away mockups of the boulder hover "relief" in /mockups/. Run: node tools/gen-relief-mockups.js
const fs = require("fs");
const src = fs.readFileSync("index.html", "utf8");

const SEL = (s) => `a.boulder:hover ${s}, a.boulder:is(:active,.open) ${s}, a.boulder:focus-visible ${s}`;

const half = `
/* MOCKUP A: same relief, half the depth */
${SEL(".shadow")} { transform: translate(3.375px, 3.375px) !important; }
${SEL(".rock")} { transform: translate(-1.125px, -1.125px) !important; }
/* outlines at 2.5 */
.boulder .rock, .boulder .shadow { stroke-width: 2.5; }
/* opaque backing so nothing shows through the hatch while the shadow fades out */
.boulder .rockbase { fill: var(--bg); transform-box: fill-box; transform-origin: center; transition: transform .25s ease; }
${SEL(".rockbase")} { transform: translate(-1.125px, -1.125px); }`;

const fill = `
/* MOCKUP B: no relief; each hatch stripe thickens gradually until they merge into a solid fill */
${SEL(".shadow")} { opacity: 0 !important; }
${SEL(".rock")} { transform: none !important; }
.d-only a.boulder .rock { fill: url(#hatch-d) !important; }
.m-only a.boulder .rock { fill: url(#hatch-m) !important; }
.boulder .grow line { stroke: var(--accent); stroke-width: 2.2; transition: stroke-width .35s ease-in-out; }
.boulder .growfill { pointer-events: none; }
a.boulder:hover .grow line, a.boulder:is(:active,.open) .grow line, a.boulder:focus-visible .grow line { stroke-width: 15; }`;

function build(css, withFill, title, withBase) {
  let h = src.replace("</head>", `<meta name="robots" content="noindex" /><style>${css}</style></head>`);
  h = h.replace(/<title>.*?<\/title>/, `<title>${title}</title>`);
  if (withBase) h = h.replace(/<a class="boulder"[\s\S]*?<\/a>/g, (blk) => blk.replace(/<path class="rock"[^>]*? d="([^"]+)"\/>/, (m, d) => '<path class="rockbase" d="' + d + '"/>' + m));
  if (withFill) {
    let n = 0;
    h = h.replace(/<a class="boulder"[\s\S]*?<\/a>/g, (blk) => blk.replace(/(<path class="rock"[^>]*? d="([^"]+)"\/>)/, (m, rock, d) => {
      const id = "grow-" + n++;
      return rock + '<defs><pattern id="' + id + '" class="grow" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><line x1="0" y1="0" x2="0" y2="14"/><line x1="14" y1="0" x2="14" y2="14"/></pattern></defs><path class="growfill" fill="url(#' + id + ')" d="' + d + '"/>';
    }));
  }
  return h;
}
fs.writeFileSync("mockups/relief-half.html", build(half, false, "Mockup A: relief 50%", true));
fs.writeFileSync("mockups/relief-stripes.html", build(fill, true, "Mockup B: gradual fill"));
console.log("ok");

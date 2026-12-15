// Builds the clickable boulder map on the home pages (index.html, en/index.html).
// Run: node tools/gen-boulders.js   It rewrites the <nav class="boulders">…</nav> block in both files.
// Two layouts: D (desktop, landscape) and M (phones, portrait). Labels are placed automatically: centred on the
// end of their leader line, tilted along the rock face, clear of other rocks and labels. Then small decorative
// boulders are scattered into the gaps that are left.
const fs = require("fs");
// outside: [x, y, size] of a few decorative rocks beyond the frame, so the group doesn't read as a rectangle.
const D = { vb: [-20, -10, 1060, 640], cls: "d-only", id: "d", sub: 17,
 outside: [[-115, 300, 30], [760, -55, 26], [995, 630, 28]], // left; above topos and blog; diagonal below contact
 rocks: [
  { pts: [[60,300],[150,200],[215,175],[300,215],[375,320],[350,380],[260,365],[215,470],[120,455],[50,380]], fs: 34 },
  { pts: [[450,150],[520,85],[640,80],[700,115],[690,190],[610,215],[560,250],[485,225]], fs: 26, flip: "x" },
  { pts: [[765,170],[850,98],[935,125],[975,210],[930,235],[880,300],[800,280],[750,230]], fs: 26, flip: "y" },
  { pts: [[420,420],[480,360],[590,350],[660,420],[640,500],[595,520],[560,570],[470,555],[405,490]], fs: 26, flip: "xy" },
  { pts: [[730,470],[790,420],[880,415],[950,460],[930,540],[890,600],[800,590],[725,530]], fs: 24 },
 ],
 deco: [] };
// The outlines were drawn with their notch (the concave bit) all facing lower-right. flip mirrors a rock inside its
// own bounding box (same place and size), so the notches face different ways.
D.rocks.forEach(r => {
  if (!r.flip) return;
  const xs = r.pts.map(p=>p[0]), ys = r.pts.map(p=>p[1]);
  const sx = Math.min(...xs) + Math.max(...xs), sy = Math.min(...ys) + Math.max(...ys);
  r.pts = r.pts.map(([x,y]) => [r.flip.includes("x") ? sx-x : x, r.flip.includes("y") ? sy-y : y]);
});
// Portrait: a compact, interlocking two-column layout so a phone shows the whole map with little scrolling.
// The rocks here are only slots (bounding boxes); the shapes come from the desktop outlines below.
// "up" lists boulders whose label should sit above the rock, so the next headline appears sooner.
// up: label above the rock. flat: label beside it (saves height). side: label leans left (-1) or right (1).
const M = { vb: [0, 0, 600, 790], par: "xMidYMin", cls: "m-only", id: "m", sub: 22, up: [2, 3], flat: [4], side: { 1: -1 },
 rocks: [
  { pts: [[12,58],[232,58],[232,223],[12,223]], fs: 30 },
  { pts: [[370,150],[585,150],[585,310],[370,310]], fs: 28 },
  { pts: [[100,365],[290,365],[290,515],[100,515]], fs: 28 },
  { pts: [[315,468],[530,468],[530,622],[315,622]], fs: 28 },
  { pts: [[22,610],[222,610],[222,765],[22,765]], fs: 26 },
 ],
 deco: [] };
// The portrait layout reuses the desktop outlines (same index = same boulder), scaled to fit the old portrait slots.
{
  const bb = (pts) => { const xs=pts.map(p=>p[0]), ys=pts.map(p=>p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
  M.rocks.forEach((r, i) => {
    const src = bb(D.rocks[i].pts), slot = bb(r.pts);
    const k = Math.min((slot[2]-slot[0])/(src[2]-src[0]), (slot[3]-slot[1])/(src[3]-src[1]));
    const cs = [(src[0]+src[2])/2, (src[1]+src[3])/2], cd = [(slot[0]+slot[2])/2, (slot[1]+slot[3])/2];
    r.pts = D.rocks[i].pts.map(p => [cd[0] + (p[0]-cs[0])*k, cd[1] + (p[1]-cs[1])*k]);
  });
}
const L = {
 "index.html": [["Missão","/sobre/",""],["Topos","/topos/",""],["Blog",0,"Brevemente"],["Galeria",0,"Brevemente"],["Contacta-nos","/contactos/",""]],
 "en/index.html": [["Mission","/en/about/",""],["Topos","/en/topos/",""],["Blog",0,"Coming soon"],["Gallery",0,"Coming soon"],["Contact us","/en/contact/",""]],
};
const NAV_LABEL = { "index.html": "Explora", "en/index.html": "Explore" };
const cen = (p) => [p.reduce((s,q)=>s+q[0],0)/p.length, p.reduce((s,q)=>s+q[1],0)/p.length];
function inPoly(pt, poly) { let c = false; for (let i=0,j=poly.length-1;i<poly.length;j=i++){ const [xi,yi]=poly[i],[xj,yj]=poly[j]; if ((yi>pt[1])!==(yj>pt[1]) && pt[0] < (xj-xi)*(pt[1]-yi)/(yj-yi)+xi) c=!c; } return c; }
function distSeg(p,a,b){ const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy))); return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy); }
function near(pt, poly, m) { if (inPoly(pt, poly)) return true; for (let i=0;i<poly.length;i++) if (distSeg(pt,poly[i],poly[(i+1)%poly.length])<m) return true; return false; }
function rayHit(c, d, poly) {
  let best = null;
  for (let i=0;i<poly.length;i++){ const a=poly[i], b=poly[(i+1)%poly.length]; const ex=b[0]-a[0], ey=b[1]-a[1]; const den=d[0]*ey-d[1]*ex; if (Math.abs(den)<1e-9) continue; const t=((a[0]-c[0])*ey-(a[1]-c[1])*ex)/den, u=((a[0]-c[0])*d[1]-(a[1]-c[1])*d[0])/den; if (t>0&&u>=0&&u<=1&&(best===null||t>best)) best=t; }
  return [c[0]+d[0]*best, c[1]+d[1]*best];
}
// The word is centred on P and tilted a little. Local box: x in [-w/2,w/2], y in [top,bot] (name is centred on y=0).
function box(w, fs, sub) { return { hw: w/2, top: -fs*0.55, bot: sub ? fs*0.35 + sub + 16 : fs*0.55 }; }
function textPoints(P, ang, w, fs, sub) {
  const r = ang*Math.PI/180, ux=[Math.cos(r),Math.sin(r)], uy=[-Math.sin(r),Math.cos(r)];
  const B = box(w, fs, sub), pts=[];
  for (let x=-B.hw;x<=B.hw;x+=Math.max(8,w/14)) for (let y=B.top;y<=B.bot;y+=10) pts.push([P[0]+ux[0]*x+uy[0]*y, P[1]+ux[1]*x+uy[1]*y]);
  return pts;
}
// Where the leader (A -> P) meets the label box, so the line runs up to the middle of the word and stops at its edge.
function stopAtBox(A, P, ang, w, fs, sub) {
  const r = -ang*Math.PI/180, loc=(q)=>{ const dx=q[0]-P[0], dy=q[1]-P[1]; return [dx*Math.cos(r)-dy*Math.sin(r), dx*Math.sin(r)+dy*Math.cos(r)]; };
  const B = box(w, fs, sub), pad = 7, a = loc(A);
  let lo=0, hi=1; // point = A + t*(P-A); find the first t where the point is inside the padded box
  const inside=(t)=>{ const x=a[0]*(1-t), y=a[1]*(1-t); return Math.abs(x)<=B.hw+pad && y>=B.top-pad && y<=B.bot+pad; };
  if (inside(0)) return A;
  for (let i=0;i<30;i++){ const m=(lo+hi)/2; if (inside(m)) hi=m; else lo=m; }
  return [A[0]+(P[0]-A[0])*hi, A[1]+(P[1]-A[1])*hi];
}
// Angle (degrees, -90..90) of the rock edge nearest to point A: the label leans the way the rock face does.
function edgeAngle(A, poly) {
  let best=null;
  for (let i=0;i<poly.length;i++){ const a=poly[i], b=poly[(i+1)%poly.length], dd=distSeg(A,a,b); if (!best||dd<best.dd) best={dd,a,b}; }
  let t=Math.atan2(best.b[1]-best.a[1], best.b[0]-best.a[0])*180/Math.PI;
  while (t>90) t-=180; while (t<=-90) t+=180;
  return t;
}
// Small decorative boulders: each gets its own outline (5-9 corners, uneven radii, stretched and rotated) and is dropped
// into the biggest remaining gap (best-candidate sampling), clear of the rocks, the labels and the leader lines.
// One irregular outline: 5-9 corners with uneven radii, stretched and rotated.
function pebble(c, R, stretch, rot, rnd) {
  const v = 5 + Math.floor(rnd() * 5), ph = rnd() * 6.28, pts = [];
  for (let i=0;i<v;i++) {
    const a = ph + (i + (rnd()-0.5)*0.55) / v * Math.PI * 2, r = R * (0.62 + rnd() * 0.55);
    const x = Math.cos(a) * r * stretch, y = Math.sin(a) * r / Math.sqrt(stretch);
    pts.push([c[0] + x*Math.cos(rot) - y*Math.sin(rot), c[1] + x*Math.sin(rot) + y*Math.cos(rot)]);
  }
  return pts;
}
function makeDeco(S, placed, count, seed) {
  let s = seed; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const [vx,vy,vw,vh] = S.vb, rocks = S.rocks.map(r=>r.pts), out = [], keep = [];
  placed.forEach(p => { p.pts.forEach(q => keep.push(q)); for (let t=0;t<=1;t+=0.1) keep.push([p.A[0]+(p.E[0]-p.A[0])*t, p.A[1]+(p.E[1]-p.A[1])*t]); });
  const rockDist = (c) => Math.min(...rocks.map(poly => inPoly(c, poly) ? -1 : Math.min(...poly.map((a,i)=>distSeg(c,a,poly[(i+1)%poly.length])))));
  for (let n=0; n<count; n++) {
    let best = null;
    for (let tries=0; tries<400; tries++) {
      const R = 24 + Math.pow(rnd(), 1.0) * 44, stretch = 0.65 + rnd() * 0.9, rot = rnd() * Math.PI;
      const c = [vx + 14 + R + rnd() * (vw - 28 - 2*R), vy + 14 + R + rnd() * (vh - 28 - 2*R)], reach = R * stretch + 4;
      const rd = rockDist(c); if (rd < reach + 26) continue;
      let d = rd;
      for (const k of keep) d = Math.min(d, Math.hypot(k[0]-c[0], k[1]-c[1]) - 14);
      for (const o of out) d = Math.min(d, Math.hypot(o.c[0]-c[0], o.c[1]-c[1]) - o.R * 1.1);
      d -= R * 1.1; if (d < 14) continue;
      if (!best || d > best.d) best = { d, c, R, stretch, rot };
    }
    if (!best) break;
    out.push({ c: best.c, R: best.R * Math.max(1, best.stretch), pts: pebble(best.c, best.R, best.stretch, best.rot, rnd) });
  }
  return out.map(o => o.pts);
}
function place(S, labels) {
  const polys = S.rocks.map(r=>r.pts).concat(S.deco.map(p=>sampled(p)));
  const placed = [], done = [];
  const [vx,vy,vw,vh] = S.vb;
  // widest labels first: they have the fewest places they fit
  const order = labels.map((l,i)=>i).sort((a,b)=>Math.max(labels[b][0].length*S.rocks[b].fs, 0) - Math.max(labels[a][0].length*S.rocks[a].fs, 0));
  order.forEach((i) => { const [name,href,sub] = labels[i];
    const r = S.rocks[i], c = cen(r.pts);
    const w = Math.max(name.length*r.fs*0.62, sub? sub.length*(S.sub*0.6+2):0) + 10;
    let best = null;
    for (const len of [70,95,125,160,200,250]) for (let angD=0;angD<360;angD+=10) for (const k of [1,0.75,1.3,0.55,1.6,-0.6,-1]) {
      const d=[Math.cos(angD*Math.PI/180), Math.sin(angD*Math.PI/180)];
      const A = rayHit(c, d, r.pts), P=[A[0]+d[0]*len, A[1]+d[1]*len];
      // follow the rock face, damped so it stays a slight tilt (6 to 16 degrees, never flat)
      const t = edgeAngle(A, r.pts), sgn = t===0 ? (i%2?1:-1) : Math.sign(t), ang = Math.sign(k)*sgn*Math.min(16, Math.max(6, Math.abs(t)*0.45*Math.abs(k)));
      const pts = textPoints(P, ang, w, r.fs, sub ? S.sub : 0);
      const bad = pts.some(p => p[0]<vx+4||p[0]>vx+vw-4||p[1]<vy+4||p[1]>vy+vh-4 || polys.some(poly=>near(p,poly,14)) || done.some(q=>q.pts.some(z=>Math.hypot(z[0]-p[0],z[1]-p[1])<34)));
      if (bad) continue;
      let cross=false; for (let t=0.1;t<=1;t+=0.1){ const q=[A[0]+(P[0]-A[0])*t, A[1]+(P[1]-A[1])*t]; if (polys.some((poly,k)=>k!==i && near(q,poly,10))) cross=true; }
      if (cross) continue;
      const gc=cen(S.rocks.map(q=>cen(q.pts))); const inward=((gc[0]-c[0])*d[0]+(gc[1]-c[1])*d[1])/Math.hypot(gc[0]-c[0],gc[1]-c[1]); const score = inward*25 + (S.up && S.up.includes(i) && d[1] > -0.3 ? 400 : 0) + (S.flat && S.flat.includes(i) && Math.abs(d[1]) > 0.5 ? 400 : 0) + (S.side && S.side[i] && Math.sign(d[0]) !== S.side[i] ? 400 : 0) + len*0.3 + (k<0 ? 12 : 0); // against the rock face only as a last resort
      if (!best || score < best.score) best = {score,A,P,E:stopAtBox(A,P,ang,w,r.fs,sub?S.sub:0),ang,pts};
    }
    if (!best) { console.error("NO PLACEMENT", name, S.id); process.exit(1); }
    placed[i] = best; done.push(best);
  });
  return placed;
}
// Smooth outline: a closed cubic Bézier through every corner (Catmull-Rom tangents). TENSION scales the handles:
// 1/6 is classic Catmull-Rom; lower is tighter (closer to the polygon), higher is rounder.
const TENSION = 1/6;
function bezSegs(pts) {
  const n = pts.length, at = (i) => pts[(i + n) % n];
  return pts.map((p1, i) => { const p0 = at(i-1), p2 = at(i+1), p3 = at(i+2);
    return [p1, [p1[0]+(p2[0]-p0[0])*TENSION, p1[1]+(p2[1]-p0[1])*TENSION], [p2[0]-(p3[0]-p1[0])*TENSION, p2[1]-(p3[1]-p1[1])*TENSION], p2]; });
}
function smooth(pts) {
  const f = (v) => v[0].toFixed(1)+","+v[1].toFixed(1);
  return "M"+f(pts[0])+" "+bezSegs(pts).map(([,c1,c2,b]) => "C"+f(c1)+" "+f(c2)+" "+f(b)).join(" ")+" Z";
}
// The curve as a dense polygon, so label placement and gap-finding follow the drawn shape.
function sampled(pts, steps = 10) {
  const out = [];
  for (const [a,c1,c2,b] of bezSegs(pts)) for (let k=0;k<steps;k++) { const t=k/steps, u=1-t;
    out.push([0,1].map(j => u*u*u*a[j] + 3*u*u*t*c1[j] + 3*u*t*t*c2[j] + t*t*t*b[j])); }
  return out;
}
// Diagonal chalk hatching inside the clickable rocks, like a hand-drawn topo guide. The phone map is drawn
// smaller on screen, so its lines are spaced wider in map units to look the same.
function defs(S) {
  const gap = S.id === "m" ? 18 : 14;
  return '        <defs><pattern id="hatch-'+S.id+'" width="'+gap+'" height="'+gap+'" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><line x1="0" y1="0" x2="0" y2="'+gap+'" stroke="#d9d9d9" stroke-width="2.2" stroke-opacity=".55"/></pattern></defs>\n';
}
function svg(S, labels, pl) {
  const deco = S.deco.map(p=>'        <path class="deco" d="'+smooth(p)+'"/>').join("\n");
  const f=(v)=>v.toFixed(0);
  const g = labels.map(([name,href,sub],i)=>{
    const r=S.rocks[i], l=pl[i];
    const tag = href ? "a" : "g";
    const attrs = href ? 'class="boulder" href="'+href+'" aria-label="'+name+'"' : 'class="boulder soon" role="img" aria-label="'+name+(sub?" ("+sub+")":"")+'"';
    return '        <'+tag+' '+attrs+' style="--i:'+i+'">\n'
     +(href ? '          <path class="shadow" d="'+smooth(r.ctrl)+'"/>\n' : "") // relief block, shown on hover
     +'          <path class="rock" fill="url(#hatch-'+S.id+')" d="'+smooth(r.ctrl)+'"/>\n'
     +'          <path class="leader" d="M'+f(l.A[0])+','+f(l.A[1])+' L'+f(l.E[0])+','+f(l.E[1])+'"/>\n'
     +'          <circle class="dot" cx="'+f(l.A[0])+'" cy="'+f(l.A[1])+'" r="5"/>\n'
     +'          <g transform="translate('+f(l.P[0])+' '+f(l.P[1])+') rotate('+l.ang+')">\n'
     +'            <text class="name" text-anchor="middle" y="'+f(r.fs*0.35)+'" font-size="'+r.fs+'">'+name+'</text>'
     +(sub ? '\n            <text class="sub" y="'+f(r.fs*0.35+S.sub+8)+'" text-anchor="middle">'+sub+'</text>' : "")
     +'\n          </g>\n        </'+tag+'>';
  }).join("\n");
  return '      <svg class="'+S.cls+'" viewBox="'+S.vb.join(" ")+'" preserveAspectRatio="'+(S.par||"xMidYMid")+' meet" role="group">\n'+defs(S)+deco+"\n"+g+"\n      </svg>";
}
// From here on each rock keeps its corners in ctrl (drawn as a smooth curve) and pts becomes the sampled curve.
[D, M].forEach(S => S.rocks.forEach(r => { r.ctrl = r.pts; r.pts = sampled(r.ctrl); }));
const all = Object.values(L);
for (const [file, labels] of Object.entries(L)) {
  // size the label boxes for the longest text across PT/EN so both languages fit
  const merged = labels.map((l,i)=>{ const cand = all.map(a=>a[i]); const name = cand.reduce((a,b)=>b[0].length>a[0].length?b:a)[0]; const sub = cand.reduce((a,b)=>b[2].length>a[2].length?b:a)[2]; return [name, l[1], sub]; });
  D.deco = []; M.deco = [];
  const pd = place(D, merged), pm = place(M, merged);
  D.deco = makeDeco(D, pd, 9, 11);
  { let s = 23; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    D.outside.forEach(([x, y, R]) => D.deco.push(pebble([x, y], R, 0.75 + rnd() * 0.6, rnd() * Math.PI, rnd))); } M.deco = makeDeco(M, pm, 5, 5);
  let s = fs.readFileSync(file, "utf8");
  const a = s.indexOf('<nav class="boulders"'), b = s.indexOf("</nav>", a) + 6;
  s = s.slice(0,a) + '<nav class="boulders" aria-label="'+NAV_LABEL[file]+'">\n'+svg(D,labels,pd)+"\n"+svg(M,labels,pm)+"\n      </nav>" + s.slice(b);
  fs.writeFileSync(file, s);
}
console.log("placed");

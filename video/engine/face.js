// Parametric cartoon face drawn onto a canvas every frame.
// Every expression is a set of numbers, so expressions blend smoothly over time.

export const PRESETS = {
  neutral:   { lidTop: 0.12, lidTilt: 0, lidBot: 0, browY: 0, browTilt: 0, mouthCurve: 0, mouthOpen: 0, mouthW: 1, teeth: 0, wobble: 0, eyeOpen: 1, pupil: 1 },
  calm:      { lidTop: 0.2, browY: -0.1, mouthCurve: 0.15 },
  sad:       { lidTop: 0.38, lidTilt: 0.75, browY: 0.25, browTilt: 1, mouthCurve: -0.65, mouthW: 0.85 },
  cry:       { lidTop: 0.45, lidTilt: 0.8, lidBot: 0.15, browY: 0.35, browTilt: 1, mouthCurve: -0.8, wobble: 0.9, mouthOpen: 0.12, mouthW: 0.9, tear: 1 },
  shock:     { eyeOpen: 1.22, lidTop: 0, browY: 1, browTilt: 0.2, mouthCurve: -0.1, mouthOpen: 0.7, mouthW: 0.55, pupil: 0.72 },
  scared:    { eyeOpen: 1.15, lidTop: 0, browY: 0.75, browTilt: 0.9, mouthCurve: -0.55, mouthOpen: 0.22, mouthW: 0.95, wobble: 0.55, pupil: 0.72 },
  plead:     { eyeOpen: 1.1, lidTop: 0.05, lidTilt: 0.4, browY: 0.8, browTilt: 1, mouthCurve: -0.6, mouthOpen: 0.3, wobble: 0.6, tear: 1, pupil: 0.85 },
  worried:   { lidTop: 0.2, lidTilt: 0.35, browY: 0.5, browTilt: 0.85, mouthCurve: -0.4, mouthW: 0.85 },
  numb:      { lidTop: 0.5, lidTilt: 0.15, browY: -0.1, browTilt: 0.2, mouthCurve: -0.15, mouthW: 0.8 },
  angry:     { lidTop: 0.35, lidTilt: -0.8, browY: -0.55, browTilt: -1, mouthCurve: -0.55, mouthW: 1.05 },
  stern:     { lidTop: 0.32, lidTilt: -0.35, browY: -0.25, browTilt: -0.5, mouthCurve: -0.15 },
  smug:      { lidTop: 0.45, lidTilt: -0.4, browY: -0.1, browTilt: -0.7, mouthCurve: 1, mouthOpen: 0.42, mouthW: 1.35, teeth: 1 },
  happy:     { lidTop: 0.05, lidBot: 0.28, browY: 0.35, browTilt: 0.15, mouthCurve: 1, mouthOpen: 0.45, mouthW: 1.2, teeth: 1 },
  smile:     { lidTop: 0.1, lidBot: 0.12, browY: 0.15, mouthCurve: 0.8, mouthW: 1.05 },
  sleep:     { lidTop: 1, browY: -0.1, mouthCurve: -0.05, mouthW: 0.7, noBlink: 1 },
};
const KEYS = Object.keys(PRESETS.neutral).concat(['tear']);

export function resolve(expr) {
  if (!expr) return { ...PRESETS.neutral };
  if (typeof expr === 'string') expr = { preset: expr };
  const base = { ...PRESETS.neutral, tear: 0, ...(PRESETS[expr.preset] || {}) };
  return { ...base, ...expr };
}
export function mix(a, b, k) {
  const o = { ...b };
  for (const key of KEYS) if (typeof a[key] === 'number' && typeof b[key] === 'number') o[key] = a[key] + (b[key] - a[key]) * k;
  if (a.look && b.look) o.look = [a.look[0] + (b.look[0] - a.look[0]) * k, a.look[1] + (b.look[1] - a.look[1]) * k];
  return o;
}

const INK = '#1d130d';
// p: resolved params + runtime: look [x,y], blink 0..1, talk 0..1, t
export function drawFace(g, p, skinHex) {
  const W = 1024, H = 512, cx = 512, ey = 236, sep = 112;
  g.clearRect(0, 0, W, H);
  g.lineCap = 'round'; g.lineJoin = 'round';
  // cheeks
  if (p.blush !== false) {
    for (const s of [-1, 1]) {
      const gr = g.createRadialGradient(cx + s * 172, ey + 92, 4, cx + s * 172, ey + 92, 56);
      gr.addColorStop(0, 'rgba(236,104,104,0.42)'); gr.addColorStop(1, 'rgba(236,104,104,0)');
      g.fillStyle = gr; g.beginPath(); g.ellipse(cx + s * 172, ey + 92, 62, 40, 0, 0, 7); g.fill();
    }
  }
  if (p.bruise) {
    const s = p.bruise === 'left' ? -1 : 1, x = cx + s * sep;
    const gr = g.createRadialGradient(x, ey + 6, 30, x, ey + 6, 92);
    gr.addColorStop(0, 'rgba(92,46,128,0.8)'); gr.addColorStop(1, 'rgba(92,46,128,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, ey + 6, 92, 0, 7); g.fill();
  }
  if (p.sick) { g.fillStyle = 'rgba(90,70,50,0.2)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * sep, ey + 64, 50, 15, 0, 0, 7); g.fill(); } }
  if (p.bandage) { g.fillStyle = '#f6f3ee'; g.fillRect(0, 40, W, 70); g.strokeStyle = 'rgba(0,0,0,.15)'; g.lineWidth = 3; g.strokeRect(-5, 40, W + 10, 70); g.fillStyle = 'rgba(190,40,40,.55)'; g.beginPath(); g.ellipse(cx + 150, 75, 26, 18, 0, 0, 7); g.fill(); }

  const look = p.look || [0, 0];
  const lidTop = Math.min(1, (p.lidTop || 0) + (1 - (p.lidTop || 0)) * (p.noBlink ? 0 : (p.blink || 0)));
  for (const s of [-1, 1]) {
    const x = cx + s * sep;
    const rx = 42 * (0.85 + 0.15 * p.eyeOpen), ry = 52 * p.eyeOpen;
    // eye white
    g.save();
    g.beginPath(); g.ellipse(x, ey, rx, ry, 0, 0, 7);
    const wg = g.createLinearGradient(0, ey - ry, 0, ey + ry);
    wg.addColorStop(0, '#dcd6d0'); wg.addColorStop(0.35, '#fbfaf8'); wg.addColorStop(1, '#f2efec');
    g.fillStyle = wg; g.fill(); g.clip();
    // iris + pupil
    const px = x + look[0] * 16, py = ey + 4 + look[1] * 15, pr = 25 * p.pupil;
    g.fillStyle = '#3a2314'; g.beginPath(); g.ellipse(px, py, pr, pr * 1.12, 0, 0, 7); g.fill();
    g.fillStyle = '#0d0806'; g.beginPath(); g.ellipse(px, py, pr * 0.62, pr * 0.7, 0, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(px + pr * 0.35, py - pr * 0.42, pr * 0.3, 0, 7); g.fill();
    g.beginPath(); g.arc(px - pr * 0.35, py + pr * 0.38, pr * 0.13, 0, 7); g.fill();
    // upper lid (skin) – tilt: +sad (outer edge lower), -angry (inner edge lower)
    const top = ey - ry, lidY = top + lidTop * 2 * ry;
    const tilt = (p.lidTilt || 0) * ry * 0.55;
    const yIn = lidY - tilt * 0.5, yOut = lidY + tilt * 0.5; // inner = toward nose (x - s*rx)
    const xIn = x - s * rx * 1.3, xOut = x + s * rx * 1.3;
    if (lidTop > 0.01) {
      g.fillStyle = skinHex;
      g.beginPath(); g.moveTo(xIn, top - 40); g.lineTo(xOut, top - 40); g.lineTo(xOut, yOut); g.quadraticCurveTo(x, (yIn + yOut) / 2 + 6, xIn, yIn); g.closePath(); g.fill();
      g.strokeStyle = INK; g.lineWidth = 8;
      g.beginPath(); g.moveTo(xOut, yOut); g.quadraticCurveTo(x, (yIn + yOut) / 2 + 6, xIn, yIn); g.stroke();
      // soft lid shadow
      g.fillStyle = 'rgba(60,30,20,0.12)';
      g.beginPath(); g.moveTo(xOut, yOut); g.quadraticCurveTo(x, (yIn + yOut) / 2 + 6, xIn, yIn); g.lineTo(xIn, yIn + 12); g.quadraticCurveTo(x, (yIn + yOut) / 2 + 18, xOut, yOut + 12); g.fill();
    }
    // lower lid (happy squint / crying)
    if (p.lidBot > 0.01) {
      const ly = ey + ry - p.lidBot * 2 * ry;
      g.fillStyle = skinHex;
      g.beginPath(); g.moveTo(x - rx * 1.3, ey + ry + 30); g.lineTo(x + rx * 1.3, ey + ry + 30); g.lineTo(x + rx * 1.3, ey + ry * 0.6); g.quadraticCurveTo(x, ly - 14, x - rx * 1.3, ey + ry * 0.6); g.fill();
      g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(x + rx * 0.9, ey + ry * 0.45); g.quadraticCurveTo(x, ly - 14, x - rx * 0.9, ey + ry * 0.45); g.stroke();
    }
    g.restore();
    g.strokeStyle = INK; g.lineWidth = 9;
    if (lidTop > 0.97) { // closed eye: curved lash line
      g.beginPath(); g.moveTo(x - rx, ey + 4); g.quadraticCurveTo(x, ey + 26, x + rx, ey + 4); g.stroke();
    } else { g.beginPath(); g.ellipse(x, ey, rx, ry, 0, 0, 7); g.stroke(); }
    // brow: browTilt + = inner end raised (sad/worried), - = inner end lowered (angry)
    const by = ey - ry - 34 - (p.browY || 0) * 24;
    const bt = (p.browTilt || 0) * 20;
    g.lineWidth = 15; g.strokeStyle = p.browColor || INK;
    g.beginPath(); g.moveTo(x - s * 46, by - bt); g.quadraticCurveTo(x, by - 14 - bt * 0.3, x + s * 46, by + bt * 0.6); g.stroke();
  }
  // tears: streak + drop that slides down
  if (p.tear > 0.01) {
    for (const s of p.tearBoth ? [-1, 1] : [1]) {
      const x = cx + s * (sep + 14), y0 = ey + 46;
      const len = 30 + 110 * p.tear;
      g.strokeStyle = 'rgba(120,200,245,0.75)'; g.lineWidth = 12;
      g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + s * 6, y0 + len * 0.5, x + s * 2, y0 + len); g.stroke();
      const dy = y0 + len * (0.55 + 0.45 * (((p.t || 0) * 0.7 + (s > 0 ? 0 : 0.5)) % 1));
      g.fillStyle = '#5fbcf2'; g.strokeStyle = '#1f5f8f'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(x + s * 3, dy - 22); g.quadraticCurveTo(x + s * 3 + 17, dy + 4, x + s * 3, dy + 12); g.quadraticCurveTo(x + s * 3 - 17, dy + 4, x + s * 3, dy - 22); g.fill(); g.stroke();
      g.fillStyle = '#e8f7ff'; g.beginPath(); g.arc(x + s * 3 - 4, dy, 4, 0, 7); g.fill();
    }
  }
  // nose
  g.strokeStyle = INK; g.lineWidth = 8;
  g.beginPath(); g.arc(cx - 4, ey + 94, 13, -0.45 * Math.PI, 0.6 * Math.PI); g.stroke();
  if (p.stache) { g.fillStyle = p.stache; g.beginPath(); g.ellipse(cx - 34, ey + 130, 40, 15, 0.15, 0, 7); g.ellipse(cx + 34, ey + 130, 40, 15, -0.15, 0, 7); g.fill(); }
  drawMouth(g, p, cx, ey + 172);
}

function drawMouth(g, p, cx, my) {
  const open = Math.min(1, Math.max(p.mouthOpen || 0, (p.talk || 0)));
  const w = 44 * (p.mouthW || 1) * (1 - open * 0.18);
  const curve = p.mouthCurve || 0;
  const cornerY = my - curve * 20;
  const wob = (p.wobble || 0) * 7;
  const tt = (p.t || 0);
  const upC = my + curve * 12 - open * 6;
  const loC = my + curve * 16 + open * 58;
  g.strokeStyle = INK; g.lineWidth = 9;
  if (open < 0.06) {
    g.beginPath(); g.moveTo(cx - w, cornerY);
    if (wob) { const n = 6; for (let i = 1; i <= n; i++) { const k = i / n; const x = cx - w + 2 * w * k; const y = cornerY + (upC - cornerY) * 4 * k * (1 - k) * 1.0 + Math.sin(k * 9 + tt * 9) * wob * Math.sin(Math.PI * k); g.lineTo(x, y); } }
    else g.quadraticCurveTo(cx, upC * 2 - cornerY - (upC - cornerY) * 0, cx + w, cornerY);
    g.stroke();
    return;
  }
  const path = () => {
    g.beginPath(); g.moveTo(cx - w, cornerY);
    const n = 10;
    for (let i = 1; i <= n; i++) { const k = i / n; const x = cx - w + 2 * w * k; const y = cornerY + (upC - cornerY) * 4 * k * (1 - k) + Math.sin(k * 9 + tt * 9) * wob * Math.sin(Math.PI * k); g.lineTo(x, y); }
    g.quadraticCurveTo(cx, loC * 2 - cornerY - (loC - cornerY) * 0.5 + 0, cx - w, cornerY);
    g.closePath();
  };
  path(); g.fillStyle = '#5e1717'; g.fill();
  g.save(); path(); g.clip();
  g.fillStyle = '#d9636b'; g.beginPath(); g.ellipse(cx, loC + 18, w * 0.7, 30, 0, 0, 7); g.fill();
  if (p.teeth) { g.fillStyle = '#fbfaf6'; g.fillRect(cx - w, Math.min(upC, cornerY) - 30, 2 * w, (upC - Math.min(upC, cornerY)) + 44); }
  g.restore();
  path(); g.stroke();
}

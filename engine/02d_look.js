/* =============================================================================
   Looks: the stage and the finish, chosen per scene (a theme is colour; a look is form and light). A film may mix
   looks, so its parts feel different; the film driver blends the backdrop and the finish across each scene's entry, so
   seams stay at 0 px.
     glass          the house look: graphite glass over a dark floor, a soft top light, no post-processing
     studio         glass in a lit room: light shafts, floor haze, gentle bloom, vignette (the library modules' default)
     aurora         deep space with slow brand-coloured nebulae, bloom and fine grain: for organic forms, swarms, orbs
     terrain        a night horizon: a low glow band on the horizon, haze, a little bloom: for ridges, landscapes, maps
     constellation  a star field with a faint nebula, strong bloom: for networks, nodes, points of light
     editorial      a flat, quiet ground, no glow, fine grain: for big type, numbers and full-frame statements
   A scene picks its look with `look: 'aurora'` on the scene object (libScene sets it from opts.look or the module's
   default). Engine code can read LOOK (the look being drawn) to adapt (e.g. skip a floor grid outside 'glass').
   ========================================================================== */
const LOOKS = {
  glass: { name: 'Glass', bloom: 0, grain: 0, vig: 0 },
  // the glass stage with light: soft shafts from above, a faint floor haze, a gentle bloom on lit edges, a vignette
  // (the library's default: panels and solids keep their design but sit in a lit room instead of on a flat ground)
  studio: { name: 'Studio', bloom: 0.22, grain: 0.03, vig: 0.42,
    backdrop(a) {
      backdropGlass(a);
      lightCone(330, -120, 1.2, 0.2, 1250, COL.soft, a * 0.15); lightCone(1180, -140, 1.95, 0.16, 1150, COL.soft, a * 0.1);
      lightPool(800, 520, 620, COL.brandDeep, a * 0.22, 0.55);             // a soft key light on the floor under the subject
      const g = c.createLinearGradient(0, 600, 0, SH); g.addColorStop(0, rgba(COL.soft, 0)); g.addColorStop(1, rgba(COL.soft, 0.05));
      c.globalAlpha = a; c.fillStyle = g; c.fillRect(-10, 600, SW + 20, SH - 590);
    } },
  aurora: { name: 'Aurora', bloom: 0.45, grain: 0.05, vig: 0.45,
    backdrop(a) {
      _flatFloor(a, NEU('#0B0F0C'), NEU('#121813'));
      _nebula(a, [[330, 180, 620, COL.brand, 0.16], [1260, 260, 560, COL.sec, 0.11], [900, 760, 700, COL.brandDeep, 0.12]]);
    } },
  terrain: { name: 'Terrain', bloom: 0.3, grain: 0.04, vig: 0.5,
    backdrop(a) {
      _flatFloor(a, NEU('#0A0D0B'), NEU('#141A15'));
      const g = c.createLinearGradient(0, 300, 0, 560); g.addColorStop(0, rgba(COL.brand, 0)); g.addColorStop(0.55, rgba(COL.brand, 0.13)); g.addColorStop(1, rgba(COL.brand, 0));
      c.globalAlpha = a; c.fillStyle = g; c.fillRect(-10, 300, SW + 20, 260);
    } },
  constellation: { name: 'Constellation', bloom: 0.5, grain: 0.04, vig: 0.55,
    backdrop(a) {
      _flatFloor(a, NEU('#080B09'), NEU('#0E120F'));
      _nebula(a, [[1050, 330, 700, COL.sec, 0.08], [420, 620, 520, COL.brand, 0.07]]);
      c.save(); c.globalAlpha = a; for (let i = 0; i < 420; i++) { const x = hs(i, 41) * SW, y = hs(i, 43) * SH, b = hs(i, 47), r = b > 0.97 ? 1.6 : b > 0.85 ? 1.0 : 0.6;
        c.globalAlpha = a * (0.25 + 0.6 * hs(i, 53)); c.fillStyle = b > 0.93 ? COL.brandHi : COL.fg; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } c.restore();
    } },
  editorial: { name: 'Editorial', bloom: 0, grain: 0.035, vig: 0.25,
    backdrop(a) { _flatFloor(a, NEU('#101511'), NEU('#141914')); } },
};
let LOOK = LOOKS.glass;
const lookOf = s => (s && s.look && LOOKS[s.look]) || LOOKS.glass;
// draw fn with another look current (a previous scene drawn as prev keeps its own look)
function withLook(lk, fn) { const L0 = LOOK; LOOK = typeof lk === 'string' ? (LOOKS[lk] || LOOKS.glass) : (lk || LOOKS.glass); try { fn(); } finally { LOOK = L0; } }
// the floor is opaque: drawn over a previous frame (a dissolve), it also fades the words held back under it (03_film.js)
function _flatFloor(a, c0, c1) {
  c.globalAlpha = a; const g = c.createLinearGradient(0, 0, 0, SH); g.addColorStop(0, c1); g.addColorStop(1, c0); g.opaque = true; c.fillStyle = g; c.fillRect(-10, -10, SW + 20, SH + 20);
}
function _nebula(a, blobs) {
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const [x, y, r, col, k] of blobs) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, k)); g.addColorStop(0.6, rgba(col, k * 0.3)); g.addColorStop(1, rgba(col, 0)); c.globalAlpha = a; c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
  c.restore();
}

// ---------- the finish: post-processing over the whole frame (browser only; skipped in Node) ----------
// bloom: a quarter-size copy, thresholded by contrast and blurred, added back (bright things glow, darks stay dark);
// grain: one static noise tile (static, so holds stay still); vig: the corners darken. All deterministic.
let _BLM = null, _GRN = null;
function finishFrame(f) {
  if (!f || typeof document === 'undefined' || !document.createElement || !c || !c.canvas) return;
  const src = c.canvas, W = src.width, H = src.height;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = 'none'; c.shadowBlur = 0;
  if (f.bloom > 0.003) {
    const w = Math.max(64, Math.round(W / 4)), h = Math.max(36, Math.round(H / 4));
    if (!_BLM || _BLM.width !== w || _BLM.height !== h) { _BLM = document.createElement('canvas'); _BLM.width = w; _BLM.height = h; }
    const b = _BLM.getContext('2d'); b.setTransform(1, 0, 0, 1, 0, 0); b.globalAlpha = 1; b.globalCompositeOperation = 'copy';
    b.filter = 'brightness(1.05) contrast(2.2) blur(' + Math.max(2, Math.round(w / 90)) + 'px)'; b.drawImage(src, 0, 0, w, h); b.filter = 'none';
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = f.bloom; c.imageSmoothingEnabled = true; c.drawImage(_BLM, 0, 0, W, H);
  }
  if (f.vig > 0.003) {
    const g = c.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.62); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)');
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = f.vig; c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
  if (f.grain > 0.003) {
    if (!_GRN) { _GRN = document.createElement('canvas'); _GRN.width = _GRN.height = 256; const g = _GRN.getContext('2d'), im = g.createImageData(256, 256);
      for (let i = 0; i < 256 * 256; i++) { const v = Math.round(hs(i % 256, Math.floor(i / 256) + 0.5) * 255); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); }
    c.globalCompositeOperation = 'overlay'; c.globalAlpha = f.grain; c.fillStyle = c.createPattern(_GRN, 'repeat'); c.fillRect(0, 0, W, H);
  }
  c.restore();
}
// the finish between two looks (a scene entering over another): each parameter mixed by m (0 = A, 1 = B)
const mixFinish = (A, B, m) => ({ bloom: lp(A.bloom || 0, B.bloom || 0, m), grain: lp(A.grain || 0, B.grain || 0, m), vig: lp(A.vig || 0, B.vig || 0, m) });

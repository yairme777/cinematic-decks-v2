/* ===== 07_cards: the console screenshots as window cards on the map, a shared kit (the screenshot-card recipe) =====
   Three fictional console screens (shots/*.png, embedded by name through meta.json "images") in graphite window cards that
   live on the estate map (05_map.js). Face-on and axis-aligned (every card hold, and the incident card's vertical rise) the
   image is one exact drawImage, snapped to device pixels. In a tilted flight Canvas 2D has no perspective drawImage, so the
   image is drawn in perspective as horizontal strips, each under the affine transform of its own projected quad, composed
   at full alpha on an offscreen canvas (the strips' overlaps never show) and copied at the card's alpha. An unlit card
   carries its image at 55 % (CARRY) through its flights, under the finish; lit, it is full and the finish is off.
   The image is read from window.__LG[NAME] inside draw (never at a top level: the build evaluates the film in Node) and a
   missing image draws nothing, not even the card's window. Everything the card animates is in 0..1 image coordinates:
   the push (the drawImage source rectangle moving from the whole screen into a region, so the card stays whole), the
   ring and arrow, and the overlays drawn over the image (the host chart revealed live by a cursor, the identity table's
   rows flipping to Revoked one by one). At the end of each overlay nothing is left over the image, so a hold shows the
   screenshot's own pixels. Screenshot text stays crisp only with no finish over it (no bloom, grain or vignette): see
   CARDS.LOOK and CARDS.mix at the end. The API is listed at the end of this file. */
const CARDS = (() => {
  // the constellation look's stage with no finish: while a card is lit, its scene blends to this look so the screenshot text
  // gets no bloom, grain or vignette (registered once, at build time; DOM-free)
  LOOKS.starfield = Object.assign({}, LOOKS.constellation, { name: 'Starfield (constellation, no finish)', bloom: 0, grain: 0, vig: 0 });
  const LOOK = 'starfield';

  /* ---------- the cards ---------- */
  const W = 4.3, H = W / 1.6, IN = 0.06, RAD = 0.03 * W;            // the window card (world units, 16:10), the image inset, corner radius
  const PXW = 800, LSC = W / PXW;                                    // its width on screen at its hold; label px -> world units (1:1 at the hold)
  const PANEL = '#161B17', GRID = '#262E28';                         // the screenshots' own panel and grid colours (sampled from the PNGs; image pixels, not theme roles)
  // per screen: the image name, the caption, and the choreography in 0..1 image coordinates [x, y, w, h], measured from the HTML by
  // shots/src/render.cjs (every push rectangle is 16:10 in pixels, w = h in these coordinates, so nothing stretches)
  const SPEC = {
    incident: { img: 'incident', caption: 'Incident view · 02:33', push: [0.15625, 0.5696, 0.4225, 0.4225],          // the assistant summary
      ring: [0.1806, 0.8806, 0.2158, 0.036] },                                                                       // 'Nothing runs until an analyst approves it'
    host: { img: 'host', caption: 'Host view · 02:38', push: [0.570625, 0.1696, 0.42, 0.42],                           // the outbound-connections chart
      reveal: [0.8744, 0.2506, 0.0912, 0.28], cutX: 0.8944, grid: { x0: 0.6144, x1: 0.9644, ys: [0.5286, 0.4611, 0.3936, 0.3261, 0.2586] } },
    identity: { img: 'identity', caption: 'Identity view · 02:47', push: [0.1563, 0.17, 0.4912, 0.4912],             // the suggestion and the sessions table
      rows: [[0.5244, 0.4106, 0.105, 0.0347], [0.5244, 0.4453, 0.105, 0.0347], [0.5244, 0.48, 0.105, 0.0347], [0.5244, 0.5147, 0.105, 0.0347], [0.5244, 0.5494, 0.105, 0.0347], [0.5244, 0.5841, 0.105, 0.0342]],
      approved: [0.444, 0.2796, 0.1829, 0.038], applied: [0.1806, 0.2892, 0.1295, 0.0189], sumrow: [0.1781, 0.6183, 0.4512, 0.0309] },
  };
  const NAMES = Object.keys(SPEC);
  // where each card lives on the map (world units, the floor is y = 0): the incident card rises out of the security-operations card
  // to RISE units above the floor; the host card lies beside the beacon thread's cut, above HQ; the identity card right of the cloud tenant,
  // far enough that the booking portal stays out of its hold's frame (at 11.0 the portal's corner showed at the left edge)
  const RISE = 4.0;
  const AT = { incident: { x: MAP.N.sec.x, z: MAP.N.sec.z }, host: { x: 1.2, z: 6.85 }, identity: { x: 11.4, z: -0.2 } };
  // the card's world rectangle: centre, size and height; rise (0..1, incident only) lifts it out of the security-operations card
  function geom(name, rise = 1) {
    const A = AT[name];
    if (name !== 'incident') return { x: A.x, z: A.z, w: W, h: H, y: 0 };
    const S = MAP.N.sec, g = eo3(cl(rise)), e = eio3(cl(rise));
    return { x: A.x, z: A.z, w: lp(S.w, W, g), h: lp(S.h, H, g), y: -RISE * e };
  }
  const img = k => { const im = typeof window !== 'undefined' && window.__LG && window.__LG[k]; return im && im.complete && im.naturalWidth ? im : null; };

  /* ---------- the camera ---------- */
  // the face-on key that frames a card about 800 px wide, centred near (800, 530), so its caption clears the headline
  function key(name, rise = 1, px = PXW, cy = 530) { const g = geom(name, rise), zm = px / g.w; return MAP.key(g.x, g.z + (cy - 450) / zm, MAP.F / zm, g.y); }
  // the incident card's crane: from a face-on key A, the camera rises with the card as it lifts out of security operations; it stays
  // face-on and axis-aligned all the way, so the image can show throughout
  const riseKey = (A, e) => MAP.fly(A, key('incident', 1), e, { T: 0, Y: 0 });

  /* ---------- drawing ---------- */
  // is a projected quad an axis-aligned rectangle (to within a fraction of a pixel)? Then one exact drawImage draws it (the holds)
  const faceOn = Q => Math.abs(Q[0][1] - Q[1][1]) < 0.6 && Math.abs(Q[3][1] - Q[2][1]) < 0.6 && Math.abs(Q[0][0] - Q[3][0]) < 0.6 && Math.abs(Q[1][0] - Q[2][0]) < 0.6 && Q[1][0] > Q[0][0] && Q[3][1] > Q[0][1];
  // the rounded image rectangle as a path, in screen px
  const rr = (x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  // snap a rectangle to device pixels when the transform is a plain scale (crisper resampling); otherwise leave it
  function snap(x, y, w, h) {
    const m = c.getTransform(); if (Math.abs(m.b) > 1e-9 || Math.abs(m.c) > 1e-9 || !m.a || !m.d) return [x, y, w, h];
    const X0 = Math.round(m.a * x + m.e), Y0 = Math.round(m.d * y + m.f), X1 = Math.round(m.a * (x + w) + m.e), Y1 = Math.round(m.d * (y + h) + m.f);
    return [(X0 - m.e) / m.a, (Y0 - m.f) / m.d, (X1 - X0) / m.a, (Y1 - Y0) / m.d];
  }
  // an unlit card's image: carried through its flights at 55 % (under the finish), brought to full as the camera lands and the
  // card lights (the scene's CARDS.mix then turns the finish off). Every hold is lit, so its pixels are the screenshot's own
  const CARRY = 0.55;
  // the image's source rectangle (the push: from the whole screen into a region, eased; the card stays whole), 0..1 coordinates
  const srcRect = (S, st) => { const pe = eio3(cl(st.push || 0)), pu = S.push; return [lp(0, pu[0], pe), lp(0, pu[1], pe), lp(1, pu[2], pe), lp(1, pu[3], pe)]; };
  // the overlays (the host chart's reveal, the identity rows, the ring, the arrow), drawn through M (image coordinates -> px)
  function overlays(name, S, st, M) {
    if (name === 'host') hostOverlay(S, st, M);
    if (name === 'identity') identityOverlay(S, st, M);
    if (S.ring) ringOn(S.ring, st.ring || 0, M);
    if (S.arrow && st.arrow) arrowTo(S.arrow, S.ring, st.arrow, M);
  }
  // the card's window in image space (the source rectangle and the overlays) on a texture canvas, for the perspective path;
  // cached per card by its state (constant through a flight). DOM only at draw time
  const TEX = {};
  function texture(name, S, st, im, aspect) {
    const [su, sv, sw, sh] = srcRect(S, st), TW = 1024, TH = Math.round(TW / aspect);
    const key = [THEME_ID, im.naturalWidth, su, sv, sw, sh, st.reveal === undefined ? 0 : st.reveal, st.rows === undefined ? 0 : st.rows, st.ring || 0, st.arrow || 0].map(v => (typeof v === 'number' ? v.toFixed(4) : v)).join();
    let t = TEX[name]; if (t && t.key === key) return t.cv;
    if (!t) t = TEX[name] = { key: '', cv: document.createElement('canvas') };
    const cv = t.cv; if (cv.width !== TW || cv.height !== TH) { cv.width = TW; cv.height = TH; }
    const x = cv.getContext('2d'), IW = im.naturalWidth, IH = im.naturalHeight;
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; x.shadowBlur = 0; x.clearRect(0, 0, TW, TH);
    x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(im, su * IW, sv * IH, sw * IW, sh * IH, 0, 0, TW, TH);
    const kc = c, kg = GA; c = x; GA = 1;
    try { overlays(name, S, st, { X: u => (u - su) / sw * TW, Y: v => (v - sv) / sh * TH, k: TW / (sw * IW), IW, IH, a: 1, im }); } finally { c = kc; GA = kg; }
    t.key = key; return cv;
  }
  // the image in perspective: N horizontal strips; strip i maps its rows of the texture onto the parallelogram of three projected
  // corners (top-left, top-right, bottom-left: the fourth is off by a fraction of a pixel at 16 strips), overlapping the next
  // strip by 2 px. They are composed at full alpha on an offscreen canvas the size of the window on screen (device pixels),
  // clipped to the rounded window, then copied at alpha a, so no overlap ever shows as a line
  let PCV = null;
  function perspective(cm, g, iw_, ih_, WP, tex, a) {
    if (a <= 0.003 || typeof document === 'undefined') return;
    const N_ = 16, pt = (u, v) => cm.P([g.x - iw_ / 2 + u * iw_, g.y, g.z + ih_ / 2 - v * ih_]), Lp = [], Rp = [];
    for (let i = 0; i <= N_; i++) { const p = pt(0, i / N_), q = pt(1, i / N_); if (!ok3(p) || !ok3(q)) return; Lp.push(p); Rp.push(q); }
    const m = c.getTransform(), cv = c.canvas; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of WP) { const X = m.a * p[0] + m.c * p[1] + m.e, Y = m.b * p[0] + m.d * p[1] + m.f; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; }
    x0 = Math.max(0, Math.floor(x0) - 2); y0 = Math.max(0, Math.floor(y0) - 2); x1 = Math.min(cv.width, Math.ceil(x1) + 2); y1 = Math.min(cv.height, Math.ceil(y1) + 2);
    const cw = x1 - x0, ch = y1 - y0; if (cw < 2 || ch < 2) return;
    if (!PCV) PCV = document.createElement('canvas');
    if (PCV.width < cw || PCV.height < ch) { PCV.width = Math.max(PCV.width, cw); PCV.height = Math.max(PCV.height, ch); }
    const o = PCV.getContext('2d'), TW = tex.width, TH = tex.height, sh = TH / N_;
    o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1; o.globalCompositeOperation = 'source-over'; o.filter = 'none'; o.shadowBlur = 0; o.clearRect(0, 0, cw, ch);
    o.save(); o.setTransform(m.a, m.b, m.c, m.d, m.e - x0, m.f - y0);
    o.beginPath(); o.moveTo(WP[0][0], WP[0][1]); for (let i = 1; i < WP.length; i++) o.lineTo(WP[i][0], WP[i][1]); o.closePath(); o.clip();
    o.imageSmoothingEnabled = true; o.imageSmoothingQuality = 'high';
    for (let i = 0; i < N_; i++) {
      const A_ = Lp[i], B_ = Rp[i], C_ = Lp[i + 1], hpx = Math.hypot(C_[0] - A_[0], C_[1] - A_[1]), ext = i < N_ - 1 ? Math.min(0.5, 2 / Math.max(1, hpx)) : 0;
      const sy0 = i * sh, sH = Math.min(TH - sy0, sh * (1 + ext));
      o.save(); o.transform(B_[0] - A_[0], B_[1] - A_[1], C_[0] - A_[0], C_[1] - A_[1], A_[0], A_[1]); o.drawImage(tex, 0, sy0, TW, sH, 0, 0, 1, sH / sh); o.restore();
    }
    o.restore();
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = cl(a) * GA; c.globalCompositeOperation = 'source-over'; c.drawImage(PCV, 0, 0, cw, ch, x0, y0, cw, ch); c.restore();
  }
  // CARDS.draw(cm, name, st): one window card through the map camera cm. st (all optional): a (alpha), rise (incident: 0..1),
  // lit (0..1: the image from CARRY to full), push (0..1), ring (0..1), arrow (0..1), reveal (host: 0..1, the cursor's sweep;
  // 0 = the chart after 02:36 still covered; >= 1 = the image as it is), rows (identity: 0..6.5, the rows flipped to Revoked,
  // then the summary), caption (0..1, default 1). A card whose box (with its caption) lies wholly outside the frame is skipped
  function draw(cm, name, st = {}) {
    const S = SPEC[name], im = img(S.img), a = st.a === undefined ? 1 : st.a; if (!im || a <= 0.003) return;
    const rise = st.rise === undefined ? 1 : st.rise, g = geom(name, rise), y = g.y;
    const bx = box(cm, name, rise); if (!bx || bx[2] < 0 || bx[0] > SW || bx[3] < 0 || bx[1] > SH) return;
    const P = MAP.project(cm, MAP.rrect3(g.x, g.z, g.w, g.h, RAD * g.w / W, y)); if (!P) return;
    const fa = a * cl((CHROME.railX0 + 30 - Math.max(...P.map(p => p[0]))) / 40);
    if (fa <= 0.003) return;
    // the card: graphite glass in the film's materials (no paper, no tape), a brand-line rim
    poly(P); ga(fa * 0.94); c.fillStyle = COL.panel; c.fill(); ga(fa * 0.6); c.strokeStyle = COL.brandLine; c.lineWidth = 1.4; c.lineJoin = 'round'; poly(P); c.stroke(); c.lineJoin = 'miter';
    // the window: the image's rectangle, inset; dark under the image
    const iw_ = g.w - 2 * IN * g.w / W, ih_ = g.h - 2 * IN * g.w / W, Q = MAP.project(cm, [[g.x - iw_ / 2, y, g.z + ih_ / 2], [g.x + iw_ / 2, y, g.z + ih_ / 2], [g.x + iw_ / 2, y, g.z - ih_ / 2], [g.x - iw_ / 2, y, g.z - ih_ / 2]]);
    if (!Q) return;
    const WP = MAP.project(cm, MAP.rrect3(g.x, g.z, iw_, ih_, RAD * 0.7 * g.w / W, y));
    if (WP) { poly(WP); ga(fa); c.fillStyle = NEU('#0B0F0C'); c.fill(); }
    const lit = cl(st.lit || 0), ia = fa * lp(CARRY, 1, lit), fo = faceOn(Q);
    if (fo) {                                                         // face-on: one exact drawImage (every hold takes this path)
      const [ix, iy, iw, ih] = snap(Q[0][0], Q[0][1], Q[1][0] - Q[0][0], Q[3][1] - Q[0][1]), rad = Math.max(2, RAD * 0.7 * (Q[1][0] - Q[0][0]) / iw_ * (iw_ / g.w));
      const [su, sv, sw, sh] = srcRect(S, st);
      const IW = im.naturalWidth, IH = im.naturalHeight, X = u => ix + (u - su) / sw * iw, Y = v => iy + (v - sv) / sh * ih, kpx = iw / (sw * IW);   // image px -> screen px
      c.save(); rr(ix, iy, iw, ih, rad); c.clip();
      ga(ia); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
      c.drawImage(im, su * IW, sv * IH, sw * IW, sh * IH, ix, iy, iw, ih);
      overlays(name, S, st, { X, Y, k: kpx, IW, IH, a: ia, im });
      c.restore();
    } else if (WP && ia > 0.003) perspective(cm, g, iw_, ih_, WP, texture(name, S, st, im, iw_ / ih_), ia);   // in flight: in perspective
    // the caption: a card of its own above the window's top-left corner (words on the card's plane, crisp: text is drawn after the finish)
    const ca = fa * (st.caption === undefined ? 1 : st.caption); if (ca > 0.003) caption(cm, g, S.caption, ca);
  }
  // the caption's words show only while its box is wholly inside the safe area and clear of the deck chrome (MAP.clearance: full
  // at 14 px in, gone at 4 px); otherwise, and when too small to read, a bar where the words would be
  function caption(cm, g, text, a) {
    const s = LSC * g.w / W, o = [g.x - g.w / 2, g.y, g.z + g.h / 2 + 58 * s];          // 58 label px above the card's top edge
    const w = (() => { font(24, 500, DISP, -0.2); const v = mw(text); c.letterSpacing = '0px'; return v; })() + 34;
    const Q = MAP.project(cm, [[o[0], o[1], o[2]], [o[0] + w * s, o[1], o[2]], [o[0] + w * s, o[1], o[2] - 46 * s], [o[0], o[1], o[2] - 46 * s]]); if (!Q) return;
    poly(Q); ga(a * 0.94); c.fillStyle = COL.panel; c.fill(); ga(a * 0.55); c.strokeStyle = COL.brandLine; c.lineWidth = 1.2; poly(Q); c.stroke();
    const qa = Q[0], qb = Q[1], k = Math.hypot(qb[0] - qa[0], qb[1] - qa[1]) / w;      // label px on screen
    const bb = [Math.min(...Q.map(p => p[0])), Math.min(...Q.map(p => p[1])), Math.max(...Q.map(p => p[0])), Math.max(...Q.map(p => p[1]))];
    const wa = cl((k * 24 - 12) / 4) * cl((MAP.clearance(bb) - 4) / 10);
    if (wa > 0.003) planeLabel(cm, o, [1, 0, 0], [0, 0, -1], s, 24, () => line(text, 17, 32, { size: 24, weight: 500, fam: DISP, ls: -0.2, color: COL.fg, alpha: wa }));
    if (wa < 0.997) { const b = MAP.project(cm, [[o[0] + 17 * s, o[1], o[2] - 18 * s], [o[0] + (w - 40) * s, o[1], o[2] - 18 * s], [o[0] + (w - 40) * s, o[1], o[2] - 27 * s], [o[0] + 17 * s, o[1], o[2] - 27 * s]]); if (b) { poly(b); ga(a * 0.5 * (1 - wa)); c.fillStyle = NEU('#3A433C'); c.fill(); } }
  }
  // the ring: a band at least 6 px thick closing in from 1.35x to 1x as it fades up, a soft glow under it (the platform's colour)
  function ringOn(R_, e, M) {
    if (e <= 0.003) return;
    const sc = 1 + 0.35 * (1 - eo3(e)), bw = Math.max(6, 7 * M.k), cx = M.X(R_[0] + R_[2] / 2), cy = M.Y(R_[1] + R_[3] / 2);
    const w = (M.X(R_[0] + R_[2]) - M.X(R_[0])) * sc + 2 * (bw + 4), h = (M.Y(R_[1] + R_[3]) - M.Y(R_[1])) * sc + 2 * (bw + 4), r = Math.min(h / 2, 22);
    ga(M.a * e * 0.25); c.strokeStyle = COL.teal; c.lineWidth = bw * 3; rr(cx - w / 2, cy - h / 2, w, h, r); c.stroke();
    ga(M.a * e); c.lineWidth = bw; rr(cx - w / 2, cy - h / 2, w, h, r); c.stroke();
  }
  // the arrow: shaft and head one filled polygon, from an origin to the ring's edge, drawn out over its progress
  function arrowTo(O, R_, e, M) {
    if (e <= 0.003 || !R_) return;
    const ax = M.X(O[0]), ay = M.Y(O[1]), cx = M.X(R_[0] + R_[2] / 2), cy = M.Y(R_[1] + R_[3] / 2), dx = cx - ax, dy = cy - ay, dl = Math.hypot(dx, dy) || 1, ux = dx / dl, uy = dy / dl;
    const hw = (M.X(R_[0] + R_[2]) - M.X(R_[0])) / 2 + 12, hh = (M.Y(R_[1] + R_[3]) - M.Y(R_[1])) / 2 + 12, tEdge = Math.min(hw / Math.max(Math.abs(ux), 1e-6), hh / Math.max(Math.abs(uy), 1e-6));
    const L_ = Math.max(0, dl - tEdge) * eo3(e), tx = ax + ux * L_, ty = ay + uy * L_, nx = -uy, ny = ux, sw = Math.max(3, 3.5 * M.k), hl = Math.max(14, 16 * M.k);
    if (L_ < hl) return;
    const bx = tx - ux * hl, by = ty - uy * hl;
    c.beginPath(); c.moveTo(ax + nx * sw / 2, ay + ny * sw / 2); c.lineTo(bx + nx * sw / 2, by + ny * sw / 2); c.lineTo(bx + nx * hl * 0.55, by + ny * hl * 0.55); c.lineTo(tx, ty);
    c.lineTo(bx - nx * hl * 0.55, by - ny * hl * 0.55); c.lineTo(bx - nx * sw / 2, by - ny * sw / 2); c.lineTo(ax - nx * sw / 2, ay - ny * sw / 2); c.closePath();
    ga(M.a); c.fillStyle = COL.teal; c.fill();
  }
  // the host chart, live: the part after 02:36 is covered (the panel's own colour, its grid redrawn) and a cursor sweeps right,
  // revealing the last call-outs, the isolation at 02:38 and the flat line after it. At 1 nothing is left over the image
  function hostOverlay(S, st, M) {
    const r = st.reveal === undefined ? 0 : st.reveal; if (r >= 1) return;
    const R_ = S.reveal, cx = lp(R_[0], R_[0] + R_[2], cl(r)), x0 = M.X(cx), x1 = M.X(R_[0] + R_[2]), y0 = M.Y(R_[1]), y1 = M.Y(R_[1] + R_[3]);
    if (x1 - x0 > 0.5) {
      ga(M.a); c.fillStyle = PANEL; c.fillRect(x0, y0, x1 - x0, y1 - y0);
      c.strokeStyle = GRID; c.lineWidth = Math.max(1, M.k);
      for (const gy of S.grid.ys) { const yy = M.Y(gy); if (yy < y0 || yy > y1) continue; c.beginPath(); c.moveTo(x0, yy); c.lineTo(Math.min(x1, M.X(S.grid.x1)), yy); c.stroke(); }
    }
    if (r > 0) { const ca = M.a * (1 - pr(r, 0.94, 1)); ga(ca * 0.25); c.fillStyle = COL.teal; c.fillRect(x0 - 5, y0, 10, y1 - y0); ga(ca); c.fillRect(x0 - 1, y0, 2, y1 - y0); }
  }
  // the identity table, flipping: before the approval every session shows Active (a red dot); one by one, as a brand pulse from
  // "Approved by the shift lead" reaches it, a row's status flips (it folds shut, then the screenshot's own Revoked cell unfolds);
  // after the sixth, the summary row and "Applied to 6 sessions" appear. At 6.5 nothing is left over the image
  function identityOverlay(S, st, M) {
    const r = st.rows === undefined ? 0 : st.rows; if (r >= 6.5) return;
    const box = b => [M.X(b[0]), M.Y(b[1]), M.X(b[0] + b[2]) - M.X(b[0]), M.Y(b[1] + b[3]) - M.Y(b[1])];
    S.rows.forEach((cell, i) => {
      const f = cl(r - i); if (f >= 1) return;
      const [x, y, w, h] = box(cell), ix = x + 1.5 * M.k, iy = y + 2 * M.k, iw = w - 3 * M.k, ih = h - 4 * M.k, cyy = iy + ih / 2;
      ga(M.a); c.fillStyle = PANEL; c.fillRect(ix, iy, iw, ih);
      if (f < 0.5) {                                                    // the old face, folding shut
        const s = 1 - 2 * f; c.save(); c.translate(0, cyy); c.scale(1, Math.max(0.001, s)); c.translate(0, -cyy);
        dot(x + 16 * M.k, cyy, 4 * M.k, COL.orange, M.a); line('Active', x + 28 * M.k, cyy + 5 * M.k, { size: 14 * M.k, weight: 500, fam: SANS, color: mix(COL.orange, '#FFFFFF', 0.65), alpha: M.a });
        c.restore();
      } else {                                                          // the new face (the screenshot's own cell), unfolding
        const s = 2 * f - 1, sx = cell[0] * M.IW, sy = cell[1] * M.IH, sw = cell[2] * M.IW, sh = cell[3] * M.IH;
        if (s > 0.01) { ga(M.a); c.drawImage(M.im, sx + 1.5, sy + 2, sw - 3, sh - 4, ix, cyy - ih * s / 2, iw, ih * s); }
      }
      // the pulse from the approval to this row, arriving as the flip starts
      const pp = cl((r - (i - 0.8)) / 0.8);
      if (pp > 0 && pp < 1) { const A_ = S.approved, ax = M.X(A_[0] + 0.012), ay = M.Y(A_[1] + A_[3]), bx = x + 6 * M.k, by = cyy, e = eio2(pp);
        const px = lp(ax, bx, e), py = lp(ay, by, e) - Math.sin(Math.PI * e) * 14 * M.k;
        dot(px, py, 4.5 * M.k, mix(COL.teal, '#FFFFFF', 0.55), M.a, 3.2); }
    });
    // the summary row and "Applied to 6 sessions" stay covered until the last row has flipped
    const done = pr(r, 6, 6.5);
    for (const b of [S.applied, S.sumrow]) { const [x, y, w, h] = box(b); ga(M.a * (1 - done)); c.fillStyle = PANEL; c.fillRect(x - 2 * M.k, y - 2 * M.k, w + 4 * M.k, h + 4 * M.k); }
  }

  // a card's box on screen (the card and its caption), for the map's keep-clear boxes: MAP.state({ keep: [CARDS.box(cm, 'host')] })
  function box(cm, name, rise = 1) { const g = geom(name, rise), s = LSC * g.w / W, P = MAP.project(cm, [[g.x - g.w / 2, g.y, g.z + g.h / 2 + 58 * s], [g.x + g.w / 2, g.y, g.z + g.h / 2 + 58 * s], [g.x + g.w / 2, g.y, g.z - g.h / 2], [g.x - g.w / 2, g.y, g.z - g.h / 2]]);
    if (!P) return null; return [Math.min(...P.map(p => p[0])), Math.min(...P.map(p => p[1])), Math.max(...P.map(p => p[0])), Math.max(...P.map(p => p[1]))]; }
  // every window card in one call, so every Part 2 scene draws the same cards (silhouettes until lit; the incident card only while it
  // rises or has risen): st = { incident: {...}, host: {...}, identity: {...} }, each as draw's st
  function drawAll(cm, st = {}) { for (const n of NAMES) { const s = Object.assign({}, st[n] || {}); if (n === 'incident' && !(s.rise > 0)) continue; draw(cm, n, s); } }

  /* ---------- the finish (note: screenshot text stays crisp) ----------
     The film driver blends a scene's finish from the previous scene's look (L0) to its own (L1) by entryMix(u), and evaluates
     entryMix on every frame. With two looks that share the star-field stage, 'constellation' (bloom, grain, vignette) and
     CARDS.LOOK (none), a scene can fade the finish out while its card is lit and back in for its flights: give the map scenes the
     two looks alternately (the previous scene's look must be the other one) and set entryMix: u => CARDS.mix(ownLook, f(u)),
     where f is how much of the constellation finish to show (1 none of the card lit, 0 while a card is lit: f = 1 - lit).
     The backdrop is the same in both looks, so only the finish changes, and every seam matches when each scene's f(0) equals
     the previous scene's f(L). */
  const mix_ = (ownLook, f) => (ownLook === 'constellation' ? cl(f) : 1 - cl(f));

  /* ---------- the API ----------
     CARDS.NAMES ['incident', 'host', 'identity'] · CARDS.SPEC (the image name, the caption and the choreography per card)
     CARDS.AT (where they live) · CARDS.RISE (4: the incident card's height when risen) · CARDS.geom(name, rise) its world rectangle
     CARDS.key(name, rise = 1) the face-on key framing a card 800 px wide near (800, 530) · CARDS.riseKey(A, e) the incident's crane
     CARDS.draw(cm, name, st) and CARDS.drawAll(cm, { incident, host, identity }): st = { a, rise, lit, push, ring, arrow, reveal,
     rows, caption } · CARDS.box(cm, name, rise) its screen box (for MAP's keep) · CARDS.cutAt('host') the reveal progress at 02:38
     CARDS.imgPt(name, u, v, st) the world point of image coordinates (u, v) on the card as it shows them (st.push, st.rise)
     CARDS.CARRY (0.55: an unlit card's image)
     CARDS.LOOK ('starfield') and CARDS.mix(ownLook, f) for the finish · CARDS.img(name) the decoded image or null · CARDS.faceOn(quad) */
  // the world point of image coordinates (u, v) (0..1 of the screenshot) on the card, through its push (st.push) and rise
  function imgPt(name, u, v, st = {}) { const S = SPEC[name], g = geom(name, st.rise === undefined ? 1 : st.rise), [su, sv, sw, sh] = srcRect(S, st), iw_ = g.w - 2 * IN * g.w / W, ih_ = g.h - 2 * IN * g.w / W;
    return [g.x - iw_ / 2 + (u - su) / sw * iw_, g.y, g.z + ih_ / 2 - (v - sv) / sh * ih_]; }
  return { LOOK, W, H, IN, RISE, PXW, SPEC, NAMES, AT, CARRY, geom, key, riseKey, draw, drawAll, box, img, imgPt, mix: mix_, faceOn,
    cutAt: name => (name === 'host' ? (SPEC.host.cutX - SPEC.host.reveal[0]) / SPEC.host.reveal[2] : null) };
})();

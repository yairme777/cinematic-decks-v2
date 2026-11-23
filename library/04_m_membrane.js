/* ===== LIB.membrane: "the membranes" (platform; organic) =====
   An AI agent is a bright orb travelling left to right along a path of light. Across its path stand three translucent,
   curved membranes, layers of light in three hues: integration (its ecosystem), cognitive (its mind), runtime (its
   actions). Each membrane has one gate, a ring of light where the path crosses it. The agent passes the first gate, and
   every component it is fitted with arrives through that same gate; a malicious package (the attack: glowing, pulsing)
   strikes the membrane, sets it rippling and is held there, crossed out. At the second gate every prompt and tool call
   is inspected on its way in; a hidden instruction is held the same way. At the third the agent itself stops: a
   destructive command is parked (the gate turns amber, a pause) until a person approves it from below (a check), then
   it runs. Last, the camera pulls back and every gate's verdicts flow as ribbons into one SOC orb.
   Proves: an AI agent secured at every layer, every verdict in one SOC (LIB.factory's point, without the building).
   Camera: a screen-space truck that keeps the agent's gate in frame, left to right with the protagonist (follow), a
   small push at each gate (look closer), a pull back at the end (context: one SOC for all of it). Tempo: a calm glide,
   a quick strike and ripple at each refusal, a held pause at the approval, still holds. Look: constellation.
   Holds: 5 (agent, dock, prompt, approve, soc). Entry: 0.8 s dissolve.
   Colour: the three layers keep the factory's graded layer hues (integration azure, cognitive violet, runtime sand);
   the agent is white light; the SOC and the verdict ribbons are the platform (the brand); refused attacks are COL.orange
   with a cross (COL.red), the parked gate is COL.red with a pause, the person is COL.amber, approval is COL.green.
   opts: kickers [5], headlines [5], layers { int, cog, run, soc: [name, sub] }, gates [3 x [market term, control]],
         soc [market term, control], agent (its label), source (the component source [name, line]), inputs (the
         second gate's source [name, line]), refused [2 x label], parked (label), command (the parked command),
         approved (label), hues { int, cog, run }
   Cut it into deck items without changing a frame:
       const S = LIB.membrane(); splitScene(S, S.marks.slice(0, -1), S.ITEM_IDS)   // 'agent', 'dock', 'prompt', 'approve', 'soc'
   Usage: LIB.membrane({ headlines: ['One agent. Three layers of control.', ...], gates: [['Supply chain security', 'Package scanner'], ...] }) */
libModule('membrane', {
  name: 'The membranes', category: 'platform', twin: 'factory', form: 'organic',
  proves: 'An AI agent secured at every layer: each layer has its gate, and every verdict lands in one SOC',
  best: 'Securing AI agents without boxes: supply chain, prompt and tool-call inspection, human approval of destructive actions, one SOC (an organic alternative to the factory)',
  opts: { kickers: '5 kickers', headlines: '5 headlines, one per hold', layers: '{ int, cog, run, soc: [name, sub] }', gates: '3 x [market term, control] (one per layer)',
          soc: '[market term, control]', agent: 'the agent\'s label', source: 'the component source [name, line]', inputs: 'the inputs\' source [name, line]',
          refused: '2 refusal labels (gate 1, gate 2)', parked: 'the parked label', command: 'the parked command', approved: 'the approval label',
          hues: '{ int, cog, run } layer hues' },
  demo: {},
}, (opts) => {
  const DEF_HEADS = ['One agent. Three layers of control.', 'Every component arrives through one checkpoint.', 'Every prompt and tool call inspected.', 'Destructive commands wait for a person.', 'Every verdict lands in one SOC.'];
  const o = Object.assign({ id: 'membrane', look: 'constellation',
    kickers: ['Three layers, one SOC', 'Integration layer', 'Cognitive layer', 'Runtime layer', 'The SOC'], headlines: DEF_HEADS,
    layers: { int: ['Integration layer', 'the agent’s ecosystem'], cog: ['Cognitive layer', 'the agent’s mind'], run: ['Runtime layer', 'the agent’s actions'], soc: ['SOC', 'one place for every verdict'] },
    gates: [['Agentic supply chain security', 'Package scanner'], ['AI runtime security', 'AI guardrails'], ['Agent runtime governance', 'Agent guard']],
    soc: ['AI-powered SOC', 'SOC platform'], agent: 'AI agent',
    source: ['From marketplaces and registries', 'MCP servers · plugins · packages'], inputs: ['Prompts and tool calls', 'Users · web pages · tool outputs'],
    refused: ['Refused · reqeusts looks like requests', 'Refused · hidden instruction in a page'], parked: 'Parked · waits for a person', command: 'git push --force',
    approved: 'Approved by a person', hues: { int: '#3F8CF5', cog: '#A08BF5', run: '#E2AE84' } }, opts);
  const HEADS = Array.from({ length: 5 }, (_, i) => String((o.headlines && o.headlines[i]) || DEF_HEADS[i]));
  const KICK = Array.from({ length: 5 }, (_, i) => String((o.kickers && o.kickers[i]) || ''));
  const LAY = Object.assign({}, { int: ['Integration layer', 'the agent’s ecosystem'], cog: ['Cognitive layer', 'the agent’s mind'], run: ['Runtime layer', 'the agent’s actions'], soc: ['SOC', 'one place for every verdict'] }, o.layers);
  const HUES = Object.assign({ int: '#3F8CF5', cog: '#A08BF5', run: '#E2AE84' }, o.hues), KEYS = ['int', 'cog', 'run'], HUE = KEYS.map(k => HUES[k]);

  // ---------- timing (each hold lands 3 s after its headline has typed) ----------
  const rd = (t0, s) => Math.round((t0 + 0.1 + 0.7 + 0.055 * (s.split(' ').length - 1) + 3.0) * 100) / 100;
  const MEM0 = 0.5, AG0 = 1.2, TT1 = 2.8, H1 = rd(TT1, HEADS[0]);
  const MV2 = H1 + 0.4, AGM2 = [MV2 + 0.5, MV2 + 2.0], COMP0 = MV2 + 1.6, CSTEP = 0.42, CTRV = 1.3, TT2 = COMP0 + 3 * CSTEP + CTRV + 0.9, H2 = rd(TT2, HEADS[1]);
  const MV3 = H2 + 0.4, AGM3 = [MV3 + 0.3, MV3 + 1.9], IN0 = MV3 + 1.5, ISTEP = 0.42, ITRV = 1.1, TT3 = IN0 + 3 * ISTEP + ITRV + 0.9, H3 = rd(TT3, HEADS[2]);
  const MV4 = H3 + 0.4, AGM4 = [MV4 + 0.2, MV4 + 1.7], PARK = MV4 + 1.75, PERS = PARK + 0.5, APPR = PERS + 1.1, AGM4b = [APPR + 0.3, APPR + 1.3], TT4 = APPR + 1.0, H4 = rd(TT4, HEADS[3]);
  const MV5 = H4 + 0.4, RIB0 = MV5 + 0.6, TT5 = MV5 + 2.6, H5 = rd(TT5, HEADS[4]), L = H5, HOLDS = [H1, H2, H3, H4, H5];
  const rest = u => stillClock(u, HOLDS, 1.2);

  // ---------- the world (screen units before the camera) ----------
  const MX = [440, 800, 1160], MY0 = 250, MY1 = 760, BUL = -46, GY = [490, 470, 490];
  const memX = (k, y) => MX[k] + BUL * Math.sin(Math.PI * cl((y - MY0) / (MY1 - MY0)));     // each membrane bulges toward what comes
  const G = k => [memX(k, GY[k]), GY[k]];
  const PATH = catmull([[80, 520], [240, 508], G(0), [600, 500], G(1), [960, 492], G(2), [1290, 500], [1340, 506]], 16);
  const plen = (() => { const s = [0]; for (let i = 1; i < PATH.length; i++) s.push(s[i - 1] + Math.hypot(PATH[i][0] - PATH[i - 1][0], PATH[i][1] - PATH[i - 1][1])); return s; })();
  const fAtX = x => { let i = 1; while (i < PATH.length - 1 && PATH[i][0] < x) i++; const k = (x - PATH[i - 1][0]) / ((PATH[i][0] - PATH[i - 1][0]) || 1); return lp(plen[i - 1], plen[i], cl(k)) / plen[plen.length - 1]; };
  const STOP = [fAtX(190), fAtX(600), fAtX(960), fAtX(1075), fAtX(1290)];
  const agentF = u => { let f = STOP[0]; f = lp(f, STOP[1], eio3(pr(u, AGM2[0], AGM2[1]))); f = lp(f, STOP[2], eio3(pr(u, AGM3[0], AGM3[1]))); f = lp(f, STOP[3], eio3(pr(u, AGM4[0], AGM4[1]))); return lp(f, STOP[4], eio3(pr(u, AGM4b[0], AGM4b[1]))); };
  const SOC = [1430, 690], SRC = [200, 320], SRC2 = [590, 300];
  // the camera: a focus point and a scale (screen = 800 + (x - fx) s, 480 + (y - 480) s)
  const CK = [[0, 800, 0.94], [TT1, 800, 0.96], [MV2, 800, 0.96], [MV2 + 2.0, 560, 1.1], [MV3, 560, 1.1], [MV3 + 1.9, 895, 1.1], [MV4, 895, 1.1], [MV4 + 1.8, 1230, 1.1], [MV5, 1230, 1.1], [MV5 + 2.4, 865, 0.9]];
  const camAt = u => { let fx = CK[0][1], s = CK[0][2]; for (let i = 1; i < CK.length; i++) { const e = eio3(pr(u, CK[i - 1][0], CK[i][0])); fx = lp(fx, CK[i][1], e); s = lp(s, CK[i][2], e); } return { fx, s }; };
  // ---------- the travellers: components (gate 1), inputs (gate 2); index 2 / 1 is the attack ----------
  const BAD1 = 2, BAD2 = 1;
  const compPath = j => catmull([[SRC[0] + (j - 1.5) * 26, SRC[1] + 10 * Math.sin(j * 2.1)], [SRC[0] + 130, lp(SRC[1], GY[0], 0.55) + (j - 1.5) * 14], [G(0)[0] - 40, GY[0] - 6], G(0)], 10);
  const inPath = j => catmull([[SRC2[0] + (j - 1.5) * 24, SRC2[1] + 8 * Math.sin(j * 1.7)], [SRC2[0] + 90, lp(SRC2[1], GY[1], 0.6) + (j - 1.5) * 10], [G(1)[0] - 36, GY[1] - 4], G(1)], 10);
  const HELD1 = [G(0)[0] - 58, GY[0] - 40], HELD2 = [G(1)[0] - 58, GY[1] - 40];     // where the refused attacks are held, on the membrane
  // ---------- helpers ----------
  const tick = (x, y, s, col, a, lw = 2.2) => { if (a <= 0.003) return; ga(a); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - s, y); c.lineTo(x - s * 0.3, y + s * 0.7); c.lineTo(x + s, y - s * 0.75); c.stroke(); c.lineCap = 'butt'; c.lineJoin = 'miter'; };
  const strikes = k => k === 0 ? [COMP0 + BAD1 * CSTEP + CTRV] : k === 1 ? [IN0 + BAD2 * ISTEP + ITRV] : [];
  // a ripple running up and down the membrane from where something struck it (finished long before the hold)
  const ripple = (k, y, u) => strikes(k).reduce((s, t0) => { const dt = u - t0; if (dt <= 0 || dt > 2.2) return s; const d = Math.abs(y - GY[k]);
    return s + 16 * Math.exp(-d / 140) * Math.exp(-dt * 1.8) * Math.sin((d - 260 * dt) / 22) * cl(1 - d / (260 * dt + 1)); }, 0);
  // a membrane: a curtain of light seen at an angle (its far edge a little higher), silk filaments across its width,
  // a bright leading edge facing what comes; it draws itself open from the gate, ripples where something strikes it
  const HW = 62, TY = 24;
  function membrane(k, u, ru, a) {
    const e = eo3(pr(u, MEM0 + 0.25 * k, MEM0 + 1.4 + 0.25 * k)); if (e <= 0) return;
    const hue = HUE[k], N = 40, y0 = lp(GY[k], MY0, e), y1 = lp(GY[k], MY1, e);
    const base = Array.from({ length: N + 1 }, (_, i) => { const y = lp(y0, y1, i / N); return [memX(k, y) + 5 * noise2(y * 0.008 + k * 7, ru * 0.25) + ripple(k, y, u), y, e * Math.pow(Math.max(0, Math.sin(Math.PI * i / N)), 0.6)]; });
    const at = (sx, j) => base.map(([x, y, wf], i) => [x + sx * HW * wf + (j === undefined ? 0 : 3.2 * noise2(y * 0.011 + j * 3.3, ru * 0.3 + k)), y - sx * TY * wf]);
    const Lf = at(-1), Rt = at(1), gx = memX(k, GY[k]);
    const g = c.createLinearGradient(gx - HW, 0, gx + HW, 0); g.addColorStop(0, rgba(hue, 0.24)); g.addColorStop(0.45, rgba(hue, 0.07)); g.addColorStop(1, rgba(hue, 0.17));
    ga(a); c.fillStyle = g; c.beginPath(); Lf.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); for (let i = Rt.length - 1; i >= 0; i--) c.lineTo(Rt[i][0], Rt[i][1]); c.closePath(); c.fill();
    const strk = (pts, w, col, al) => { ga(al); c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); };
    for (let j = 1; j < 6; j++) { const sx = -1 + j / 3; strk(at(sx, j), 1, mix(hue, '#FFFFFF', 0.5), a * (0.5 + 0.2 * Math.abs(sx))); }     // silk
    c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; strk(Lf, 8, hue, a * 0.22); c.restore();
    c.lineCap = 'round'; strk(Lf, 2, mix(hue, '#FFFFFF', 0.6), a * 0.95); strk(Rt, 1.4, mix(hue, '#FFFFFF', 0.45), a * 0.7); c.lineCap = 'butt';
  }
  // a gate: a ring of light on the membrane, seen at an angle; state colours it (idle, refused flash, parked, approved)
  function gate(k, u, a, col, open) {
    const [x, y] = G(k), e = eo3(pr(u, MEM0 + 1.0 + 0.25 * k, MEM0 + 1.6 + 0.25 * k)); if (e <= 0) return;
    lightPool(x, y, 70, col, a * e * (0.45 + 0.4 * open), 1.6);
    c.save(); c.translate(x, y); c.transform(0.8, -0.8 * TY / HW, 0, 1, 0, 0);     // a circle lying on the tilted sheet
    ga(a * e * 0.35); c.strokeStyle = col; c.lineWidth = 14; c.beginPath(); c.arc(0, 0, 34 + 8 * open, 0, TAU); c.stroke();
    ga(a * e); c.strokeStyle = mix(col, '#FFFFFF', 0.45); c.lineWidth = 3.2; c.stroke(); c.restore();
  }
  const label2 = (s1, s2, x, y, al, a, col) => {             // a name and a smaller line under it, words on light (no plate)
    if (a <= 0.003) return;
    line(s1, x, y, { size: 16, weight: 600, fam: DISP, color: col || '#FFFFFF', align: al, alpha: a });
    if (s2) line(s2, x, y + 21, { size: 14, weight: 500, fam: SANS, color: COL.soft, align: al, alpha: a });
  };

  function draw(u) {
    const ru = rest(u), a = pr(u, 0, 0.6), cm = camAt(u);
    c.save(); c.translate(800, 480); c.scale(cm.s, cm.s); c.translate(-cm.fx, -480);
    // ---- the path of light the agent travels ----
    const pe = eo3(pr(u, 0.3, 2.2));
    if (pe > 0) { ribbonPath(polyPart(PATH, pe), 2.2, mix(COL.fg, COL.teal, 0.25), a * 0.35, { glow: 5 });
      for (let m = 0; m < 26; m++) { const f = (ru * 0.03 + m / 26) % 1; if (f > pe) continue; const p = polyAt(PATH, f); dot(p[0], p[1], 1.4, '#FFFFFF', a * 0.55 * Math.sin(Math.PI * ((ru * 0.6 + m * 0.37) % 1))); } }
    // ---- the SOC orb (introduced dim at hold 1, the destination; it fills at the end) ----
    const sg = eo3(pr(u, MV5 + 0.4, MV5 + 2.2)), sa = a * Math.max(pr(u, 1.4, 2.2) * (1 - pr(u, MV2, MV2 + 0.8)), pr(u, MV5, MV5 + 0.8));   // the destination: shown at hold 1, away while the camera works the gates, back at the end
    // the verdict ribbons: from every gate into the SOC
    for (let k = 0; k < 3; k++) { const t0 = RIB0 + 0.3 * k, e = eo3(pr(u, t0, t0 + 1.3)); if (e <= 0) continue;
      const g = G(k), pts = catmull([[g[0] + 6, g[1] + 30], [g[0] + 60, 640 + 24 * k], [lp(g[0], SOC[0], 0.6), 700 + 18 * (2 - k)], [SOC[0] - 40, SOC[1] + 4 * (k - 1)]], 14);
      ribbonPath(polyPart(pts, e), t => lp(4.2, 2.6, t), mix(HUE[k], COL.teal, 0.55), a * 0.85, { tube: true, glow: 7 });
      if (e >= 1) for (let m = 0; m < 6; m++) { const f = (ru * 0.2 + m / 6 + k * 0.17) % 1, p = polyAt(pts, f); dot(p[0], p[1], 2.1, mix(HUE[k], '#FFFFFF', 0.6), a * 0.9 * Math.sin(Math.PI * f), 2.4); } }
    if (sa > 0) { lightPool(SOC[0], SOC[1], 110 + 90 * sg, COL.teal, sa * (0.25 + 0.6 * sg));
      orb(SOC[0], SOC[1], 22 + 22 * sg, COL.teal, sa * (0.45 + 0.55 * sg), { halo: 2.8 });
      for (let j = 0; j < 14; j++) { const f = j * 2.39996 + ru * 0.3, r = 58 + 26 * hs(j, 3) + 30 * sg; dot(SOC[0] + r * Math.cos(f), SOC[1] + r * Math.sin(f) * 0.6, 1.6, mix(COL.teal, '#FFFFFF', 0.5), sa * (0.3 + 0.5 * sg)); } }
    // ---- the membranes and their gates ----
    for (let k = 0; k < 3; k++) membrane(k, u, ru, a);
    const flash = k => strikes(k).reduce((s, t0) => Math.max(s, Math.sin(Math.PI * pr(u, t0, t0 + 0.6))), 0);
    for (let k = 0; k < 3; k++) {
      let col = mix(HUE[k], '#FFFFFF', 0.15), open = 0;
      if (flash(k) > 0) col = mix(col, COL.orange, flash(k));
      if (k === 2) { const pk = pr(u, PARK, PARK + 0.3) * (1 - pr(u, APPR, APPR + 0.3)), ok = pr(u, APPR, APPR + 0.3); col = mix(mix(col, COL.red, pk), COL.green, ok); open = ok; }
      const pass = [AGM2, AGM3, AGM4b][k], pf = Math.sin(Math.PI * pr(u, lp(pass[0], pass[1], 0.25), lp(pass[0], pass[1], 0.7)));
      gate(k, u, a, col, Math.max(open, pf));
    }
    // ---- gate 1: the components, from the marketplaces through one checkpoint ----
    const srcA = a * pr(u, MV2 + 0.8, MV2 + 1.4) * (1 - pr(u, MV5, MV5 + 0.6));
    if (srcA > 0) { for (let i = 0; i < 130; i++) { const f = hs(i, 4) * TAU + ru * 0.05 * (hs(i, 8) - 0.5), r = 50 * Math.sqrt(hs(i, 6)), d = noise2(i * 0.3, ru * 0.3) * 4; dot(SRC[0] + r * Math.cos(f) * 1.4 + d, SRC[1] + r * Math.sin(f) * 0.7, 1.3, mix(HUE[0], '#FFFFFF', 0.5), srcA * 0.55); }
      lightPool(SRC[0], SRC[1], 95, HUE[0], srcA * 0.8, 0.6); }
    const agf = agentF(u), AP = polyAt(PATH, agf);
    for (let j = 0; j < 4; j++) {
      const t0 = COMP0 + CSTEP * j, e = pr(u, t0, t0 + CTRV); if (e <= 0) continue;
      const pts = compPath(j);
      if (j === BAD1) {                                           // the malicious one strikes the membrane and is held there
        const hit = eio2(e) * 0.86, held = eo3(pr(u, t0 + CTRV, t0 + CTRV + 0.6));
        let p = polyAt(pts, hit); if (held > 0) p = [lp(G(0)[0] - 40, HELD1[0], held), lp(GY[0] - 10, HELD1[1], held)];
        attackDot(p[0], p[1], 7, a, ru, 0.9);
        ringAt(p[0], p[1], 16, COL.orange, a * held * 0.6, 1.6); cross(p[0], p[1], 10, a * held, 2.6);
        continue;
      }
      const thru = e < 1 ? null : eo3(pr(u, t0 + CTRV, t0 + CTRV + 0.8));
      const sat = (jj, t) => { const f = jj * 2.1 + t * 0.9; return [AP[0] + 30 * Math.cos(f), AP[1] + 30 * Math.sin(f) * 0.55]; };
      const p = thru === null ? polyAt(pts, eio2(e)) : (() => { const q = sat(j, ru); return [lp(G(0)[0], q[0], thru), lp(GY[0], q[1], thru)]; })();
      orb(p[0], p[1], 5, mix(HUE[0], '#FFFFFF', 0.3), a, { halo: 2.6, rim: false });
      if (thru !== null && thru < 1) tick(G(0)[0] + 14, GY[0] - 26, 6, COL.green, a * Math.sin(Math.PI * thru));
    }
    // gate 2's inputs: prompts and tool calls in, one hidden instruction held
    const src2A = a * pr(u, MV3 + 0.8, MV3 + 1.4) * (1 - pr(u, MV5, MV5 + 0.6));
    if (src2A > 0) { for (let i = 0; i < 110; i++) { const f = hs(i, 14) * TAU + ru * 0.05 * (hs(i, 18) - 0.5), r = 44 * Math.sqrt(hs(i, 16)), d = noise2(i * 0.3 + 5, ru * 0.3) * 4; dot(SRC2[0] + r * Math.cos(f) * 1.4 + d, SRC2[1] + r * Math.sin(f) * 0.7, 1.3, mix(HUE[1], '#FFFFFF', 0.5), src2A * 0.55); }
      lightPool(SRC2[0], SRC2[1], 85, HUE[1], src2A * 0.8, 0.6); }
    for (let j = 0; j < 4; j++) {
      const t0 = IN0 + ISTEP * j, e = pr(u, t0, t0 + ITRV); if (e <= 0) continue;
      const pts = inPath(j);
      if (j === BAD2) { const held = eo3(pr(u, t0 + ITRV, t0 + ITRV + 0.6)); let p = polyAt(pts, eio2(e) * 0.86); if (held > 0) p = [lp(G(1)[0] - 40, HELD2[0], held), lp(GY[1] - 10, HELD2[1], held)];
        attackDot(p[0], p[1], 7, a, ru, 0.9); ringAt(p[0], p[1], 16, COL.orange, a * held * 0.6, 1.6); cross(p[0], p[1], 10, a * held, 2.6); continue; }
      if (e < 1) { const p = polyAt(pts, eio2(e)); dot(p[0], p[1], 3.2, mix(HUE[1], '#FFFFFF', 0.4), a, 3); }
      else { const th = eo3(pr(u, t0 + ITRV, t0 + ITRV + 0.6)); if (th < 1) { dot(lp(G(1)[0], AP[0], th), lp(GY[1], AP[1], th), 3.2, mix(HUE[1], '#FFFFFF', 0.4), a * (1 - th), 3); tick(G(1)[0] + 14, GY[1] - 26, 6, COL.green, a * Math.sin(Math.PI * th)); } }
    }
    // gate 3: the person who approves the destructive command (below the gate, on a thread of light)
    const pa = a * eo3(pr(u, PERS, PERS + 0.6)), PP = [G(2)[0] + 104, GY[2] + 190];
    if (pa > 0) { const ap = eo3(pr(u, PERS + 0.5, APPR)), th = catmull([[PP[0] - 6, PP[1] - 24], [PP[0] - 30, lp(PP[1], GY[2], 0.55)], [G(2)[0] + 8, GY[2] + 40]], 10);
      if (ap > 0) ribbonPath(polyPart(th, ap), 2.4, COL.amber, a * 0.85, { glow: 5 });
      lightPool(PP[0], PP[1], 60, COL.amber, pa * 0.5);
      avatar(PP[0], PP[1], 20, '', COL.amber, { alpha: pa, glyph: true, halo: 0.3 }); }
    const okA = a * pr(u, APPR, APPR + 0.35);
    if (okA > 0) { ringAt(G(2)[0] + 34, GY[2] - 34, 11, COL.green, okA, 2); tick(G(2)[0] + 34, GY[2] - 34, 5.5, COL.green, okA, 2.2); }
    const pkA = a * pr(u, PARK, PARK + 0.3) * (1 - pr(u, APPR - 0.1, APPR + 0.2));
    if (pkA > 0) { ga(pkA); c.fillStyle = COL.red; c.beginPath(); c.roundRect(G(2)[0] + 27, GY[2] - 44, 4.5, 18, 2); c.roundRect(G(2)[0] + 36, GY[2] - 44, 4.5, 18, 2); c.fill(); }
    // ---- the agent: white light, a short trail while it moves, its fitted components orbiting once it has them ----
    const aa = a * eo3(pr(u, AG0, AG0 + 0.8));
    if (aa > 0) {
      const tr = polyPart(PATH, agf), mv = Math.max(0, agf - (agentF(u - 0.25)));
      if (mv > 0.0005 && tr.length > 2) ribbonPath(tr.slice(Math.max(0, tr.length - 18)), t => lp(0.5, 9, t), mix(COL.fg, COL.teal, 0.2), aa * cl(mv * 120), { fade: false, glow: 6 });
      lightPool(AP[0], AP[1], 70, mix(COL.fg, COL.teal, 0.3), aa * 0.6);
      orb(AP[0], AP[1], 17 * (0.6 + 0.4 * aa) * (1 + 0.04 * Math.sin(ru * 1.6)), mix('#FFFFFF', COL.brandHi, 0.25), aa, { halo: 3 });
    }
    // ---- words on the objects ----
    const winA = (t0, t1) => pr(u, t0, t0 + 0.4) * (1 - pr(u, t1, t1 + 0.35));
    // the layers' names, under each membrane
    const WIN = [[0, MV2], [MV2 + 1.8, MV3], [MV3 + 1.8, MV4], [MV4 + 1.8, MV5], [MV5 + 1.8, 999]];
    for (let k = 0; k < 3; k++) { const la = a * pr(u, MEM0 + 1.4 + 0.2 * k, MEM0 + 1.9 + 0.2 * k) * WIN.reduce((s, w, h) => s + ((h === 0 || h === 4 || h - 1 === k) ? winA(w[0], w[1]) : 0), 0);
      label2(LAY[KEYS[k]][0], LAY[KEYS[k]][1], memX(k, MY1) - 4, MY1 + 34, 'center', la, mix(HUE[k], '#FFFFFF', 0.55)); }
    // the agent's name (hold 1)
    label2(o.agent, '', AP[0], AP[1] - 34, 'center', a * winA(AG0 + 0.6, MV2 + 0.3));
    // the SOC's name: dim destination at hold 1, its full name at hold 5
    label2(LAY.soc[0], LAY.soc[1], SOC[0], SOC[1] + 74, 'center', sa * winA(2.0, MV2 + 0.3));
    label2(o.soc[0], o.soc[1], SOC[0] + 4, SOC[1] + 84, 'center', a * winA(TT5 - 0.6, 999));
    // gate 1 (hold 2): the source, the checkpoint's name, the refusal
    label2(o.source[0], o.source[1], SRC[0], SRC[1] - 66, 'center', a * winA(MV2 + 1.4, MV3 + 0.2));
    label2(o.gates[0][0], o.gates[0][1], G(0)[0] + 70, GY[0] + 112, 'left', a * winA(MV2 + 2.0, MV3 + 0.2));
    { const ra = a * winA(COMP0 + BAD1 * CSTEP + CTRV + 0.5, MV3 + 0.2); if (ra > 0) chip(o.refused[0], HELD1[0] - 20, HELD1[1] - 24, { size: 13, color: COL.fg, stroke: COL.orange, alpha: ra, ls: 0.3, align: 'right' }); }
    // gate 2 (hold 3)
    label2(o.inputs[0], o.inputs[1], SRC2[0], SRC2[1] - 74, 'center', a * winA(MV3 + 1.4, MV4 + 0.2));
    label2(o.gates[1][0], o.gates[1][1], G(1)[0] + 70, GY[1] + 112, 'left', a * winA(MV3 + 1.9, MV4 + 0.2));
    { const ra = a * winA(IN0 + BAD2 * ISTEP + ITRV + 0.5, MV4 + 0.2); if (ra > 0) chip(o.refused[1], HELD2[0] - 20, HELD2[1] - 24, { size: 13, color: COL.fg, stroke: COL.orange, alpha: ra, ls: 0.3, align: 'right' }); }
    // gate 3 (hold 4): the command, parked, then approved by a person
    label2(o.gates[2][0], o.gates[2][1], G(2)[0] + 168, GY[2] + 92, 'left', a * winA(MV4 + 1.8, MV5 + 0.2));
    { const ca = a * winA(PARK + 0.1, MV5 + 0.2); if (ca > 0) chip(o.command, G(2)[0] + 56, GY[2] - 28, { size: 13, color: COL.fg, stroke: mix(COL.red, COL.green, pr(u, APPR, APPR + 0.3)), alpha: ca, ls: 0.2 });
      const pk = a * winA(PARK + 0.2, APPR - 0.1); if (pk > 0) line(o.parked, G(2)[0] + 56, GY[2] - 58, { size: 14, weight: 500, fam: SANS, color: COL.fg, alpha: pk });
      label2(o.approved, '', PP[0] + 32, PP[1] + 6, 'left', a * winA(APPR + 0.2, MV5 + 0.2)); }
    c.restore();
    for (let k = 0; k < 5; k++) title(KICK[k], HEADS[k], u, [TT1, TT2, TT3, TT4, TT5][k], k < 4 ? HOLDS[k] + 0.35 : undefined);
  }
  const S = libScene({ id: o.id, L, marks: HOLDS, look: o.look, draw }, o, 0.8);
  return Object.assign(S, { ITEM_IDS: ['agent', 'dock', 'prompt', 'approve', 'soc'], T: { H1, H2, H3, H4, H5, TT1, TT2, TT3, TT4, TT5, L } });
});

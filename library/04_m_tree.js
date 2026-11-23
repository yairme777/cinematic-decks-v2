/* ===== LIB.tree: "the call tree" (problem) =====
   Source: soc-platform-deck.html, S_TREE ("12 · Agentic AI waste").
   A failed action becomes a question to an AI agent. It has to ask every tool: requests go out, it waits, partial
   answers come back, it asks again. The tree grows in three waves (6, 12, then 24 calls: request, wait, reply,
   ping-pong), and the camera steps back once per round, on the beat. Tokens, tool calls and time run in the corner.
   At the end, one small answer, still uncertain.
   Proves: an agent bolted onto disconnected tools burns dozens of calls and tokens for a weak answer.
   Tempo: three rounds on a 2.4 s beat, a step back per round, then a hold on the answer.
   Holds: 1 (at L). Entry: 0.8 s.
   opts: tools (8 tool names the calls cycle through; the first six are the first round), agent (the agent's label),
         cause (the chip before it turns into the question; '' to start on the question), question, partial (label on
         first-round replies), answer (the closing chip), counters ([tokens, tool calls, time] labels),
         tokens ([round 1, 2, 3] tokens per reply), kicker, headline
   Note: the time readout is an illustrative scaled clock (say so in the notes).
   Usage: LIB.tree({ question: 'Is this host compromised?', headline: 'One question. Dozens of tool calls.' }) */
libModule('tree', {
  name: 'The call tree', category: 'problem', proves: 'Agentic AI waste: one question fans out into dozens of tool calls for an uncertain answer',
  best: 'AI agents over siloed tools, token and API cost, why AI needs one data layer, investigation time',
  opts: { tools: 'eight tool names the calls cycle through', agent: 'the agent\'s label', cause: 'chip that turns into the question (\'\' for none)',
          question: 'the question asked', partial: 'label on first-round replies', answer: 'the closing chip',
          counters: '[tokens, tool calls, time] labels', tokens: '[r1, r2, r3] tokens per reply',
          kicker: 'small line over the headline', headline: '7 words or fewer' },
}, (opts) => {
  const o = Object.assign({ id: 'tree', tools: ['SIEM', 'EDR', 'NDR', 'Identity', 'Vuln', 'Intel', 'Cloud', 'Email'], agent: 'AI agent',
    cause: 'Action failed', question: 'Is a user compromised?', partial: 'partial', answer: 'Answer: possibly · Low confidence',
    counters: ['Tokens', 'Tool calls', 'Time'], tokens: [3200, 4100, 3900],
    kicker: 'Agentic AI waste', headline: 'One question. Dozens of tool calls.' }, opts);
  const TOOLS = Array.from({ length: 8 }, (_, i) => (o.tools && o.tools[i] !== undefined ? o.tools[i] : 'Tool ' + (i + 1)));
  const TOK = [0, 1, 2].map(r => (o.tokens && o.tokens[r] !== undefined ? o.tokens[r] : 3600));
  const CNT = [0, 1, 2].map(j => (o.counters && o.counters[j] !== undefined ? o.counters[j] : ['Tokens', 'Tool calls', 'Time'][j]));
  const AG = [200, 450], COLX = [560, 920, 1270];
  const NODES = [];
  for (let i = 0; i < 6; i++) NODES.push({ r: 0, i, x: COLX[0], y: 225 + 90 * i, par: -1, name: TOOLS[i] });
  for (let i = 0; i < 12; i++) NODES.push({ r: 1, i, x: COLX[1], y: 202 + 45 * i, par: Math.floor(i / 2), name: TOOLS[(i * 3 + 2) % 8] });
  for (let i = 0; i < 24; i++) NODES.push({ r: 2, i, x: COLX[2], y: 191 + 22.5 * i, par: 6 + Math.floor(i / 2), name: TOOLS[(i * 5 + 1) % 8] });
  const ROUND = [2.0, 4.4, 6.8], ANSWER = 9.0, L = 12.6;
  const zoomAt = u => { const steps = [1.55, 1.18, 1.0]; let s = steps[0]; for (let r = 1; r < 3; r++) s = lp(s, steps[r], eio3(pr(u, ROUND[r] - 0.35, ROUND[r] + 0.15))); return s; };
  const ox = 120, oy = 450;
  const reqT = n => ROUND[n.r] + 0.04 * n.i * (n.r === 0 ? 1 : 0.5);
  const repT = n => reqT(n) + 0.55 + 0.45 * hs(n.i, n.r + 7);
  function tree(u) {
    // the agent and its question
    dot(AG[0], AG[1], 40, COL.soft, 0.12, 2.2);
    glass(AG[0] - 64, AG[1] - 30, 128, 60, 14, { shadow: 24, stroke: rgba(NEU('#E4EBE6'), 0.55) });
    icon('agent', AG[0] - 34, AG[1], 24, COL.fg, { glow: 0.6 }); line(o.agent, AG[0] - 16, AG[1] + 5, mono(11, COL.fg, 2.5));
    for (const n of NODES) {
      const P = n.par < 0 ? [AG[0] + 56, AG[1]] : [NODES[n.par].x + (n.r === 1 ? 46 : 30), NODES[n.par].y], t0 = reqT(n), t1 = repT(n);
      if (u < t0) continue;
      const out = eo2(pr(u, t0, t0 + 0.35)), B = [n.x - (n.r === 2 ? 4 : 44), n.y];
      ga(n.r === 2 ? 0.6 : 0.85); c.strokeStyle = n.r === 2 ? NEU('#9CA39E') : NEU('#B7BEB9'); c.lineWidth = n.r === 2 ? 0.9 : 1.3; c.beginPath(); c.moveTo(P[0], P[1]);
      const mx = (P[0] + B[0]) / 2; c.bezierCurveTo(mx, P[1], mx, B[1], lp(P[0], B[0], out), lp(P[1], B[1], out)); c.stroke();
      // the request goes out, then the answer comes back (a different pace each)
      const bz = (t) => { const a = 1 - t; return [a * a * a * P[0] + 3 * a * a * t * mx + 3 * a * t * t * mx + t * t * t * B[0], a * a * a * P[1] + 3 * a * a * t * P[1] + 3 * a * t * t * B[1] + t * t * t * B[1]]; };
      if (out < 1) { const q = bz(out); dot(q[0], q[1], 2.6, '#FDFFFF', 0.95, 2); }
      const back = pr(u, t1, t1 + 0.35); if (back > 0 && back < 1) { const q = bz(1 - back); dot(q[0], q[1], 2.2, COL.cool, 0.9, 2); }
      const na = pr(u, t0 + 0.25, t0 + 0.45);
      if (n.r === 0) { tchip(n.name, n.x - 42, n.y + 4, { size: 10, color: COL.fg, alpha: na, ls: 1.2 }); if (u > t1 + 0.35) line(o.partial, n.x - 40, n.y + 24, { size: 11, weight: 400, color: mix(COL.red, '#FFFFFF', 0.45), alpha: pr(u, t1 + 0.35, t1 + 0.6) }); }
      else if (n.r === 1) tchip(n.name, n.x - 42, n.y + 4, { size: 9, color: COL.soft, alpha: na, ls: 1, pad: 5 });
      else { dot(n.x, n.y, 3, COL.soft, na * 0.8); }
    }
    // the answer, after all that: small, and still uncertain
    if (u > ANSWER) chip(o.answer, AG[0] - 64, AG[1] + 62, { size: 10, color: COL.fg, stroke: COL.red, alpha: pr(u, ANSWER, ANSWER + 0.3), ls: 1.2 });
  }
  function counters(u) {
    let tok = 0, calls = 0;
    for (const n of NODES) { if (u > repT(n)) tok += TOK[n.r] * pr(u, repT(n), repT(n) + 0.3); if (u > reqT(n)) calls++; }
    const el = u < ROUND[0] ? 0 : 38 * (Math.min(u, ANSWER) - ROUND[0]) / (ANSWER - ROUND[0]) * 2.6;
    const a = pr(u, ROUND[0], ROUND[0] + 0.3);
    [[CNT[0], fmtN(tok), 'coin'], [CNT[1], String(calls), 'bolt'], [CNT[2], hms(el * 6), 'clock']].forEach(([k, v, ic], j) => {
      const lw = line(k, 1504, 96 + 74 * j, Object.assign(mono(11, COL.grey, 2.5), { align: 'right', alpha: a })); icon(ic, 1504 - lw - 12, 92 + 74 * j, 13, COL.grey, { alpha: a });
      num(v, 1504, 136 + 74 * j, { size: 34, weight: 300, align: 'right', alpha: a });
    });
  }
  const raw = {
    id: o.id, L, marks: [L],
    draw(u) {
      const s = zoomAt(u), a = pr(u, 0.5, 1.0);
      withAlpha(a, () => xf({ s, ox, oy }, () => tree(u)));
      // the question, over the agent (mapped through the zoom): the failed action turns into it
      const qx = (AG[0] - ox) * s + ox - 56, qy = (AG[1] - 64 - oy) * s + oy;
      if (o.cause && u < 0.5) chip(o.cause, qx, qy, { size: 11, color: COL.fg, stroke: COL.red, ls: 1.5, alpha: pr(u, 0, 0.3) });
      else if (u >= (o.cause ? 0.5 : 0.3)) chip(decode(o.question, u, o.cause ? 0.5 : 0.3, 0.5, 4), qx, qy, { size: 12, color: COL.fg, stroke: COL.soft, ls: 0.6, alpha: o.cause ? 1 : pr(u, 0.2, 0.4) });
      counters(u);
      title(o.kicker, o.headline, u, ANSWER + 0.6, undefined, { y: 750 });
    },
  };
  return libScene(raw, o, 0.8);
});

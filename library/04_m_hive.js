/* ===== LIB.hive: "the hive" (platform / solution) =====
   Source: soc-platform-deck.html, S_HIVE (40_modules.js, v4.15; embedded there as S_HIVE_EMB on its own engine copy).
   Message:   dozens of use cases (modules) stand on one data lake. You switch on what you need; every other module is
              already in the catalogue and switches on later on the same lake, with no new pipeline and no new console.
   Device:    a honeycomb of hexagonal module cells on a glowing glass plate. A cell is dormant (flush, slate, dim tile)
              until it switches on: light runs along the seam from a lit neighbour, a column rises from the lake, the cell
              springs up as a prism (wind-up: the plate under the district brightens in the family hue). Icons on every cell.
   Table:     ONE cell table (fams / core) drives the cells, the counter, every callout list and LABELS, so the words on
              screen always match the lit cells. The counter is the table's size (lake + core + module cells), never typed.
   Beats:     the lake (push in, then a gentle pull back while the six ring-1 core cells and the three platform services
              rise); HOLD 1 core. Pull back and crane up to the whole catalogue; day-one cells switch on; HOLD 2 dayone.
              Then one dolly per item, one way round the hive, a family pair switching on as the camera arrives:
              HOLD 3 detect, HOLD 4 cloud, HOLD 5 risk, HOLD 6 data, HOLD 7 ai (the slowest move, the pull back to the
              whole hive; the counter completes), HOLD 8 reach (coverage runs OUTWARD from the lit hive to four districts).
   Timing:    each hold lands 3 s after its headline has typed (the hold times follow the headlines' word counts).
              Default words: 63.15 s, 8 holds. Callouts are laid out once per hold from the hold camera, >= 30 px
              clear of every lit cell, of each other and of the chrome.
   Colour:    the core, the lake, the seam runs and the estate are the platform: the theme's brand (COL.teal, BRH shades).
              The ten families keep their own graded hues (a categorical palette: a/b = the graded top, hue = the accent);
              a family whose hue falls within 20 degrees of the brand's takes a spare hue instead, the one that reads
              farthest from the core and from its neighbours (under ember and magma, Exposure takes the teal and Threat
              intelligence a lime; under glacier and triad, Data security takes a coral). Under emerald the original rule
              stands (emerald is frozen to the pixel): no spare fits there, so Data security's green stays beside the core.
   Holds: 8 (core, dayone, detect, cloud, risk, data, ai, reach). Entry: the original 0.9 s cross-dissolve from prev.
   opts: kicker, headlines [8], core [9 x [label, icon, [wrapped lines]]] (six ring-1 cells, then three platform services),
         fams [10 x { name, cells: [[label, icon, dayOne (1|0), shortLabel?], ...], a?, b?, hue? }] (five pairs in visiting
         order: fams 0+1 at hold 3, 2+3 at hold 4 ...; 27 to 51 module cells in all, or the plate cannot be grown; a
         family's callout lists its cells in <= 3 lines of <= 44 characters, using shortLabel where needed, else it throws),
         lake (the well's label), counter (the counter's caption), today (the day-one callout's name),
         ready { name, facts [<= 3] } (the callout on a dormant district at hold 2), districts [4 x { name, key }] (hold 8)
   Exports: T (timing: H1..H8, L, TT, G0, GEND, TFA, TFB, TD, CAT1, EST0), ITEM_IDS, LABELS (the words per item), NCELL,
            CELLS, FCELLS, KV (camera keys), camAt(u), layout(item).
   Cut it into deck items without changing a frame:
       const S = LIB.hive(); splitScene(S, S.marks.slice(0, -1), S.ITEM_IDS)   // 'core', 'dayone', 'detect', ... 'reach'
   Usage: LIB.hive({ headlines: ['One data lake at the core.', ...], districts: [{ name: 'Plants', key: 'server' }, ...] }) */
libModule('hive', {
  name: 'The hive', category: 'platform', proves: 'A modular platform: dozens of use cases switch on, one by one, on one data lake',
  best: 'Platform modules, licences and capabilities: start with what you need, add use cases (not tools) on the same data, no new pipeline or console',
  opts: { kicker: 'small line over each headline', headlines: '8 headlines, one per hold (the holds follow their length)',
          core: '9 core cells [label, icon, [lines]]: six ring-1 cells, then three platform services',
          fams: '10 families (5 pairs, visiting order) { name, cells: [[label, icon, dayOne, short?]] }: 27 to 51 cells in all',
          lake: 'the data lake\'s label', counter: 'the counter\'s caption', today: 'the day-one callout\'s name',
          ready: 'the dormant-district callout { name, facts }', districts: '4 estate districts { name, key } (hold 8)' },
}, (opts) => {
  const DEF_HEADS = ['One data lake at the core.', 'Start with what you need.', 'Add use cases, not tools.', 'From code to runtime.', 'Risk, compliance and IT. Same lake.', 'Protect the data. Secure the inbox.', 'One lake. Every use case.', 'Every site. Every team. One platform.'];
  const o = Object.assign({ id: 'hive', kicker: 'The platform · Modular by design', headlines: DEF_HEADS, lake: 'Data lake', counter: 'Use cases switched on',
    today: 'Switched on today', ready: { name: 'Ready when you are', facts: ['Same data lake, same console', 'No new pipeline'] },
    districts: [{ name: 'Data centres', key: 'server' }, { name: 'Cloud', key: 'cloud' }, { name: 'Remote sites', key: 'store' }, { name: 'Distributed teams', key: 'person' }] }, opts);
  // ---------- timing ----------
  const rd = (t0, words, lines = 1) => Math.round((t0 + 0.1 + 0.12 * (lines - 1) + 0.7 + 0.055 * (words - 1) + 3.0) * 100) / 100;   // a title at t0 is read 3 s after it is done
  const wc = s => s.split(' ').length;
  const HEADS = Array.from({ length: 8 }, (_, i) => String((o.headlines && o.headlines[i]) || DEF_HEADS[i]));
  const HAND = 0.9, PUSH1 = 2.2, WIND = 2.2, CORE0 = 3.5, CSTEP = 0.15, WU = 0.6, DIMT = CORE0 - 0.8;
  const TT = [], HOLDS = [], G0 = [], GEND = [], TFA = [], TFB = [];
  TT[0] = 5.3; HOLDS[0] = rd(TT[0], wc(HEADS[0]));
  const WAVE0 = HOLDS[0] + 0.4, TD = WAVE0 + 1.3, CAT1 = HOLDS[0] + 3.0;
  TT[1] = TD + 1.6; HOLDS[1] = rd(TT[1], wc(HEADS[1]));
  for (let p = 0; p < 5; p++) {                                // items 3..7: one dolly each, the pair switching on as the camera arrives
    const i = p + 2; G0[p] = HOLDS[i - 1] + 0.5; GEND[p] = G0[p] + (p === 4 ? 4.4 : 2.4);
    TFA[p] = G0[p] + (p === 4 ? 1.0 : 0.6); TFB[p] = TFA[p] + (p === 4 ? 1.0 : 0.8);
    TT[i] = GEND[p] + 0.2; HOLDS[i] = rd(TT[i], wc(HEADS[i]));
  }
  const EST0 = HOLDS[6] + 0.5; TT[7] = EST0 + 4.2; HOLDS[7] = rd(TT[7], wc(HEADS[7]));
  const L = HOLDS[7];
  const [H1, H2, H3, H4, H5, H6, H7, H8] = HOLDS, [TT1, TT2, TT3, TT4, TT5, TT6, TT7, TT8] = TT;
  const flow = u => restClock(u, HOLDS, 1.6);                // idle motion eases to rest over 1.6 s before every hold
  let FLOW_U = 0;                                              // the REAL clock of the frame (set in draw): idle motion must rest at the hold even while the world's time settles
  const wu = u => settle(u, L, 1.6);                         // the world's clock settles into the last hold
  const KICK = o.kicker;

  // ---------- palette: the platform is the theme's brand (the lake, the core, the runs); the ten families keep graded hues ----------
  const TEAL = COL.teal, N1 = NEU('#1B231C'), DEEP = BRH('#0F4028'), DEEP2 = BRH('#16663E'), NAVY = NEU('#0D140E');
  // hue = the accent (callout bar, chips); a/b = the graded top (lighter at the edge facing the light, deeper at the far edge)
  const CORE_FAM = { id: 'core', name: 'Core platform', a: BRH('#2FDA84'), b: BRH('#2AD8AC'), hue: TEAL };
  // the cell table: [full label, icon key, day-one flag, optional short label for the callout lists]
  const DEF_FAMS = [
    { id: 'dr', name: 'Detection and response', a: '#4FB3F8', b: '#5C86F0', hue: '#3FA9F5', cells: [['EDR', 'edr', 1], ['Endpoint protection', 'epp', 1], ['NDR', 'ndr', 1], ['ITDR', 'identity', 1], ['CDR', 'cloud', 1], ['Forensics', 'forensic'], ['Decoy accounts', 'decoy'], ['File integrity', 'file']] },
    { id: 'ti', name: 'Threat intelligence', a: '#EDBF98', b: '#D49A86', hue: '#E2AE84', cells: [['Threat intel management', 'intel', 1, 'Threat intel'], ['Curated intelligence', 'flag', 1], ['Additional intel feeds', 'feed', 0, 'Intel feeds'], ['CTI playbooks', 'ctipb']] },
    { id: 'cl', name: 'Cloud security', a: '#6C93F7', b: '#5578E8', hue: '#7A90F8', cells: [['Cloud posture', 'cloud'], ['Cloud entitlements', 'key'], ['Workload protection', 'cube'], ['Kubernetes security', 'k8s']] },
    { id: 'ap', name: 'Application security', a: '#D0BAFD', b: '#B094F5', hue: '#A08BF5', cells: [['Application security posture', 'code', 0, 'AppSec posture'], ['Code security', 'branch'], ['Web app and API security', 'waf', 0, 'Web app and API'], ['Agentless workload scanning', 'scan', 0, 'Agentless scanning'], ['CI/CD pipeline security', 'pipeline', 0, 'CI/CD pipeline']] },
    { id: 'ex', name: 'Exposure, risk and compliance', a: '#F0D26A', b: '#D9B13C', hue: '#E8C64E', cells: [['Exposure management', 'exposure'], ['Attack surface management', 'radar', 0, 'Attack surface'], ['Vulnerability management', 'vuln'], ['Compliance posture', 'audit'], ['Remediation playbooks', 'wrench', 0, 'Remediation']] },
    { id: 'it', name: 'IT operations', a: '#CDEB72', b: '#A3DC62', hue: '#B7E056', cells: [['Asset management', 'server'], ['IT health metrics', 'pulse'], ['Hygiene playbooks', 'check']] },
    { id: 'da', name: 'Data security', a: '#34C98E', b: '#1E9A8A', hue: '#2EBE86', cells: [['Data classification', 'tag'], ['Data security posture', 'datalake'], ['Access governance', 'lock'], ['Data detection and response', 'shield', 0, 'Data detection'], ['Endpoint DLP', 'dlp']] },
    { id: 'em', name: 'Email security', a: '#F4ECE0', b: '#D8CBB8', hue: '#EDE2D0', cells: [['Email security', 'email']] },
    { id: 'as', name: 'AI security', a: '#F48DC8', b: '#D870B0', hue: '#EE82C6', cells: [['Shadow AI', 'shadow', 1], ['AI detection and response', 'aiedr', 0, 'AI detection'], ['AI supply chain security', 'aichain', 0, 'AI supply chain'], ['AI runtime security', 'aishield', 0, 'AI runtime'], ['AI security posture', 'aipost', 0, 'AI posture']] },
    { id: 'ag', name: 'AI agents', a: '#8E63EE', b: '#6F44DA', hue: '#A27BF2', cells: [['AI assistant', 'chat', 1], ['Autonomous agents', 'agent'], ['Custom agents', 'agentcfg']] },
  ];
  if (o.fams && o.fams.length !== DEF_FAMS.length) throw new Error('hive: fams needs ' + DEF_FAMS.length + ' families (five pairs)');
  const FAMS = DEF_FAMS.map((F, i) => Object.assign({}, F, o.fams ? o.fams[i] : {}, { id: F.id }));
  const PAIRS = [[0, 1], [2, 3], [4, 5], [6, 7], [8, 9]];       // the pairs share a hold, in the order the film visits them
  // a family hue that would read as the brand (the platform: within 20 degrees of its hue, and not a near-white) moves to a
  // spare hue. Under emerald the original rule stands, unchanged to the pixel (the default theme is frozen; no spare fits
  // there, so Data security keeps its green beside the green core). In every other theme the family most like the core goes
  // first and takes the spare (a lime, the reference's teal, a coral) that reads farthest from the core and from the
  // families lit beside it (its pair and both neighbouring pairs): at least 25 from the core and 12 from each of them
  // (CIEDE2000, DE00, on the lit top and the accent). Gold and saffron: Exposure takes the teal and Threat intelligence the
  // lime; turquoise and the triad's green: Data security takes the coral.
  const hueSat = h => { const [r, g, b] = hex(h).map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (!d) return [0, 0];
    const H = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(H * 60 + 360) % 360, d / (1 - Math.abs(mx + mn - 1))]; };
  const hueD = (x, y) => { const d = Math.abs(x - y) % 360; return Math.min(d, 360 - d); };
  const BH = hueSat(TEAL)[0], SPARE = [{ a: '#2FDACB', b: '#2AA9D8', hue: '#1FD1C1' }, { a: '#F7A783', b: '#E2805E', hue: '#F2936E' }];
  const brandLike = F => { const [h, s] = hueSat(F.hue); return s >= 0.35 && hueD(h, BH) < 20; };
  if (THEME_ID === 'emerald') FAMS.forEach(F => { if (!brandLike(F)) return;
    const sp_ = SPARE.find(q => hueD(hueSat(q.hue)[0], BH) >= 30 && FAMS.every(G => G === F || hueD(hueSat(G.hue)[0], hueSat(q.hue)[0]) >= 15)); if (sp_) Object.assign(F, sp_); });
  else {
    const look = F => [F.a, F.hue], gap = (F, G) => Math.min(...look(F).flatMap(x => look(G).map(y => DE00(x, y))));
    const near = i => { const p = PAIRS.findIndex(q => q.includes(i)), n = PAIRS.length; return [p, (p + 1) % n, (p + n - 1) % n].flatMap(q => PAIRS[q]).filter(j => j !== i); };
    const pale = h => { const v = hex(h); return Math.max(...v) + Math.min(...v) > 408; };   // HSL lightness above 0.8: never reads as a brand
    FAMS.map((F, i) => i).filter(i => brandLike(FAMS[i]) && !pale(FAMS[i].hue)).sort((i, j) => gap(FAMS[i], CORE_FAM) - gap(FAMS[j], CORE_FAM)).forEach(i => {
      let best = null, bs = 12;
      for (const q of [{ a: '#9BE27E', b: '#5DC46A', hue: '#7BD35F' }].concat(SPARE)) { if (FAMS.some(G => G.hue === q.hue)) continue;
        const dc = gap(q, CORE_FAM), sc = Math.min(dc, ...near(i).map(j => gap(q, FAMS[j]))); if (dc >= 25 && sc >= bs) { bs = sc; best = q; } }
      if (best) Object.assign(FAMS[i], best); });
  }
  // the core: ring 1 (six) and the three platform services (a contiguous arc of ring 2). [label, icon, wrapped lines]
  const CORE = o.core || [['SIEM', 'siem', ['SIEM']], ['Analytics and UEBA', 'ueba', ['Analytics', 'and UEBA']], ['Automation and playbooks', 'soar', ['Automation and', 'playbooks']],
    ['Case management', 'case', ['Case', 'management']], ['Threat hunting', 'query', ['Threat', 'hunting']], ['Dashboards and reporting', 'chart', ['Dashboards', 'and reporting']],
    ['Data federation', 'fed', ['Data', 'federation']], ['Event forwarding', 'fwd', ['Event', 'forwarding']], ['Multi-tenancy', 'tenant', ['Multi-tenancy']]];
  if (CORE.length !== 9) throw new Error('hive: core needs 9 cells (six ring-1 cells, then three platform services)');
  const NCORE_RING1 = 6;

  // ---------- new glyphs: 24-unit grid, one stroke weight, round caps, no fills ----------
  const k8sD = (() => { const P = k => [12 + 9.2 * Math.cos(-Math.PI / 2 + k * TAU / 7), 12 + 9.2 * Math.sin(-Math.PI / 2 + k * TAU / 7)], Q = k => [12 + 3.4 * Math.cos(-Math.PI / 2 + k * TAU / 7), 12 + 3.4 * Math.sin(-Math.PI / 2 + k * TAU / 7)], f = v => v.map(x => x.toFixed(2)).join(' ');
    let d = ''; for (let k = 0; k < 7; k++) d += (k ? 'L' : 'M') + f(P(k)); d += 'z'; for (let k = 0; k < 7; k++) d += ' M' + f(Q(k)) + 'L' + f(P(k)); return d + ' M12 9.4a2.6 2.6 0 1 0 0 5.2 2.6 2.6 0 0 0 0-5.2z'; })();
  const NEW_ICONS = {
    chart: 'M3.5 3.5v17h17 M7.5 16v-4 M12 16V8 M16.5 16v-6.5',
    decoy: 'M12 3.2a3.6 3.6 0 1 0 0 7.2 3.6 3.6 0 0 0 0-7.2z M4.5 20.8c.7-3.4 3.3-5.6 6.5-6.2 M15 14.8v4.2a2.6 2.6 0 0 0 5.2 0v-1 M18.4 16.4l1.9 1.6 1.9-1.6',
    flag: 'M5.5 21V3.5 M5.5 4.5h12.5l-2.8 4 2.8 4H5.5',
    feed: 'M5.2 17.4a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4z M4 11.2a8.8 8.8 0 0 1 8.8 8.8 M4 4.6A15.4 15.4 0 0 1 19.4 20',
    key: 'M15.6 3.4a5.1 5.1 0 1 1 0 10.2 5.1 5.1 0 0 1 0-10.2z M12.2 12.6L3.6 20.6 M6.4 17.9l2.3 2.3 M9 15.5l1.9 1.9',
    k8s: k8sD,
    scan: 'M4 8.5V5a1 1 0 0 1 1-1h3.5 M15.5 4H19a1 1 0 0 1 1 1v3.5 M20 15.5V19a1 1 0 0 1-1 1h-3.5 M8.5 20H5a1 1 0 0 1-1-1v-3.5 M3.5 12h17',
    tag: 'M3.5 12.2V4.5h7.7l9.3 9.3a1.4 1.4 0 0 1 0 2l-5.7 5.7a1.4 1.4 0 0 1-2 0z M8 8.5h.01',
    pulse: 'M2.5 12.5h4l2.4-6.5 4 12 2.6-5.5h6',
    spark: 'M11 3l1.9 5.4 5.4 1.9-5.4 1.9L11 17.6l-1.9-5.4-5.4-1.9 5.4-1.9z M18.5 15.5v5 M16 18h5',
    aishield: 'M12 2.8l7.5 3v5.4c0 4.6-3.2 8.3-7.5 10-4.3-1.7-7.5-5.4-7.5-10V5.8z M12 8.2l1.3 3.1 3.1 1.3-3.1 1.3L12 17l-1.3-3.1-3.1-1.3 3.1-1.3z',
    aiedr: 'M3 4.5h18a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-10a1 1 0 0 1 1-1z M9 20.5h6 M12 16.5v4 M12 6.6l1.2 2.9 2.9 1.2-2.9 1.2L12 14.8l-1.2-2.9-2.9-1.2 2.9-1.2z',
    store: 'M3.5 9.5l1.7-5h13.6l1.7 5 M3.5 9.5a2.8 2.8 0 0 0 5.5 0 2.8 2.8 0 0 0 6 0 2.8 2.8 0 0 0 5.5 0 M5 12.2V20.5h14V12.2 M10 20.5v-5h4v5',
    // v4.14: endpoint protection, platform services, CTI playbooks, pipeline, shadow AI, AI supply chain, custom agents
    epp: 'M5 5.5h14v9.5H5z M3 18.5h18 M12 7.6l2.9 1.1v2.1c0 1.7-1.3 2.9-2.9 3.4-1.6-.5-2.9-1.7-2.9-3.4V8.7z',
    fed: 'M12 3.3a3 3 0 1 0 0 6 3 3 0 0 0 0-6z M3.5 15.5h6v5h-6z M14.5 15.5h6v5h-6z M12 9.3v3.2 M6.5 15.5v-3h11v3',
    fwd: 'M3.5 6.5h10v11h-10z M13.5 12h7 M17.5 8.5l3.5 3.5-3.5 3.5 M7 10.5h3.5 M7 13.5h3.5',
    tenant: 'M4 4h6.5v6.5H4z M13.5 4H20v6.5h-6.5z M4 13.5h6.5V20H4z M13.5 13.5H20V20h-6.5z',
    ctipb: 'M5 3.5v17 M5 4.5h8.5l-2.4 3.7 2.4 3.7H5 M14.5 14.5l6 3.5-6 3.5z',
    pipeline: 'M3 12a4.5 4.5 0 0 1 8-2.8L13 12l2 2.8a4.5 4.5 0 1 0 0-5.6L13 12l-2 2.8A4.5 4.5 0 0 1 3 12z',
    shadow: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z M12 9.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6z',
    aichain: 'M10 14a3.5 3.5 0 0 0 5 0l3-3a3.5 3.5 0 0 0-5-5l-1 1 M14 10a3.5 3.5 0 0 0-5 0l-3 3a3.5 3.5 0 0 0 5 5l1-1',
    agentcfg: 'M7 7h10v10H7z M10 3.5V7 M14 3.5V7 M10 17v3.5 M14 17v3.5 M3.5 10H7 M3.5 14H7 M17 10h3.5 M17 14h3.5 M9.8 10.6h4.4 M9.8 13.4h4.4',
    // v4.15: AI security posture (a scan frame round an AI spark: not the plain scan glyph, not the shield)
    aipost: 'M4 8.5V5a1 1 0 0 1 1-1h3.5 M15.5 4H19a1 1 0 0 1 1 1v3.5 M20 15.5V19a1 1 0 0 1-1 1h-3.5 M8.5 20H5a1 1 0 0 1-1-1v-3.5 M12 7.6l1.4 3.2 3.2 1.4-3.2 1.4L12 16.8l-1.4-3.2-3.2-1.4 3.2-1.4z',
  };
  for (const k in NEW_ICONS) if (!ICON_D[k]) ICON_D[k] = NEW_ICONS[k];   // add the hive's glyphs; never replace an engine glyph

  // ---------- geometry: x right, y down (the plate top is y = 0, cells rise to negative y), z forward ----------
  const SQ3 = Math.sqrt(3), S = 3.2, DR = 0.9 * S;
  const DIRS = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];
  const hx = (q, r) => SQ3 * S * (q + r / 2), hz = r => 1.5 * S * r;
  const ringList = n => { if (!n) return [[0, 0]]; const o = []; let q = -n, r = n; for (let i = 0; i < 6; i++) for (let j = 0; j < n; j++) { o.push([q, r]); q += DIRS[i][0]; r += DIRS[i][1]; } return o; };
  const NR = 5, SLOTS = [], SMAP = {};                          // rings 0-4 hold the hive, ring 5 is the faint room to grow (ring 6 was drawn at 0.3 alpha and cost 36 strokes for nothing)
  for (let n = 0; n <= NR; n++) for (const [q, r] of ringList(n)) { const x = hx(q, r), z = hz(r), s = { q, r, ring: n, x, z, phi: Math.atan2(x, -z), own: -2, i: SLOTS.length }; SLOTS.push(s); SMAP[q + ',' + r] = s; }
  const nbrs = s => DIRS.map(([dq, dr]) => SMAP[(s.q + dq) + ',' + (s.r + dr)]).filter(Boolean);
  const angd = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return Math.abs(d); };
  const nrm = a => ((a % TAU) + TAU) % TAU;
  // the platform services: three contiguous ring-2 slots (a deliberate arc) beside the core, centred on ARC_PHI
  const ARC_PHI = -2.15;                                       // the platform services sit back-left of the first view; the first pair then starts where the core view's camera looks from
  const ring2 = SLOTS.filter(s => s.ring === 2).sort((a, b) => a.phi - b.phi);
  const arcC = ring2.reduce((b, s, i) => (angd(s.phi, ARC_PHI) < angd(ring2[b].phi, ARC_PHI) ? i : b), 0);
  const ARC = [-1, 0, 1].map(k => ring2[(arcC + k + ring2.length) % ring2.length]);
  ARC.forEach(s => { s.own = -1; });
  // region growth: pair-aware. One seed per family (siblings side by side), rings 2 and 3 fill completely before ring 4 is touched
  const QUOTA = FAMS.map(f => f.cells.length), NF = FAMS.length, PSIZE = PAIRS.map(([a, b]) => QUOTA[a] + QUOTA[b]), PSTART = ARC_PHI + 0.75;
  const NMOD = QUOTA.reduce((a, b) => a + b, 0), PPSI = PAIRS.map((_, p) => PSTART + (PSIZE.slice(0, p).reduce((a, b) => a + b, 0) + PSIZE[p] / 2) / NMOD * TAU);      // the pairs' azimuths share the ring in proportion to their cell counts
  function grow(attempt) {
    const own = new Map(), reg = FAMS.map(() => []), used = new Set(ARC.map(s => s.i));
    const free = s => !used.has(s.i) && s.ring >= 2 && s.ring <= 4;
    for (let p = 0; p < PAIRS.length; p++) {
      const [fa, fb] = PAIRS[p], psi = PPSI[p] + 0.3 * (hs(attempt, p * 3 + 1) - 0.5);
      let best = null, bd = 9; for (const s of SLOTS) { if (!free(s) || s.ring > 3) continue; const d = angd(s.phi, psi - 0.22) + 0.3 * (s.ring - 2) + 0.12 * hs(attempt * 3 + p, s.i); if (d < bd) { bd = d; best = s; } }
      used.add(best.i); own.set(best.i, fa); reg[fa].push(best);
      let b2 = null; bd = 9; for (const s of nbrs(best)) { if (!free(s) || s.ring > 3) continue; const d = angd(s.phi, psi + 0.22) + 0.3 * (s.ring - 2) + 0.12 * hs(attempt * 5 + p, s.i); if (d < bd) { bd = d; b2 = s; } }
      if (!b2) return null; used.add(b2.i); own.set(b2.i, fb); reg[fb].push(b2);
    }
    const cen = r => [r.reduce((a, s) => a + s.x, 0) / r.length, r.reduce((a, s) => a + s.z, 0) / r.length];
    const pairOf = i => PAIRS.findIndex(pp => pp.indexOf(i) >= 0);
    const step = (i, maxRing) => {
      const cand = []; for (const s of reg[i]) for (const n of nbrs(s)) if (free(n) && n.ring <= maxRing && cand.indexOf(n) < 0) cand.push(n);
      if (!cand.length) return false;
      const p = pairOf(i), pr_ = reg[PAIRS[p][0]].concat(reg[PAIRS[p][1]]), cc = cen(reg[i]), pc = cen(pr_);
      const sc = n => Math.hypot(n.x - cc[0], n.z - cc[1]) + 0.35 * Math.hypot(n.x - pc[0], n.z - pc[1]) + 3.6 * hs(attempt * 7.3 + i, n.i * 1.7);
      cand.sort((a, b) => sc(a) - sc(b)); const n = cand[0]; used.add(n.i); own.set(n.i, i); reg[i].push(n); return true;
    };
    const full23 = () => !SLOTS.some(s => free(s) && s.ring <= 3);
    let guard = 0;
    while (!full23() && guard++ < 300) { let any = false; for (let i = 0; i < NF; i++) if (reg[i].length < QUOTA[i]) any = step(i, 3) || any; if (!any) return null; }
    guard = 0; while (reg.some((r, i) => r.length < QUOTA[i]) && guard++ < 300) { let any = false; for (let i = 0; i < NF; i++) if (reg[i].length < QUOTA[i]) any = step(i, 4) || any; if (!any) return null; }
    if (reg.some((r, i) => r.length !== QUOTA[i]) || !full23()) return null;
    const conn = r => { const seen = new Set([r[0].i]), q = [r[0]]; while (q.length) { const s = q.pop(); for (const n of nbrs(s)) if (!seen.has(n.i) && own.get(n.i) === own.get(r[0].i)) { seen.add(n.i); q.push(n); } } return seen.size === r.length; };
    if (!reg.every(conn)) return null;
    for (const [a, b] of PAIRS) if (!reg[a].some(s => nbrs(s).some(n => own.get(n.i) === b))) return null;      // siblings touch
    // the pairs run one way round, in visiting order (pair centroid azimuths increase from the first pair's)
    const az = PAIRS.map(([a, b]) => { const c = cen(reg[a].concat(reg[b])); return nrm(Math.atan2(c[0], -c[1]) - PSTART); });
    for (let p = 1; p < az.length; p++) if (az[p] <= az[p - 1] + 0.25) return null;
    let score = 0; reg.forEach(r => { const c = cen(r); r.forEach(s => { score += (s.x - c[0]) ** 2 + (s.z - c[1]) ** 2; }); });
    PAIRS.forEach(([a, b]) => { const r = reg[a].concat(reg[b]), c = cen(r); r.forEach(s => { score += 0.5 * ((s.x - c[0]) ** 2 + (s.z - c[1]) ** 2); }); });
    return { own, reg, score };
  }
  let REG = null; for (let a = 0; a < 1500; a++) { const g = grow(a); if (g && (!REG || g.score < REG.score)) REG = g; }
  if (!REG) throw new Error('hive: region growth failed');
  REG.own.forEach((f, i) => { SLOTS[i].own = f; });

  // the cells: ring-1 core cells (clockwise from the left), the three platform services (clockwise), then the family cells
  const CELLS = [];
  const ring1 = SLOTS.filter(s => s.ring === 1).sort((a, b) => ((-a.phi + 2.4 + 8 * TAU) % TAU) - ((-b.phi + 2.4 + 8 * TAU) % TAU));
  const arcSorted = ARC.slice().sort((a, b) => ((-a.phi + 2.4 + 8 * TAU) % TAU) - ((-b.phi + 2.4 + 8 * TAU) % TAU));
  ring1.concat(arcSorted).forEach((s, k) => CELLS.push({ core: true, f: -1, name: CORE[k][0], icon: CORE[k][1], lines: CORE[k][2], short: CORE[k][0], x: s.x, z: s.z, ring: s.ring, H: 2.2, k, slot: s, fam: CORE_FAM, day: true, svc: k >= NCORE_RING1 }));
  FAMS.forEach((F, fi) => {
    const seed = REG.reg[fi][0], sl = REG.reg[fi].slice().sort((a, b) => a.ring - b.ring || angd(a.phi, seed.phi) - angd(b.phi, seed.phi) || a.i - b.i);
    sl.forEach((s, k) => { const e = F.cells[k]; CELLS.push({ core: false, f: fi, name: e[0], icon: e[1], day: !!e[2], short: e[3] || e[0], x: s.x, z: s.z, ring: s.ring, H: 1.6 + 0.3 * (hs(s.i, 5.1) - 0.5), k, slot: s, fam: F }); });
  });
  CELLS.forEach(C => { C.slot.cell = C; });
  // the neighbour each side face looks at (a side that faces a landed neighbour at least as tall is hidden by it: not drawn)
  CELLS.forEach(C => { C.sideN = Array.from({ length: 6 }, (_, k) => { const am = Math.PI / 2 + (k + 0.5) * Math.PI / 3, nx = Math.cos(am), nz = Math.sin(am); let best = null, bd = -1; for (const n of nbrs(C.slot)) { if (!n.cell) continue; const dx = n.x - C.x, dz = n.z - C.z, d = (dx * nx + dz * nz) / Math.hypot(dx, dz); if (d > bd) { bd = d; best = n.cell; } } return bd > 0.9 ? best : null; }); });
  SLOTS[0].well = true;
  const FCELLS = FAMS.map((F, fi) => CELLS.filter(C => C.f === fi)), CORECELLS = CELLS.filter(C => C.core), NCELL = CELLS.length + 1;          // + the well: the data lake is a use case too
  if (NCELL !== 1 + CORE.length + NMOD || FCELLS.some((r, i) => r.length !== QUOTA[i]) || CORECELLS.length !== CORE.length) throw new Error('hive: the cell table does not add up');       // the counter is the table's size: the number is never typed
  const cenOf = r => [r.reduce((a, C) => a + C.x, 0) / r.length, r.reduce((a, C) => a + C.z, 0) / r.length];
  const CEN = FCELLS.map(cenOf), PCEN = PAIRS.map(([a, b]) => cenOf(FCELLS[a].concat(FCELLS[b])));
  // switch-on times: the core, then the day-one set, then one pair per item (family A, then B)
  CORECELLS.forEach((C, k) => { C.t = CORE0 + CSTEP * k; });
  const TFAM = FAMS.map(() => 0); PAIRS.forEach(([a, b], p) => { TFAM[a] = TFA[p]; TFAM[b] = TFB[p]; });
  let nd = 0; FAMS.forEach((F, fi) => { let n = 0; FCELLS[fi].forEach(C => { if (C.day) C.t = TD + WU + 0.1 * (nd++); else C.t = TFAM[fi] + WU + 0.07 * (n++); }); });
  const FWIND = fi => (FCELLS[fi].some(C => C.day) ? [TD, TFAM[fi]] : [TFAM[fi]]);   // when each family's plate brightens (wind-up starts)
  // ---------- the camera ----------
  const K0 = { t: [0.2, -8.1, 0], d: 38, p: 0.12, y: 0.16, f: 1150 };        // the tower's final key, re-targeted: the well centre lands where the tower base centre was
  // move a key's target in the ground plane so a world point lands at the given screen position
  function frame(k, wp, sx, sy) {
    k = Object.assign({}, k, { t: k.t.slice() });
    for (let it = 0; it < 12; it++) {
      const p = orbitCam(k).P(wp); if (!p) break; const ex = sx - p[0], ey = sy - p[1]; if (Math.abs(ex) + Math.abs(ey) < 0.2) break;
      const tx = k.t.slice(); tx[0] += 0.25; const pz = k.t.slice(); pz[2] += 0.25;
      const a = orbitCam(Object.assign({}, k, { t: tx })).P(wp), b = orbitCam(Object.assign({}, k, { t: pz })).P(wp);
      const j11 = (a[0] - p[0]) / 0.25, j21 = (a[1] - p[1]) / 0.25, j12 = (b[0] - p[0]) / 0.25, j22 = (b[1] - p[1]) / 0.25, det = j11 * j22 - j12 * j21 || 1e-6;
      k.t[0] += (ex * j22 - ey * j12) / det; k.t[2] += (ey * j11 - ex * j21) / det;
    }
    return k;
  }
  const KV = {};                                             // view keys (tuned on probes)
  const CC = cenOf(CORECELLS);                               // the core's centre of mass (the well plus the arc pull it off the well)
  KV.lake = frame({ t: [0, 0, 0], d: 24, p: 1.15, y: 0.16, f: 1150 }, [0, 0, 0], 800, 470);
  KV.core = frame({ t: [0, -1, 0], d: 35, p: 0.9, y: 0.5, f: 1150 }, [CC[0], -1, CC[1]], 790, 510);
  // the camera goes one way round the hive: the pair azimuths are unwrapped from the first pair on (they increase with the visiting order), so the yaw only ever
  // decreases from the whole-plate view to the end of the film (core 0.5 > all > pair 1 > ... > pair 5 > the whole hive > the estate)
  const azOf = c_ => PSTART + nrm(Math.atan2(c_[0], -c_[1]) - PSTART);
  const YG = 0.7, YC = (1 - YG) * azOf(PCEN[2]);               // the camera's azimuth follows the pair's with a gain of 0.7: each pair is within about 50 degrees of facing the lens
  KV.pv = PCEN.map((c_, i) => frame({ t: [0, -0.8, 0], d: 66, p: 0.78, y: -(YG * azOf(c_) + YC), f: 1150 }, [c_[0] * 0.35, 0, c_[1] * 0.35], 790, 520));
  KV.all = frame({ t: [0, -1, 0], d: 60, p: 0.8, y: KV.pv[0].y + 0.43, f: 1150 }, [0, 0, 0], 860, 505);
  KV.fin = frame({ t: [0, -1, 0], d: 76, p: 0.85, y: KV.pv[4].y - 0.25, f: 1150 }, [0, 0, 0], 800, 468);       // v4.15: the hive sits 52 px higher so the fifth AI security cell (front of the hive) is not cut by the bottom edge
  KV.est = frame({ t: [0, -1, 0], d: 100, p: 1.0, y: KV.pv[4].y - 0.45, f: 1150 }, [0, 0, 0], 800, 545);
  // No distance creep after a move: every move eases (eio) into its hold view and stops, so the camera distance never turns round inside an item (v4.13's creep read as a pump)
  const creep = k => k;
  const endK = k => k, A_H2 = endK(KV.all), A_PV = KV.pv.map(endK), A_H7 = endK(KV.fin);          // the keys each move arrives at (and holds)
  const dolly = (A, B, u, a, b) => mixK(A, B, eio2(pr(u, a, b)));         // one move per item: a straight dolly between two hold views (no distance pumping)
  const EEND = TT8 - 0.4;
  function camK(u) {
    if (u < HAND) return K0;
    if (u < PUSH1) return mixK(K0, KV.lake, eio3(pr(u, HAND, PUSH1)));                                                    // push in and crane up: the one data set
    if (u < TT1 - 0.4) { const e = wind(pr(u, WIND, TT1 - 0.4), 0.05); return mixK(KV.lake, KV.core, e); }                  // a wind-up, then pull back and tilt down: what stands on the lake
    if (u < WAVE0) return creep(KV.core, u, TT1 - 0.4, H1);
    if (u < CAT1) return mixK(creep(KV.core, WAVE0, TT1 - 0.4, H1), KV.all, eio3(pr(u, WAVE0, CAT1)));                      // pull back and crane up: the whole catalogue
    if (u < G0[0]) return creep(KV.all, u, CAT1 + 0.6, H2);
    for (let p = 0; p < 5; p++) {
      const prevK = p === 0 ? A_H2 : (p < 4 ? A_PV[p - 1] : A_PV[3]), tgt = p < 4 ? KV.pv[p] : KV.fin;
      if (u < GEND[p]) return dolly(prevK, tgt, u, G0[p], GEND[p]);
      const nxt = p < 4 ? G0[p + 1] : EST0, H = HOLDS[p + 2];
      if (u < nxt) return creep(tgt, u, GEND[p], H);
    }
    if (u < EEND) return mixK(A_H7, KV.est, eio3(pr(u, EST0, EEND)));                                                       // crane up and pull back: the estate
    return KV.est;
  }

  // ---------- helpers ----------
  const spr = a => (a <= 0 ? 0 : 1 + (sp(a, 1.3, 0.55) - 1) * (1 - eio2(pr(a, 0.9, 1.5))));    // the harness spring, forced to settle exactly
  const hexPts = (x, z, R, y = 0) => Array.from({ length: 6 }, (_, k) => [x + R * Math.cos(Math.PI / 2 + k * Math.PI / 3), y, z + R * Math.sin(Math.PI / 2 + k * Math.PI / 3)]);
  const proj = (cm, pts) => { const o = pts.map(p => cm.P(p)); return o.every(ok3) ? o : null; };
  const REC = () => null;                                    // the reference deck's QA recorder hooks: off in the library
  // a flat radial glow on the ground plane: one gradient with a transform (not many translucent polygons)
  function floorGlow(cm, x, z, R, stops, a) {
    if (a <= 0.003) return; const O = cm.P([x, 0, z]), U = cm.P([x + R, 0, z]), V = cm.P([x, 0, z + R]); if (!ok3(O) || !ok3(U) || !ok3(V)) return;
    c.save(); planeXf(O, U, V); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); stops.forEach(([o, col, al]) => g.addColorStop(o, rgba(col, al))); ga(a); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore();
  }
  const poolOf = (F, al) => [[0, F.a, 0.5 * al], [0.45, F.b, 0.28 * al], [1, F.b, 0]];
  const cellOn = (C, u) => eo2(pr(u - C.t, 0.15, 0.7));
  const cellLanded = (C, u) => pr(u - C.t, 0.35, 0.7);

  // ---------- the lake well (the tower's strata, then sinking in) ----------
  const RS = 2.6, NS = 5, SYH = k => 0.98 - 0.48 * k, SINK = 1.4;
  const ring3 = (cm, R, y, col, lw, a, glow, a0 = 0, a1 = TAU) => { const P = []; for (let i = 0; i <= 64; i++) { const t = lp(a0, a1, i / 64); P.push([R * Math.sin(t), y, -R * Math.cos(t)]); } path3(cm, P, col, lw, a, glow); };
  const frontArcOf = R0 => { let best = 0, bz = 1e9; R0.forEach((p, i) => { if (p[2] < bz) { bz = p[2]; best = i; } }); const t = best / 32 * TAU; return [t - Math.PI / 2, t + Math.PI / 2]; };
  const sink = u => SINK * eio3(pr(u, 1.0, 2.5));
  const glowUp = u => pr(u, 1.2, 2.6);                       // the strata glow: the lake is the hero of this beat
  const wellPx = cm => { const o = cm.P([0, 0, 0]); return o ? RS * cm.f / o[2] : 0; };       // the well's radius on screen: far away it is drawn with fewer strata and particles
  function strata(cm, u, a, pass) {
    const far = wellPx(cm) < 60;
    const dy = sink(u), gl = glowUp(u), dim = 1 - 0.55 * Math.sin(Math.PI * pr(u, DIMT, DIMT + 0.6)) * (u < DIMT + 0.6 ? 1 : 0);   // the well dims 0.3 s before the core rises
    const RC = cm.__rims || (cm.__rims = []);                      // the rims are projected once per frame (both passes use them)
    for (let k = 0; k < NS; k++) {
      if (far && (k === 1 || k === 3)) continue;
      const y0 = SYH(k) + 0.2 + dy, y1 = SYH(k) - 0.2 + dy, rim = y => Array.from({ length: 32 }, (_, i) => cm.P([RS * Math.sin(i / 32 * TAU), y, -RS * Math.cos(i / 32 * TAU)]));
      const R0 = RC[2 * k] || (RC[2 * k] = rim(y0)), R1 = RC[2 * k + 1] || (RC[2 * k + 1] = rim(y1)); if (!R0.every(ok3) || !R1.every(ok3)) continue;
      if (pass === 0) { const H = hull(R0.concat(R1)); ga(a * (0.22 + 0.3 * gl) * dim); c.fillStyle = mix(BRH('#0F482C'), DEEP2, gl); poly(H); c.fill(); ga(a * (0.5 + 0.3 * gl) * dim); c.strokeStyle = BRH('#4FC088'); c.lineWidth = 1; poly(R1); c.stroke(); }
      else { const [a0, a1] = frontArcOf(R0); ring3(cm, RS, y0, mix(BRH('#7FE0B0'), BRH('#BFFFDF'), gl * 0.6), 1.2 + 0.6 * gl, a * (0.75 + 0.2 * gl) * dim, gl > 0.3 ? 2.6 : 0, a0, a1); ring3(cm, RS, y1, mix(BRH('#5FC692'), BRH('#9FEFC7'), gl * 0.6), 1 + 0.4 * gl, a * (0.45 + 0.3 * gl) * dim, 0, a0, a1); }
    }
  }
  const PCOL = ['#FFFFFF', TEAL].concat(FAMS.map(F => F.a));
  function lakeParticles(cm, u, a) {                          // every source's data in one lake: dots in all the family hues, drifting
    const w = FLOW_U, ya = SYH(NS - 1) - 0.2 + sink(u), yb = SYH(0) + 0.2 + sink(u);
    const NP = wellPx(cm) < 60 ? 40 : 100;
    for (let i = 0; i < NP; i++) {
      const ph = hs(i, 1) * TAU, r = RS * 0.88 * Math.sqrt(hs(i, 2)), th = hs(i, 3) * TAU + 0.22 * Math.sin(w * (0.25 + 0.3 * hs(i, 4)) + ph), rr = r * (0.9 + 0.1 * Math.sin(w * 0.4 + ph));
      const f = ((w * (0.035 + 0.03 * hs(i, 5)) + hs(i, 6)) % 1 + 1) % 1, y = lp(yb, ya - 0.5, f) + 0.1 * Math.sin(w * 0.8 + ph);
      const p = cm.P([rr * Math.sin(th), y, -rr * Math.cos(th)]); if (!ok3(p)) continue;
      const pr_ = cl(0.045 * cm.f / p[2], 1.1, 2.8); ga(a * (0.55 + 0.4 * hs(i, 7)) * Math.sin(Math.PI * f) ** 0.5); c.fillStyle = PCOL[i % PCOL.length]; c.fillRect(p[0] - pr_, p[1] - pr_, pr_ * 2, pr_ * 2);
    }
  }
  function well(cm, u, a, pass) {
    if (pass === 0) {
      const g = cl(glowUp(u)); floorGlow(cm, 0, 0, 4.6, [[0, TEAL, 0.55], [0.5, DEEP2, 0.3], [1, DEEP2, 0]], a * g);
      strata(cm, u, a, 0); return;
    }
    strata(cm, u, a, 1); lakeParticles(cm, u, a);
    const lip = pr(u, 1.4, 2.4); if (lip > 0) ring3(cm, RS, 0, BRH('#8FEFBF'), 1.6, a * lip * 0.9, 3, 0, TAU);       // the well's lip, on the plate
  }

  // ---------- the plate ----------
  const revealAt = s => (s.ring <= 1 ? 1.7 + 0.35 * s.ring : WAVE0 + 0.2 * (s.ring - 2));
  const SLOTA = s => pr(CURU, revealAt(s), revealAt(s) + (s.ring <= 1 ? 0.9 : 0.4));
  let CURU = 0;
  function plate(cm, u, a) {
    // the lake under everything, and the pools under the switched-on districts
    floorGlow(cm, 0, 0, 17, [[0, TEAL, 0.38], [0.45, DEEP2, 0.2], [0.8, DEEP, 0]], a * pr(u, 0.9, 2.2));
    FAMS.forEach((F, fi) => {
      let share = 0; FCELLS[fi].forEach(C => { share += cellOn(C, u); }); share /= FCELLS[fi].length;
      let wp = 0; FWIND(fi).forEach(t0 => { wp = Math.max(wp, pr(u, t0, t0 + 0.3) * (1 - pr(u, t0 + 0.3, t0 + 1.2))); });
      const al = Math.min(1, 0.22 * wp * 3 + 0.8 * share); if (al > 0.01) floorGlow(cm, CEN[fi][0], CEN[fi][1], 4.2 + 0.3 * FCELLS[fi].length, poolOf(F, 1), a * al);
    });
    // slots: a glass plate with bright hairlines near the core, fogging out (batched: one fill or stroke per alpha level)
    const fills = new Map(), lines = new Map(), pools = FAMS.map(() => new Map()), add = (m, key, P) => { let l = m.get(key); if (!l) m.set(key, l = []); l.push(P); };
    for (const s of SLOTS) {
      const v = SLOTA(s); if (v <= 0.01) continue;
      const P = proj(cm, hexPts(s.x, s.z, s.ring === 0 ? S * 0.97 : DR)); if (!P) continue;
      const rf = s.ring <= 1 ? 1 : s.ring <= 4 ? 0.85 : s.ring === 5 ? 0.5 : 0.3;
      if (s.ring <= 4 && !(s.cell && cellOn(s.cell, u) > 0.98 && v > 0.99)) add(fills, Math.round(v * 20), P);   // a lit cell covers its slot: no fill under it
      if (!s.cell) add(lines, (s.ring <= 4 ? 'a' : 'b') + Math.round(v * rf * 0.95 * 20), P);
      else if (s.cell.f >= 0) { const on = cellOn(s.cell, u); if (on > 0.02) { const Q = proj(cm, hexPts(s.x, s.z, DR * 1.2, 0)); if (Q) add(pools[s.cell.f], Math.round(on * 10), Q); } }
    }
    const trace = l => { c.beginPath(); l.forEach(P => { c.moveTo(P[0][0], P[0][1]); for (let i = 1; i < 6; i++) c.lineTo(P[i][0], P[i][1]); c.closePath(); }); };
    fills.forEach((l, k) => { ga(a * k / 20 * 0.82); c.fillStyle = N1; trace(l); c.fill(); });
    pools.forEach((m, fi) => m.forEach((l, k) => { ga(a * k / 10 * 0.2); c.fillStyle = FAMS[fi].b; trace(l); c.fill(); }));
    lines.forEach((l, k) => { ga(a * +k.slice(1) / 20); c.strokeStyle = k[0] === 'a' ? NEU('#7D877E') : NEU('#69736A'); c.lineWidth = 1; trace(l); c.stroke(); });
  }

  // ---------- seam runs (the ribbons): light runs along the seam between a lit neighbour and the cell that is switching on ----------
  // A run exists only between a cell and its parent (an already-lit neighbour), only on the seam they share, only for ~0.6 s before the cell
  // lands. So at any hold no ribbon is left over, and no ribbon ever reaches a dormant cell that is not about to light.
  const corner = (sl, k) => [sl.x + S * Math.cos(Math.PI / 2 + k * Math.PI / 3), sl.z + S * Math.sin(Math.PI / 2 + k * Math.PI / 3)];
  const sameP = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-6;
  const sharedEdge = (A, B) => { const ea = [], out = []; for (let k = 0; k < 6; k++) ea.push([corner(A, k), corner(A, (k + 1) % 6)]);
    for (let k = 0; k < 6; k++) { const q0 = corner(B, k), q1 = corner(B, (k + 1) % 6); for (const [p0, p1] of ea) if ((sameP(p0, q0) && sameP(p1, q1)) || (sameP(p0, q1) && sameP(p1, q0))) out.push([p0, p1]); }
    return out[0]; };
  const tOf = C => (C.well ? 0 : C.t);
  CELLS.forEach(C => {
    const cand = nbrs(C.slot).filter(n => (n.cell || n.well) && tOf(n.cell || n) < C.t).sort((p, q) => tOf(p.cell || p) - tOf(q.cell || q) || p.ring - q.ring);
    if (!cand.length) throw new Error('hive: a cell has no lit neighbour to run from: ' + C.name);
    C.par = cand[0]; const e = sharedEdge(C.slot, C.par); let [p0, p1] = e; if (Math.hypot(p1[0], p1[1]) < Math.hypot(p0[0], p0[1])) [p0, p1] = [p1, p0]; C.run = [p0, p1];
  });
  function runs(cm, u, a) {
    for (const C of CELLS) {
      const s = eio2(pr(u, C.t - 0.65, C.t - 0.12)), fade = 1 - pr(u, C.t - 0.02, C.t + 0.45); if (s <= 0.001 || fade <= 0.003) continue;
      const [p0, p1] = C.run, hd = [lp(p0[0], p1[0], s), lp(p0[1], p1[1], s)], tl = [lp(p0[0], p1[0], Math.max(0, s - 0.75)), lp(p0[1], p1[1], Math.max(0, s - 0.75))];
      const P = cm.P([tl[0], 0, tl[1]]), Q = cm.P([hd[0], 0, hd[1]]); if (!ok3(P) || !ok3(Q)) continue;
      const g = c.createLinearGradient(P[0], P[1], Q[0], Q[1]); g.addColorStop(0, rgba(TEAL, 0)); g.addColorStop(0.6, rgba(C.fam.a, 0.9)); g.addColorStop(1, rgba(mix(C.fam.a, '#FFFFFF', 0.6), 1));
      c.save(); c.lineCap = 'round'; c.strokeStyle = g; ga(a * fade * 0.35); c.lineWidth = 7; c.beginPath(); c.moveTo(P[0], P[1]); c.lineTo(Q[0], Q[1]); c.stroke(); ga(a * fade); c.lineWidth = 2.4; c.stroke(); c.restore();
      dot(Q[0], Q[1], 2.2, '#FFFFFF', a * fade, 2.4); const R = REC(); if (R) R.runs++;
    }
  }

  // product tiles are rendered once into small sprites (lazily, at run time: the top level stays DOM-free) and drawn scaled
  const SPR = new Map();
  function tileSprite(key, hue) {
    const k = THEME_ID + '|' + key + '|' + hue; let cv = SPR.get(k); if (cv) return cv;
    cv = document.createElement('canvas'); cv.width = cv.height = 96; const o = cv.getContext('2d', { willReadFrequently: true }), main = c, g0 = GA;
    c = o; GA = 1; try { iconTile(key, 48, 48, 80, hue, 1); } finally { c = main; GA = g0; }
    SPR.set(k, cv); return cv;
  }
  function tileAt(key, hue, x, y, s, a) {
    if (a <= 0.003) return; const cv = tileSprite(key, hue), q = s / 0.8333; ga(a); c.drawImage(cv, x - q / 2, y - q / 2, q, q);
  }
  // ---------- a cell ----------
  const MX = new Map(); const mixc = (a, b, u) => { const k = a + b + Math.round(u * 40); let v = MX.get(k); if (v === undefined) { v = mix(a, b, Math.round(u * 40) / 40); if (MX.size < 5000) MX.set(k, v); } return v; };
  const DORM_A = NEU('#222922'), DORM_B = NEU('#161D17'), DORM_M = NEU('#1D251E'), DORM_SIDE_L = NEU('#111711'), DORM_SIDE_R = NEU('#1B221C');
  const cellVis = (C, u) => { const t0 = C.core ? 1.8 : WAVE0 + 0.2 * (C.ring - 2); return pr(u, t0, t0 + 0.5); };
  // the cells stay flat until the camera has pulled back from the lake (a close-up of rising slabs read as bevelled blocks): the core waits for CORE0
  function cellDraw(cm, C, u, a) {
    const age = u - C.t, F = C.fam, on = cellOn(C, u), g = spr(age - 0.2), h = lp(0.12, C.H, g), vis = cellVis(C, u); if (vis <= 0.01) return;
    const T = proj(cm, hexPts(C.x, C.z, DR, -h)), B = proj(cm, hexPts(C.x, C.z, DR, 0)); if (!T || !B) return;
    const fa = a * vis;
    if (on < 0.001 && age < -0.1) {                                // dormant and flat: one flat top, one rim, the dim tile (the fast path: most cells for most of the film)
      ga(fa); c.fillStyle = DORM_M; poly(T); c.fill(); ga(fa * 0.38); c.strokeStyle = F.a; c.lineWidth = 1.2; poly(T); c.stroke();
      const ip = cm.P([C.x, -(h + (C.core ? 2.2 : 0.95)), C.z]); if (!ok3(ip)) return; const sz = cl(1.22 * cm.f / ip[2], 22, 40);
      if (!(ip[0] - sz / 2 < 488 && ip[1] + sz / 2 > 804) && ip[0] + sz / 2 < 1522) {      // a dormant tile never sits under the caption plate or the rail
        tileAt(C.icon, COL.fg, ip[0], ip[1], sz, fa * 0.55); const R0 = REC(); if (R0 && fa > 0.5) R0.tiles.push([ip[0] - sz / 2, ip[1] - sz / 2, ip[0] + sz / 2, ip[1] + sz / 2, 0]);
      }
      return { p: cm.P([C.x, -h, C.z]), ip, sz, T, B, on, h };
    }
    // a hex pulse on the plate as it lands
    const pl = pr(age, 0.5, 1.25); if (pl > 0 && pl < 1) { const P = proj(cm, hexPts(C.x, C.z, DR * (1 + 0.5 * eo2(pl)), 0)); if (P) { ga(fa * (1 - pl) * 0.9); c.strokeStyle = F.a; c.lineWidth = 1.6; poly(P); c.stroke(); } }
    // side faces: only the ones that face the camera; the left side is darker than the right
    for (let k = 0; k < 6; k++) {
      const am = Math.PI / 2 + (k + 0.5) * Math.PI / 3, nx = Math.cos(am), nz = Math.sin(am), mx = C.x + 0.866 * DR * nx, mz = C.z + 0.866 * DR * nz;
      if ((cm.pos[0] - mx) * nx + (cm.pos[2] - mz) * nz <= 0) continue;
      const SN = C.sideN[k]; if (SN && u > SN.t + 1.5 && u > C.t + 1.5 && SN.H >= C.H - 0.02) continue;      // hidden by its landed neighbour
      const lit = cl(0.5 + 0.5 * (Math.cos(cm.yaw) * nx - Math.sin(cm.yaw) * nz)), k2 = (k + 1) % 6;
      const col = mixc(mixc(DORM_SIDE_L, DORM_SIDE_R, lit), mixc(F.sb || (F.sb = mix(F.b, NAVY, 0.78)), F.sa || (F.sa = mix(F.a, NAVY, 0.5)), lit), on);
      ga(fa); c.fillStyle = col; c.beginPath(); c.moveTo(T[k][0], T[k][1]); c.lineTo(T[k2][0], T[k2][1]); c.lineTo(B[k2][0], B[k2][1]); c.lineTo(B[k][0], B[k][1]); c.closePath(); c.fill();
    }
    // the top: graded (lighter at the edge facing the light, deeper at the far edge), a glowing rim
    let y0 = 1e9, y1 = -1e9; for (const p of T) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    const gr = c.createLinearGradient(0, y1, 0, y0);
    gr.addColorStop(0, mixc(DORM_A, F.ta || (F.ta = mix(F.a, NAVY, 0.26)), on)); gr.addColorStop(1, mixc(DORM_B, F.tb || (F.tb = mix(F.b, NAVY, 0.55)), on));
    ga(fa); c.fillStyle = gr; poly(T); c.fill();
    { const halo = 0.22 * on * (1 - pr(age, 0.8, 1.8)); c.lineJoin = 'round';
      if (halo > 0.01) { ga(fa * halo); c.strokeStyle = F.a; c.lineWidth = 5; poly(T); c.stroke(); }
      ga(fa * lp(0.38, 1, on)); c.strokeStyle = F.a; c.lineWidth = 1.2 + 0.5 * on; poly(T); c.stroke(); c.lineJoin = 'miter'; }
    // the light column: it rises from the lake beneath into the cell (an additive shaft in the family hue)
    const be = pr(age, 0, 0.2) * (1 - pr(age, 0.55, 1.25));
    if (be > 0.01) { const ht = lp(0.4, C.H + 2.8, eo3(pr(age, 0, 0.5))), A2 = proj(cm, hexPts(C.x, C.z, DR * 0.5, 0)), A3 = proj(cm, hexPts(C.x, C.z, DR * 0.32, -ht));
      if (A2 && A3) { const H2_ = hull(A2.concat(A3)), yb = Math.max(...A2.map(p => p[1])), yt = Math.min(...A3.map(p => p[1])), cg = c.createLinearGradient(0, yb, 0, yt); cg.addColorStop(0, rgba(mix(F.a, '#FFFFFF', 0.6), 0.9)); cg.addColorStop(1, rgba(F.a, 0));
        c.save(); c.globalCompositeOperation = 'lighter'; ga(fa * be * 0.8); c.fillStyle = cg; poly(H2_); c.fill(); c.restore(); } }
    // the icon: a product tile floating above the top centre (a billboard; constant size by depth, never under 22 px)
    const ip = cm.P([C.x, -(h + (C.core ? 2.2 : 0.95)), C.z]); if (!ok3(ip)) return;
    const sz = cl(1.22 * cm.f / ip[2], 22, 40), cp = cm.P([C.x, -h, C.z]);
    if (on < 0.98) tileAt(C.icon, COL.fg, ip[0], ip[1], sz, fa * (1 - on) * 0.55);
    if (on > 0.02) tileAt(C.icon, F.hue, ip[0], ip[1], sz, fa * on);
    const R1 = REC(); if (R1 && fa > 0.5) R1.tiles.push([ip[0] - sz / 2, ip[1] - sz / 2, ip[0] + sz / 2, ip[1] + sz / 2, on > 0.5 ? 1 : 0]);
    return { p: cp, ip, sz, T, B, on, h };
  }
  // ---------- screen-aligned text plates (core labels): no shear, one size, inside the cell's top face ----------
  const LBL_PX = 17.5;
  const centroid = P => { let x = 0, y = 0; P.forEach(p => { x += p[0]; y += p[1]; }); return [x / P.length, y / P.length]; };
  function labelPlate(lines, cx, cy, na, rec) {
    const o = { size: LBL_PX, weight: 600, fam: DISP }, w = Math.max(...lines.map(l => tw(l, o))) + 12, h = 6 + 21 * lines.length, x = cx - w / 2, y = cy - h / 2;
    ga(na * 0.94); c.fillStyle = NEU('#0D140E'); rrect(x, y, w, h, 7); c.fill(); ga(na * 0.85); c.strokeStyle = rgba(TEAL, 0.7); c.lineWidth = 1; rrect(x + 0.5, y + 0.5, w - 1, h - 1, 7); c.stroke();
    lines.forEach((l, j) => line(l, cx, y + 3 + 16 + 21 * j, { size: LBL_PX, weight: 600, fam: DISP, color: '#FFFFFF', align: 'center', alpha: na }));
    const R = REC(); if (R && na > 0.9) R.plates.push(Object.assign({ kind: 'corelabel', rect: [x, y, x + w, y + h], px: LBL_PX }, rec));
  }
  const labelAlpha = (u, a) => pr(u, TT1 - 0.2, TT1 + 0.4) * (1 - pr(u, H1 + 0.1, H1 + 0.5)) * a;
  function coreNames(cm, drawn, u, a) {
    const na = labelAlpha(u, a); if (na <= 0.01) return;
    drawn.forEach(([C, r]) => { if (!C.core || !r.T) return; const [cx, cy] = centroid(r.T); labelPlate(C.lines, cx, cy, na, { name: C.name, top: r.T }); });
    const rim = Array.from({ length: 40 }, (_, i) => cm.P([RS * Math.sin(i / 40 * TAU), 0, -RS * Math.cos(i / 40 * TAU)])); if (!rim.every(ok3)) return;
    const [cx, cy] = centroid(rim); labelPlate([o.lake], cx, cy, na, { name: o.lake, top: rim });
  }

  // ---------- the counter: use cases switched on (the product's KPI, rolling like an odometer) ----------
  const TOTAL = NCELL;
  const countAt = u => 1 * pr(u, 1.8, 2.4) + CELLS.reduce((n, C) => n + cellLanded(C, u), 0);
  function counter(u, a) {
    a *= pr(u, 3.0, 3.8) * (1 - pr(u, H7 + 0.1, H7 + 0.6)); if (a <= 0.01) return;
    const SKC = undefined, n = Math.min(TOTAL, SKC !== undefined && SKC !== false && SKC !== null ? SKC : countAt(u)), iv = Math.floor(n + 1e-6), fr = n - iv, r1 = eio3(fr), tens = Math.floor(iv / 10);
    const X = 1488, Y = 128, SZ = 60, tot = '/ ' + TOTAL, f2 = { size: 26, weight: 300, fam: DISP }, f1 = { size: SZ, weight: 300, fam: DISP };
    c.letterSpacing = '0px';
    const wt = tw(tot, f2) + 14; line(tot, X, Y, { size: 26, weight: 300, fam: DISP, color: COL.soft, align: 'right', alpha: a });
    const xr = X - wt, wd = d => tw(String(d), f1), dw = wd(0);
    const digit = (d, x, off) => line(String(d), x, Y + off, { size: SZ, weight: 300, fam: DISP, color: COL.fg, align: 'right', alpha: a });
    // proportional advances: the units digit's slot is as wide as the digit in it (blended while it rolls), the tens digit sits flush against it, so "41" reads as one number
    const un = iv % 10, un1 = (iv + 1) % 10, wu = lp(wd(un), wd(un1), r1), xt = xr - wu - 1.5;
    c.save(); c.beginPath(); c.rect(xr - 2 * dw - 6, Y - SZ * 0.86, 2 * dw + 12, SZ * 1.05); c.clip();
    digit(un, xr, -r1 * SZ); if (r1 > 0.001) digit(un1, xr, (1 - r1) * SZ);
    const rt = un === 9 ? r1 : 0, t0 = tens, t1 = Math.floor((iv + 1) / 10);
    if (t0 > 0 || t1 > 0) { if (t0 > 0) digit(t0, xt, -rt * SZ); if (t1 > t0 && rt > 0.001) digit(t1, xt, (1 - rt) * SZ); }
    c.restore();
    line(o.counter, X, Y + 28, { size: 14, weight: 500, fam: SANS, color: COL.grey, align: 'right', alpha: a });
    const R = REC(); if (R && a > 0.9) R.plates.push({ kind: 'counter', rect: [X - Math.max(tw(o.counter, { size: 14, weight: 500, fam: SANS }), wt + 2 * dw), Y - SZ * 0.86, X, Y + 34], px: 14 });
  }

  // ---------- callouts: generated from the cell table, laid out once per hold from the hold camera ----------
  // lines of at most 44 characters, at most 3 lines: the full labels first, the table's short labels only where a list does not fit
  const wrapNames = (names, maxc = 44) => { const out = []; let cur = ''; for (const n of names) { const t = cur ? cur + ' · ' + n : n; if (t.length <= maxc || !cur) cur = t; else { out.push(cur); cur = n; } } if (cur) out.push(cur); return out; };
  function factsOf(cells) {
    let L1 = wrapNames(cells.map(C => C.name)); if (L1.length <= 3 && L1.every(l => l.length <= 44)) return L1;
    L1 = wrapNames(cells.map(C => C.short)); if (L1.length > 3 || L1.some(l => l.length > 44)) throw new Error('hive: a callout list does not fit 44 x 3: ' + L1.join(' | ')); return L1;
  }
  const DAYCELLS = CELLS.filter(C => C.day && !C.core);
  const CALLS = [
    { item: 1, name: o.today, facts: factsOf(DAYCELLS), acc: TEAL, mode: 'lit', cells: () => DAYCELLS, dt: 3.0 },
    { item: 1, name: o.ready.name, facts: o.ready.facts.slice(0, 3), acc: NEU('#CFD6CF'), mode: 'dormant', dt: 2.5 },
  ];
  PAIRS.forEach(([a, b], p) => [a, b].forEach((fi, j) => CALLS.push({ item: p + 2, name: FAMS[fi].name, facts: FAMS[fi].cells.length > 1 ? factsOf(FCELLS[fi]) : [], acc: FAMS[fi].hue, mode: 'lit', cells: () => FCELLS[fi], fi, dt: j ? 2.4 : 3.0 })));
  const ZONES = [[0, 0, 200, 60], [0, 812, 480, 900], [1530, 0, 1600, 900], [1230, 60, 1530, 175]];     // chrome and the headline and the counter: x0, y0, x1, y1
  const GAPMIN = 30, ZGAP = 24;
  // geometry helpers for the layout (rects are [x0, y0, x1, y1])
  const rectDist = (r, s) => { const dx = Math.max(r[0] - s[0], 0, s[0] - r[2]), dy = Math.max(r[1] - s[1], 0, s[1] - r[3]); return Math.hypot(dx, dy); };
  const segRect = (r, p, q) => { let t0 = 0, t1 = 1; const dx = q[0] - p[0], dy = q[1] - p[1];
    for (const [pp, qq] of [[-dx, p[0] - r[0]], [dx, r[2] - p[0]], [-dy, p[1] - r[1]], [dy, r[3] - p[1]]]) { if (Math.abs(pp) < 1e-9) { if (qq < 0) return false; } else { const t = qq / pp; if (pp < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; } } }
    return true; };
  const distPtSeg = (pt, p, q) => { const dx = q[0] - p[0], dy = q[1] - p[1], l2 = dx * dx + dy * dy || 1, t = cl(((pt[0] - p[0]) * dx + (pt[1] - p[1]) * dy) / l2); return Math.hypot(pt[0] - p[0] - t * dx, pt[1] - p[1] - t * dy); };
  const inPoly = (pt, P) => { let ins = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > pt[1]) !== (P[j][1] > pt[1]) && pt[0] < (P[j][0] - P[i][0]) * (pt[1] - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) ins = !ins; return ins; };
  function rectPolyGap(r, P) {                                // 0 when they overlap
    for (const p of P) if (p[0] >= r[0] && p[0] <= r[2] && p[1] >= r[1] && p[1] <= r[3]) return 0;
    for (const k of [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]]) if (inPoly(k, P)) return 0;
    let g = 1e9; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; if (segRect(r, p, q)) return 0; g = Math.min(g, rectDist(r, p), distPtSeg([r[0], r[1]], p, q), distPtSeg([r[2], r[1]], p, q), distPtSeg([r[2], r[3]], p, q), distPtSeg([r[0], r[3]], p, q)); }
    return g;
  }
  const rectGap = (a, b) => Math.hypot(Math.max(a[0] - b[2], 0, b[0] - a[2]), Math.max(a[1] - b[3], 0, b[1] - a[3]));
  // the lit cells' silhouettes (top and base hull, screen space) at a hold
  function litPolys(H, camKey, only) {
    const cm = orbitCam(camKey), out = [];
    for (const C of CELLS) { if (C.t + 0.7 > H) continue; if (only && !only(C)) continue; const T = proj(cm, hexPts(C.x, C.z, DR, -C.H)), B = proj(cm, hexPts(C.x, C.z, DR, 0)); if (T && B) out.push({ C, hull: hull(T.concat(B)), top: T }); }
    return out;
  }
  const attachPt = (p, r) => { const dx = Math.max(r[0] - p[0], 0, p[0] - r[2]), dy = Math.max(r[1] - p[1], 0, p[1] - r[3]);       // where a leader meets its plate: the nearest edge
    return dx >= dy ? [Math.abs(p[0] - r[0]) < Math.abs(p[0] - r[2]) ? r[0] : r[2], cl(p[1], r[1] + 14, r[3] - 14)] : [cl(p[0], r[0] + 12, r[2] - 12), p[1] < r[1] ? r[1] : r[3]]; };
  const ccw = (a, b, c_) => (c_[1] - a[1]) * (b[0] - a[0]) - (b[1] - a[1]) * (c_[0] - a[0]);
  const segSeg = (a, b, c_, d) => { const d1 = ccw(a, b, c_), d2 = ccw(a, b, d), d3 = ccw(c_, d, a), d4 = ccw(c_, d, b); return ((d1 > 0) !== (d2 > 0)) && ((d3 > 0) !== (d4 > 0)); };
  const segPolyDist = (p, q, P) => { if (inPoly(p, P) || inPoly(q, P)) return 0; let g = 1e9; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if (segSeg(p, q, a, b)) return 0; g = Math.min(g, distPtSeg(p, a, b), distPtSeg(q, a, b), distPtSeg(a, p, q), distPtSeg(b, p, q)); } return g; };
  const LEAD_CLEAR = 6, ANCHOR_GAP = 45;                      // a leader keeps 6 px off every other family's top face; two anchors are at least 45 px apart
  const LAY = new Map();
  function callSize(k) {
    const nw = tw(k.name, { size: 20, weight: 600, fam: DISP }), fw = Math.max(0, ...k.facts.map(f => tw(f, { size: 16, weight: 500, fam: SANS })));
    return { w: Math.ceil(Math.max(nw, fw)) + 34, h: 14 + 26 + (k.facts.length ? 6 + 22 * k.facts.length : 0) + 8 };
  }
  function layoutHold(item) {
    if (LAY.has(item)) return LAY.get(item);
    const H = HOLDS[item], key = camK(H), cm = orbitCam(key), polys = litPolys(H, key), res = [], taken = [];
    const headW = tw(HEADS[item], { size: 46, weight: 500, fam: DISP, ls: -0.8 }), zones = ZONES.concat([[70, 60, 96 + headW + 24, 200]]);      // the item's own headline, at its real width
    const hullBBox = polys.map(o => { const xs = o.hull.map(p => p[0]), ys = o.hull.map(p => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; });
    CALLS.filter(k => k.item === item).forEach(k => {
      const { w, h } = callSize(k);
      // anchors: the family's lit cells (or the nearest dormant district's centroid for 'Ready when you are')
      let anchors;
      if (k.mode === 'lit') anchors = k.cells().map(C => { const p = cm.P([C.x, -C.H, C.z]); if (p) p[1] += 9; return { C, p }; }).filter(o => ok3(o.p));      // the anchor sits just below the floating tile
      else { /* a district of at least three dormant cells */ const dorm = FAMS.map((F, fi) => fi).filter(fi => FCELLS[fi].length >= 3 && FCELLS[fi].every(C => !C.day && C.t > H)); anchors = dorm.map(fi => ({ fi, p: cm.P([CEN[fi][0], 0, CEN[fi][1]]) })).filter(o => ok3(o.p)); }
      let best = null; const cands = [];
      for (let x = 16; x + w <= 1530; x += 14) for (let y = 30; y + h <= 840; y += 14) {
        const r = [x, y, x + w, y + h];
        if (zones.some(z => rectGap(r, z) < ZGAP)) continue;
        if (taken.some(t => rectGap(r, t) < GAPMIN)) continue;
        let ok = true; for (let i = 0; i < polys.length && ok; i++) { const b = hullBBox[i]; if (rectGap(r, b) > GAPMIN + 2) continue; if (rectPolyGap(r, polys[i].hull) < GAPMIN) ok = false; }
        if (ok) cands.push(r);
      }
      const opts = [];
      for (const an of anchors) {
        // "Ready when you are" points at a dormant district: its cells are obstacles too, so the plate sits beside the district and the leader is visible
        const foot = an.fi !== undefined ? FCELLS[an.fi].map(C => proj(cm, hexPts(C.x, C.z, DR, -0.12))).filter(Boolean) : [];
        for (const r of cands) {
          if (foot.some(P => rectPolyGap(r, P) < GAPMIN)) continue;
          const d = rectDist(r, an.p); opts.push({ sc: d + 0.15 * Math.abs((r[0] + w / 2) - an.p[0]), r, an, d });
        }
      }
      opts.sort((x, y) => x.sc - y.sc);
      for (const o of opts) {                                 // the nearest plate whose leader is clean: it crosses no other family's lit top face, no other leader or plate, and its anchor is clear of the other anchors
        const p = o.an.p, at = attachPt(p, o.r), own = o.an.C ? o.an.C.fam : null;
        if (res.some(q => Math.hypot(p[0] - q.an.p[0], p[1] - q.an.p[1]) < ANCHOR_GAP || segSeg(p, at, q.an.p, q.at) || segRect(q.r, p, at) || segRect(o.r, q.an.p, q.at))) continue;
        if (polys.some(pl => pl.C.fam !== own && segPolyDist(p, at, pl.top) < LEAD_CLEAR)) continue;
        best = Object.assign(o, { at }); break;
      }
      if (!best) throw new Error('hive: no room for the callout ' + k.name + ' at hold ' + (item + 1));
      taken.push(best.r); res.push({ k, r: best.r, an: best.an, at: best.at, w, h });
    });
    LAY.set(item, res); return res;
  }
  function callouts(cm, u, a) {
    for (let item = 1; item <= 6; item++) {
      const H = HOLDS[item]; if (u < H - 3.2 || u > H + 1.0) continue;
      layoutHold(item).forEach(({ k, r, an, w, h }) => {
        const t0 = H - k.dt, aa = a * (1 - pr(u, H + 0.1, H + 0.5)); if (u < t0 || aa <= 0.003) return;
        const p = k.mode === 'lit' ? cm.P([an.C.x, -an.C.H, an.C.z]) : cm.P([CEN[an.fi][0], 0, CEN[an.fi][1]]); if (!ok3(p)) return; if (k.mode === 'lit') p[1] += 9;       // the anchor sits just below the floating tile, on the top face
        const kk = eo3(pr(u, t0, t0 + 0.35)), ax = cl(p[0], r[0] + 12, r[2] - 12), ay = cl(p[1], r[1] + 14, r[3] - 14), edge = Math.abs(p[0] - r[0]) < Math.abs(p[0] - r[2]) ? r[0] : r[2];
        // the dormant district is outlined while "Ready when you are" is up
        if (k.mode === 'dormant') FCELLS[an.fi].forEach(C => { const P = proj(cm, hexPts(C.x, C.z, DR, -0.12)); if (P) { ga(aa * kk * 0.7); c.strokeStyle = NEU('#CFD6CF'); c.lineWidth = 1.4; c.setLineDash([5, 4]); poly(P); c.stroke(); c.setLineDash([]); } });
        // leader: from the anchor to the plate's nearest edge point
        const [lx, ly] = attachPt(p, r);
        dot(p[0], p[1], 3.6, '#FFFFFF', aa * kk, 2.6); ringAt(p[0], p[1], 6 + 14 * (1 - kk), '#FFFFFF', aa * kk * 0.8, 1.2);
        ga(aa * 0.85); c.strokeStyle = NEU('#CFD6CF'); c.lineWidth = 1.2; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(lp(p[0], lx, kk), lp(p[1], ly, kk)); c.stroke();
        // the plate: opaque navy, an accent bar on the side that faces the hive
        const pa = aa * eo2(pr(u, t0 + 0.1, t0 + 0.5));
        ga(pa * 0.95); c.fillStyle = NEU('#0F150F'); rrect(r[0], r[1], w, h, 10); c.fill(); ga(pa * 0.6); c.strokeStyle = rgba(NEU('#AFB8B0'), 0.5); c.lineWidth = 1; rrect(r[0] + 0.5, r[1] + 0.5, w - 1, h - 1, 10); c.stroke();
        const barX = edge === r[0] ? r[0] + 0.5 : r[2] - 3.5; ga(pa); c.fillStyle = k.acc; c.fillRect(barX, r[1] + 10, 3, h - 20);
        const tx = r[0] + 17;
        withAlpha(aa, () => {
          mtext(k.name, tx, r[1] + 14 + 19, { size: 20, weight: 600, fam: DISP, color: '#FFFFFF', t0: t0 + 0.2, align: 'left', st: 0.04 }, u);
          k.facts.forEach((f, j) => mtext(f, tx, r[1] + 14 + 26 + 6 + 17 + 22 * j, { size: 16, weight: 500, fam: SANS, color: COL.soft, t0: t0 + 0.3 + 0.08 * j, align: 'left', st: 0.025 }, u));
        });
        const R = REC(); if (R && aa > 0.9 && u >= t0 + 1.6) { R.leaders.push({ name: k.name, fam: an.C ? an.C.fam.id : 'dormant', a: [p[0], p[1]], b: [lx, ly] }); R.plates.push({ kind: 'callout', name: k.name, rect: r.slice(), px: 16, lines: k.facts.length, maxc: Math.max(0, ...k.facts.map(f => f.length)) }); }
      });
    }
  }
  const ex_ = (x, r) => (Math.abs(x - r[0]) < Math.abs(x - r[2]) ? r[0] : r[2]), ey_ = (y, r) => cl(y, r[1] + 14, r[3] - 14);

  // ---------- the estate ----------
  const DIST = [[-2.07, 0.5], [2.07, 1.1], [1.45, 1.7], [-1.45, 2.3]].map(([ang, dt], i) => ({ name: o.districts[i].name, key: o.districts[i].key, ang, t0: EST0 + dt }));
  const PADR = 2.3;
  DIST.forEach((D, di) => { const phi = -KV.est.y + D.ang; D.phi = phi; const RR = [44, 44, 38, 38][di]; D.x = RR * Math.sin(phi); D.z = -RR * Math.cos(phi); D.arr = D.t0 + 2.2; });
  const padHexes = D => ringList(0).concat(ringList(1)).map(([q, r]) => [D.x + SQ3 * PADR * (q + r / 2), D.z + 1.5 * PADR * r]);
  // where the lit hive ends along each district's bearing: the strands start at its edge
  const edgeR = D => { const ux = Math.sin(D.phi), uz = -Math.cos(D.phi); let m = 0; for (const C of CELLS) { const along = C.x * ux + C.z * uz, perp = Math.abs(C.x * uz - C.z * ux); if (perp < S * 1.2) m = Math.max(m, along + DR * 0.87); } return m; };
  DIST.forEach(D => { D.r0 = edgeR(D) + 0.4; });
  function estate(cm, u, a) {
    const ea = pr(u, EST0, EST0 + 0.6) * a; if (ea <= 0.003) return;
    // ground beyond the plate: a lattice of dots filling outward from the hive (batched: one path per alpha level)
    const SK = {}, rw = lp(30, 70, eio2(pr(u, EST0 + 0.1, EST0 + 2.6))), buckets = [[], [], [], [], [], []];
    if (!SK.lat) for (let gx = -68; gx <= 68; gx += 3.4) for (let gz = -68; gz <= 68; gz += 3.4) { const r = Math.hypot(gx, gz); if (r < 27 || r > rw) continue; const p = cm.P([gx, 0, gz]); if (!ok3(p) || p[0] < -4 || p[0] > 1604 || p[1] < -4 || p[1] > 904) continue; const fa = ea * 0.55 * cl((rw - r) / 6) * cl((72 - r) / 30); if (fa < 0.02) continue; buckets[Math.min(5, Math.floor(fa / 0.55 * 6))].push(p); }
    c.fillStyle = NEU('#9CA69D'); buckets.forEach((l, k) => { if (!l.length) return; ga((k + 0.5) / 6 * 0.55); c.beginPath(); l.forEach(p => c.rect(p[0] - 1, p[1] - 1, 2, 2)); c.fill(); });
    const w = FLOW_U, R = REC();
    DIST.forEach((D, di) => {
      const A = [Math.sin(D.phi) * D.r0, -Math.cos(D.phi) * D.r0], B = [D.x - Math.sin(D.phi) * 6.2, D.z + Math.cos(D.phi) * 6.2], nrmv = [Math.cos(D.phi), Math.sin(D.phi)];
      const eaD = ea * pr(u, D.t0 - 0.3, D.t0 + 0.3), g = pr(u, D.t0, D.arr), lit = eo2(pr(u, D.arr - 0.2, D.arr + 0.7));      // a district appears with its own strand, never before the camera has it in frame
      // coverage runs outward along the ground from the lit hive's edge, one strand in every family hue
      const hues = [TEAL].concat(FAMS.map(F => F.a)), NH = hues.length;
      if (!SK.strands) hues.forEach((hcol, k) => {
        const off = (k - (NH - 1) / 2) * 0.26, pts = Array.from({ length: 20 }, (_, i) => { const t = i / 19, bend = Math.sin(Math.PI * t) * 1.6 * (di % 2 ? 1 : -1); return [lp(A[0], B[0], t) + nrmv[0] * (off + bend * 0.3), 0, lp(A[1], B[1], t) + nrmv[1] * (off + bend * 0.3)]; });
        const n = Math.floor(eio2(g) * 19); if (n < 1) return; path3(cm, pts.slice(0, n + 1), hcol, 1.4, eaD * 0.9, k === 5 ? 3.2 : 0);
        for (let i = 0; i < 3; i++) { const f = ((w * 0.12 + i / 3 + hs(k, di) * 0.2) % 1 + 1) % 1, fj = f * Math.min(n, 19), j0 = Math.min(Math.floor(fj), Math.min(n, 19) - 1), q = lp3(pts[j0], pts[j0 + 1], fj - j0), p = cm.P(q); if (ok3(p) && f * 19 <= n) { ga(eaD * Math.sin(Math.PI * f)); c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(p[0], p[1], cl(0.07 * cm.f / p[2], 1.3, 2.6), 0, TAU); c.fill(); } }
      });
      // the district: a patch of the same hex ground, with its own things on it; teal when reached
      if (SK.clus) return;
      floorGlow(cm, D.x, D.z, 8, [[0, TEAL, 0.5], [0.5, DEEP2, 0.25], [1, DEEP2, 0]], eaD * lit);
      const hx_ = padHexes(D); let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9;
      const ext = (x, y) => { bx0 = Math.min(bx0, x); by0 = Math.min(by0, y); bx1 = Math.max(bx1, x); by1 = Math.max(by1, y); };
      hx_.forEach(([x, z], i) => { const P = proj(cm, hexPts(x, z, PADR * 0.92, 0)); if (!P) return; P.forEach(p => ext(p[0], p[1])); ga(eaD * 0.8); c.fillStyle = N1; poly(P); c.fill(); ga(eaD * (0.5 + 0.5 * lit)); c.strokeStyle = mix(NEU('#69736A'), BRH('#8FEFBF'), lit); c.lineWidth = 1 + 0.6 * lit; poly(P); c.stroke(); });
      const items = hx_.map(([x, z], i) => ({ x, z, i, d: cm.P([x, 0, z]) })).filter(o => o.d).sort((p, q) => q.d[2] - p.d[2]);
      items.forEach(({ x, z, i }) => {
        const hue = lit > 0.5 ? TEAL : COL.fg, ia = eaD * (0.55 + 0.45 * lit);
        const tileRec = (p, s) => { ext(p[0] - s / 2, p[1] - s / 2); ext(p[0] + s / 2, p[1] + s / 2); };
        if (di === 0) { if (i === 6) return; const hh = 1.6 + 1.4 * hs(i, 3), T = proj(cm, hexPts(x, z, PADR * 0.55, -hh)), Bm = proj(cm, hexPts(x, z, PADR * 0.55, 0)); if (!T || !Bm) return;
          T.forEach(p => ext(p[0], p[1]));
          for (let k = 0; k < 6; k++) { const am = Math.PI / 2 + (k + 0.5) * Math.PI / 3, nx = Math.cos(am), nz = Math.sin(am); if ((cm.pos[0] - x) * nx + (cm.pos[2] - z) * nz <= 0) continue; const k2 = (k + 1) % 6, lt = cl(0.5 + 0.5 * (Math.cos(cm.yaw) * nx - Math.sin(cm.yaw) * nz)); ga(ia); c.fillStyle = mix(NEU('#192019'), NEU('#283029'), lt); c.beginPath(); c.moveTo(T[k][0], T[k][1]); c.lineTo(T[k2][0], T[k2][1]); c.lineTo(Bm[k2][0], Bm[k2][1]); c.lineTo(Bm[k][0], Bm[k][1]); c.closePath(); c.fill(); }
          ga(ia); c.fillStyle = mix(NEU('#2A322B'), BRH('#145A37'), lit); poly(T); c.fill(); glowLine(T.concat([T[0]]), mix(NEU('#6F7970'), TEAL, lit), 1.1, ia, 2.6);
          if (i === 0) { const p = cm.P([x, -hh - 0.9, z]); if (ok3(p)) { const s = cl(1.3 * cm.f / p[2], 18, 34); tileAt('server', hue, p[0], p[1], s, ia); tileRec(p, s); } } }
        else if (di === 1) { if (i === 3 || i === 6) return; const p = cm.P([x, -3.2 - 1.3 * hs(i, 4), z]); if (!ok3(p)) return; const s = cl(1.5 * cm.f / p[2], 18, 36), g0 = cm.P([x, 0, z]);
          ga(ia * 0.35); c.strokeStyle = mix(NEU('#6F7970'), TEAL, lit); c.lineWidth = 1; c.beginPath(); c.moveTo(g0[0], g0[1]); c.lineTo(p[0], p[1] + s * 0.5); c.stroke(); tileAt('cloud', hue, p[0], p[1], s, ia); tileRec(p, s); }
        else if (di === 2) { if (i === 4) return; const hh = 0.5, p = cm.P([x, -hh - 0.9, z]); if (!ok3(p)) return; const T = proj(cm, hexPts(x, z, PADR * 0.5, -hh)); if (T) { ga(ia); c.fillStyle = mix(NEU('#2A322B'), BRH('#145A37'), lit); poly(T); c.fill(); }
          const s = cl(1.3 * cm.f / p[2], 18, 34); tileAt('store', hue, p[0], p[1], s, ia); tileRec(p, s); }
        else { const sc = (i % 2 ? 1 : -1) * 0.5, p = cm.P([x + sc, -0.8, z - sc * 0.6]); if (!ok3(p)) return; const r = cl(0.55 * cm.f / p[2], 9, 18); avatar(p[0], p[1], r, '', lit > 0.5 ? TEAL : COL.cool, { alpha: ia, glyph: true, halo: lit * 0.4 }); tileRec(p, 2 * r); }
      });
      // its name: a chip of at least 16 px, on the far side of the cluster (above it), clear of the icons
      const csx = (bx0 + bx1) / 2, size = 16, ch = size + 2 * 7 - 1, cwid = tchipW(D.name, { size, ls: 0.1 }), cyb = by0 - 36;
      const ca = eaD * pr(u, D.arr, D.arr + 0.5);
      if (bx1 > bx0) tchip(D.name, csx, cyb, { size, align: 'center', hue: TEAL, key: D.key, color: COL.fg, alpha: ca, ls: 0.1 });
      if (R && ca > 0.9 && bx1 > bx0) R.plates.push({ kind: 'tchip', name: D.name, rect: [csx - cwid / 2, cyb - size - 7 + 2, csx + cwid / 2, cyb - size - 7 + 2 + ch], px: size, obj: [bx0, by0, bx1, by1] });
    });
  }

  // ---------- the frame ----------
  function world(u, cm, a) {
    CURU = u;
    const R = REC(), sk = {};      // sk: the QA's profiling switches (skip a part; time parts with a raster flush)
    const tm = sk.time ? (name, fn) => { const t0 = performance.now(); fn(); c.getImageData(0, 0, 1, 1); sk.time[name] = (sk.time[name] || 0) + performance.now() - t0; } : (name, fn) => fn();
    if (R) { R.u = u; R.cells = []; R.plates = []; R.tiles = []; R.leaders = []; R.runs = 0; }
    tm('backdrop+prev', () => {});
    if (!sk.plate) tm('plate', () => plate(cm, u, a));
    if (!sk.well) tm('well0', () => well(cm, u, a, 0));
    if (!sk.runs) tm('runs', () => runs(cm, u, a));
    // the cells, far to near; the well's strata and particles stand in the centre hex
    const order = CELLS.map(C => ({ C, z: (cm.P([C.x, -1, C.z]) || [0, 0, 0])[2] })).sort((p, q) => q.z - p.z);
    if (!sk.well) tm('well1', () => well(cm, u, a, 1));
    const drawn = []; if (!sk.cells) tm('cells', () => order.forEach(({ C }) => { const r = cellDraw(cm, C, u, a); if (r) drawn.push([C, r]); }));
    if (R) drawn.forEach(([C, r]) => { if (r.on > 0.97) R.cells.push({ name: C.name, fam: C.core ? 'core' : C.fam.id, top: r.T, hull: hull(r.T.concat(r.B)) }); });
    tm('names', () => coreNames(cm, drawn, u, a));
    if (!sk.est) tm('est', () => estate(cm, u, a));
    if (!sk.call) tm('call', () => callouts(cm, u, a));
  }
  const TITLES = TT.map((t0, i) => [t0, HEADS[i], HOLDS[i]]);
  const ITEM_IDS = ['core', 'dayone', 'detect', 'cloud', 'risk', 'data', 'ai', 'reach'];
  // the words on screen per item, generated from the same table (the deck's DEFS and the checks use them)
  const LABELS = ITEM_IDS.map((id, i) => [HEADS[i]].concat(
    i === 0 ? CORECELLS.map(C => C.name).concat([o.lake, o.counter])
      : CALLS.filter(k => k.item === i).reduce((o, k) => o.concat([k.name], k.facts), i === 1 ? [o.counter] : [])).concat(i === 7 ? DIST.map(D => D.name) : []));
  const raw = {
    id: o.id, L, marks: HOLDS.slice(), NEXPECT: 1 + CORE.length + NMOD, T: { H1, H2, H3, H4, H5, H6, H7, H8, L, TT, G0, GEND, TFA, TFB, TD, CAT1, EST0 },
    NCELL, KV, CELLS, FCELLS, CEN, PCEN, DIST, TOTAL, ITEM_IDS, LABELS, CALLS,
    layout: item => layoutHold(item).map(r => ({ name: r.k.name, rect: r.r, anchor: r.an.C ? r.an.C.name : FAMS[r.an.fi].name })),
    camAt: u => camK(Math.min(u, L)),
    draw(u) {
      const ur = Math.min(u, L), uw = wu(ur), cm = orbitCam(camK(uw));
      FLOW_U = flow(ur);                                           // idle motion rests on the real clock: at the final hold the settled world clock would still be moving
      world(uw, cm, 1); counter(uw, 1);
      TITLES.forEach(([t0, h, H]) => { title(KICK, h, u, t0, H + 0.1); });
    },
  };
  return libScene(raw, o, HAND);
});

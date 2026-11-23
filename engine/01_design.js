/* ---------- the design layer: colour, icons, glass, people, product devices ----------
   The product look (measured from the dashboards the audience knows): a near-black floor, graphite glass lit from the top, deep green icon
   tiles with white glyphs, tinted cards, dotted polar rings, particle rings and gauges. The accents keep one meaning each
   (see COL in core). */
const HUE = { orange: COL.orange, amber: COL.amber, red: COL.red, green: COL.green };
// one hue per vendor, where different products sit side by side (the consoles, the support desks); the attack's red is not one of them
// (no purple or magenta: the reviewer rejected purple; these stay distinct in a row of nine)
const VENDOR = ['#E8A33A', '#3FA9F5', '#34C98E', '#F08A3C', '#63C481', '#E3C454', '#9CCB3E', '#5B7FF0', '#C9A27A'];
// grades of the attack's red, coral to crimson (one attack split into several streams keeps one family of hues)
const WARM = ['#FF8F7E', '#FF7470', '#F75E66', '#F24A5E', '#E23A57', '#C93250', '#AC2B49'];

/* icons: a 24-unit grid, drawn as strokes (one weight, round caps), so they read as one family */
const ICON_D = {
  edr: 'M3 4.5h18a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-10a1 1 0 0 1 1-1z M9 20.5h6 M12 16.5v4 M12 7.3l2.8 1.1v2.2c0 1.7-1.2 2.9-2.8 3.4-1.6-.5-2.8-1.7-2.8-3.4V8.4z',
  siem: 'M3 5h11 M3 9h8 M3 13h5 M3 17h4 M15.5 11a4.25 4.25 0 1 0 0 8.5 4.25 4.25 0 0 0 0-8.5z M18.6 18.4l3 3',
  ndr: 'M12 3.2a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6z M5 15.8a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6z M19 15.8a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6z M10.9 7.8L6.1 15.9 M13.1 7.8l4.8 8.1 M7.3 18.1h9.4',
  identity: 'M12 3.2a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M4.5 20.8c.8-3.9 3.8-6.3 7.5-6.3s6.7 2.4 7.5 6.3',
  vuln: 'M9 7.6a3 3 0 0 1 6 0 M8 9.6h8v5a4 4 0 0 1-8 0z M12 9.6v8.8 M8 12.2H4.5 M19.5 12.2H16 M8.4 16.2l-3 2.2 M15.6 16.2l3 2.2 M8.6 9.7L6.2 7.4 M15.4 9.7l2.4-2.3',
  intel: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M3 12h18 M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9 M12 3c-2.6 2.6-3.8 5.6-3.8 9s1.2 6.4 3.8 9',
  cloud: 'M7 18.5h10.2a4.3 4.3 0 0 0 .4-8.6A6 6 0 0 0 6.1 9.2 4.7 4.7 0 0 0 7 18.5z',
  casb: 'M7 18.5h10.2a4.3 4.3 0 0 0 .4-8.6A6 6 0 0 0 6.1 9.2 4.7 4.7 0 0 0 7 18.5z M10.4 13h3.2v3h-3.2z M11 13v-1a1 1 0 0 1 2 0v1',
  email: 'M3.5 5.5h17a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-17a1 1 0 0 1-1-1v-11a1 1 0 0 1 1-1z M3 6.6l9 6.4 9-6.4',
  ueba: 'M9 3.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z M2.5 19.5c.7-3.4 3.3-5.4 6.5-5.4 1.3 0 2.5.3 3.5.9 M12.8 18h2.3l1.5-3.2 2 6.2 1.5-3H22',
  soar: 'M3 3.5h6v6H3z M15 14.5h6v6h-6z M6 9.5v5.5a2 2 0 0 0 2 2h6.5 M12.4 14.6l2.4 2.4-2.4 2.4',
  exposure: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9z M12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2z',
  firewall: 'M3 4.5h18v15H3z M3 9.5h18 M3 14.5h18 M9 4.5v5 M15 4.5v5 M6 9.5v5 M12 9.5v5 M18 9.5v5 M9 14.5v5 M15 14.5v5',
  datalake: 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3z M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6 M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
  vpn: 'M5 10.5h14v10H5z M8 10.5V7.5a4 4 0 0 1 8 0v3 M12 14.3v2.6',
  lock: 'M5.5 10.5h13a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1z M8 10.5V7.5a4 4 0 0 1 8 0v3 M12 14.3v2.6',
  itsm: 'M3 6.5h18v3.2a2.3 2.3 0 0 0 0 4.6v3.2H3v-3.2a2.3 2.3 0 0 0 0-4.6z M14.5 7v1.5 M14.5 11.3v1.4 M14.5 15.5V17',
  dlp: 'M6 2.5h8l4 4v5.5 M6 2.5v19h6.5 M14 2.5v4h4 M14.5 16h7v5.5h-7z M16 16v-1.4a2 2 0 0 1 4 0V16',
  waf: 'M12 2.8l7.5 3v5.4c0 4.6-3.2 8.3-7.5 10-4.3-1.7-7.5-5.4-7.5-10V5.8z M8.4 11.5h7.2 M12 7.4c1.3 1.2 1.8 2.6 1.8 4.1s-.5 2.9-1.8 4.1 M12 7.4c-1.3 1.2-1.8 2.6-1.8 4.1s.5 2.9 1.8 4.1',
  pam: 'M8 9.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9z M11.3 11l8.7-8.7 M16.5 5.8l2.5 2.5 M14.2 8.1l2 2',
  mdm: 'M7.5 2.5h9a1 1 0 0 1 1 1v17a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1v-17a1 1 0 0 1 1-1z M10.5 18.5h3',
  agent: 'M7 7h10v10H7z M10 3.5V7 M14 3.5V7 M10 17v3.5 M14 17v3.5 M3.5 10H7 M3.5 14H7 M17 10h3.5 M17 14h3.5 M12 9.2l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8z',
  support: 'M4.5 14v-2a7.5 7.5 0 0 1 15 0v2 M4.5 13.5H7v5H5.5a1 1 0 0 1-1-1z M19.5 13.5H17v5h1.5a1 1 0 0 0 1-1z M17 18.5c0 1.5-1.6 2.6-4 2.6h-1.2',
  contract: 'M6 2.5h9l4 4v14.5H6z M15 2.5v4h4 M9 9.5h7 M9 12.5h7 M9 15.5h3 M15.5 14.8a2.1 2.1 0 1 0 0 4.2 2.1 2.1 0 0 0 0-4.2z',
  audit: 'M8 4.5H6v16.5h12V4.5h-2 M8.5 3h7v3h-7z M9 13.2l2 2 4-4.5',
  person: 'M12 3.2a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M4.5 20.8c.8-3.9 3.8-6.3 7.5-6.3s6.7 2.4 7.5 6.3',
  alert: 'M6 16.5v-5a6 6 0 0 1 12 0v5l1.6 2.2H4.4z M10 20.6a2 2 0 0 0 4 0',
  wrench: 'M14.5 3.8a4.6 4.6 0 0 0-4.3 6L3.8 16.2a1.9 1.9 0 0 0 2.7 2.7l6.4-6.4a4.6 4.6 0 0 0 6-4.3l-2.7 2.7-2.5-.5-.5-2.5z',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 7v5.2l3.6 2.1',
  model: 'M3.5 7.5L12 3.2l8.5 4.3L12 11.8z M3.5 12L12 16.3 20.5 12 M3.5 16.5L12 20.8l8.5-4.3',
  query: 'M4 4.5h16a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1z M6.5 9l3 2.5-3 2.5 M11.5 15h5',
  calendar: 'M4 5.5h16v15H4z M4 9.5h16 M8.5 3v4 M15.5 3v4',
  coin: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z M14.6 9a2.6 2.6 0 0 0-2.6-1.6c-1.5 0-2.6.8-2.6 2s1 1.7 2.6 2 2.6.9 2.6 2.1-1.1 2-2.6 2a2.7 2.7 0 0 1-2.7-1.7 M12 5.8v1.6 M12 16.6v1.6',
  gauge: 'M4 16a8 8 0 1 1 16 0 M12 16l4-5 M4 16h2.5 M17.5 16H20',
  bolt: 'M13 2.5L5 13.5h6l-1 8 8-11h-6z',
  code: 'M8.5 7l-5 5 5 5 M15.5 7l5 5-5 5 M13.6 4.5l-3.2 15',
  plug: 'M9 2.5v5 M15 2.5v5 M6 7.5h12v3.5a6 6 0 0 1-12 0z M12 17v4.5',
  check: 'M4.5 12.5l4.8 4.8L19.5 7',
  // platform and pipeline glyphs: rules, analytics, causality, prevention, integrity, surface, paths, cases, forensics, chat, servers, workloads
  rule: 'M5.5 3.5h13v17h-13z M8.5 8h7 M8.5 11.5h7 M8.5 15h4.5',
  brain: 'M11 4.5a3 3 0 0 0-5.6 1.4A3.2 3.2 0 0 0 4 11.6a3.4 3.4 0 0 0 2.3 5.6A3 3 0 0 0 11 19.5z M13 4.5a3 3 0 0 1 5.6 1.4 3.2 3.2 0 0 1 1.4 5.7 3.4 3.4 0 0 1-2.3 5.6A3 3 0 0 1 13 19.5z M11 9.5H8.5 M13 13.5h2.5',
  branch: 'M12 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M6 16.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M18 16.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M12 7v4 M12 11l-5 5.5 M12 11l5 5.5',
  shield: 'M12 2.8l7.5 3v5.4c0 4.6-3.2 8.3-7.5 10-4.3-1.7-7.5-5.4-7.5-10V5.8z M8.6 12l2.4 2.4 4.6-4.8',
  file: 'M6 2.5h8l4 4v15H6z M14 2.5v4h4 M9 12.5h6 M9 16h6',
  radar: 'M21 12a9 9 0 1 1-9-9 M17 12a5 5 0 1 1-5-5 M12 12l6.4-6.4',
  route: 'M4.5 19.5l5-6 4 3 6-10 M16.5 6.5h3v3',
  case: 'M3.5 7.5h17v12h-17z M9 7.5V5h6v2.5 M3.5 12.5h17',
  forensic: 'M10.5 3l4 2-3.6 7.2-4-2z M8.4 12.6l2.4 1.2 M5.5 20.5h13 M12.5 20.5a6 6 0 0 0 4.6-9.6',
  chat: 'M4 5h16v10.5H9.5L4 19.5z M8 9.5h8 M8 12.5h5',
  server: 'M4 4.5h16v6H4z M4 13.5h16v6H4z M7 7.5h.01 M7 16.5h.01 M11 7.5h6 M11 16.5h6',
  cube: 'M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9z M12 12l7.8-4.5 M12 12v9 M12 12L4.2 7.5',
};
const ICON = {}, iconPath = k => ICON[k] || (ICON_D[k] ? (ICON[k] = new Path2D(ICON_D[k])) : null);   // built on first use (the build reads the timeline without a canvas)
// any tool label -> its icon and hue
const TOOL = {};                                            // tools carry no colour of their own: identity is the icon
function toolKey(s) {
  const t = String(s).toUpperCase();
  const rules = [['EDR', 'edr'], ['XDR', 'edr'], ['ENDPOINT', 'edr'], ['SIEM', 'siem'], ['NDR', 'ndr'], ['UEBA', 'ueba'], ['IDENTITY', 'identity'], ['ITDR', 'identity'],
    ['VULN', 'vuln'], ['INTEL', 'intel'], ['CASB', 'casb'], ['CNAPP', 'cloud'], ['CLOUD', 'cloud'], ['EMAIL', 'email'], ['MAILBOX', 'email'], ['SOAR', 'soar'], ['EXPOSURE', 'exposure'],
    ['FIREWALL', 'firewall'], ['DATA LAKE', 'datalake'], ['VPN', 'vpn'], ['ITSM', 'itsm'], ['DLP', 'dlp'], ['WAF', 'waf'], ['PAM', 'pam'], ['MDM', 'mdm'], ['VM', 'vuln']];
  for (const [k, v] of rules) if (t.indexOf(k) === 0 || t.indexOf(' ' + k) >= 0 || t.indexOf(k + ' ') >= 0 || t === k) return v;
  for (const [k, v] of rules) if (t.indexOf(k) >= 0) return v;
  return null;
}
const toolHue = s => COL.soft;
// draw an icon centred on (x, y), `size` px across; o: alpha, glow (0..1), lw (px), fill (a soft disc behind it)
function icon(name, x, y, size, color, o = {}) {
  const P = iconPath(name); const a = o.alpha === undefined ? 1 : o.alpha; if (!P || a <= 0.003) return;
  const k = size / 24, lw = o.lw || cl(size / 13, 1.15, 2.4);
  c.save(); c.translate(x - size / 2, y - size / 2); c.scale(k, k);
  c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = color; c.lineWidth = lw / k;
  if (o.glow) { ga(a * 0.35 * o.glow); c.lineWidth = (lw * 3.2) / k; c.stroke(P); c.lineWidth = lw / k; }
  ga(a); c.stroke(P); c.restore();
}
// a tool's icon in a product-style tile: a filled rounded square (deep teal, lit from the top) with a white glyph; a role hue tints
// the tile instead (the attack, a break, by hand). A grey hue is a tile at rest: dimmer fill, grey glyph
function iconTile(name, x, y, size, hue, a = 1) {
  if (a <= 0.003) return;
  const r = size * 0.26, x0 = x - size / 2, y0 = y - size / 2, neutral = [COL.fg, COL.soft, COL.grey, COL.dim, COL.cool].indexOf(hue) >= 0, rest = hue === COL.grey || hue === COL.dim;
  const top = neutral ? BRH('#1A6B3B') : mix(hue, NEU('#151A16'), 0.62), bot = neutral ? BRH('#0C2A19') : mix(hue, NEU('#0E120F'), 0.82);
  const g = c.createLinearGradient(x0, y0, x0, y0 + size); g.addColorStop(0, top); g.addColorStop(1, bot);
  ga(a * (rest ? 0.7 : 1)); c.fillStyle = g; rrect(x0, y0, size, size, r); c.fill();
  const hl = c.createLinearGradient(x0, y0, x0, y0 + size * 0.55); hl.addColorStop(0, rgba(NEU('#DEE8E0'), 0.18)); hl.addColorStop(1, rgba(NEU('#DEE8E0'), 0));
  c.fillStyle = hl; c.fill();
  ga(a * 0.85); c.strokeStyle = neutral ? rgba(BRH('#96D9A7'), 0.48) : rgba(hue, 0.7); c.lineWidth = 1; rrect(x0 + 0.5, y0 + 0.5, size - 1, size - 1, r); c.stroke();
  icon(name, x, y, size * 0.58, neutral ? hue : mix(hue, '#FFFFFF', 0.5), { alpha: a, lw: cl(size / 12, 1.4, 2.8) });
}
// a badge: a disc tinted by a hue, a ring, and the glyph in the hue
function badge(name, x, y, r, hue, a = 1) {
  if (a <= 0.003) return;
  ga(a); c.fillStyle = mix(hue, NEU('#131814'), 0.8); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  ga(a * 0.7); c.strokeStyle = rgba(hue, 0.45); c.lineWidth = 1; c.beginPath(); c.arc(x, y, r - 0.5, 0, TAU); c.stroke();
  icon(name, x, y, r * 1.15, mix(hue, '#FFFFFF', 0.2), { alpha: a });
}

/* glass: a slate panel lit from the top, a cool hairline rim and a top highlight; a tint pools in the top-left corner and
   fades, as on the product's cards */
function glass(x, y, w, h, r, o = {}) {
  const a = o.alpha === undefined ? 1 : o.alpha; if (a <= 0.003) return;
  if (o.shadow) { c.save(); ga(a * 0.6); c.shadowColor = rgba(NEU('#040604'), 0.9); c.shadowBlur = o.shadow; c.shadowOffsetY = o.shadow * 0.35; c.fillStyle = NEU('#0A0E0B'); rrect(x, y, w, h, r); c.fill(); c.restore(); }
  const g = c.createLinearGradient(x, y, x, y + h); g.addColorStop(0, o.top || NEU('#232824')); g.addColorStop(1, o.bot || NEU('#141915'));
  ga(a); c.fillStyle = g; rrect(x, y, w, h, r); c.fill();
  if (o.tint) { const t = c.createLinearGradient(x, y, x + w * 0.7, y + h); t.addColorStop(0, rgba(o.tint, (o.tintA || 0.16) * 1.4)); t.addColorStop(1, rgba(o.tint, 0)); c.fillStyle = t; c.fill(); }
  ga(a); c.strokeStyle = o.stroke || (o.tint ? rgba(o.tint, 0.5) : rgba(NEU('#ABBAAE'), 0.42)); c.lineWidth = 1; rrect(x + 0.5, y + 0.5, w - 1, h - 1, r); c.stroke();
  ga(a * 0.9); c.strokeStyle = rgba(NEU('#E3EBE4'), 0.24); c.beginPath(); c.moveTo(x + r, y + 1.2); c.lineTo(x + w - r, y + 1.2); c.stroke();
}
// a projected quad as glass (for 3D panels): gradient along its screen height
function glassPoly(q, o = {}) {
  if (!poly(q)) return false;
  const a = o.alpha === undefined ? 1 : o.alpha, ys = q.map(p => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, o.top || NEU('#212622')); g.addColorStop(1, o.bot || NEU('#121713'));
  ga(a); c.fillStyle = g; c.fill();
  if (o.tint) { const xs = q.map(p => p[0]), t = c.createLinearGradient(Math.min(...xs), y0, Math.max(...xs), y1); t.addColorStop(0, rgba(o.tint, o.tintA || 0.14)); t.addColorStop(1, rgba(o.tint, 0)); c.fillStyle = t; c.fill(); }
  ga(a); c.strokeStyle = o.stroke || rgba(NEU('#BCC9BE'), 0.34); c.lineWidth = o.lw || 1; c.stroke();
  return true;
}
// a tool label: icon + name in a glass pill, tinted by the tool's hue. Anchored like chip() (left baseline); returns its width
function tchip(str, x, y, o = {}) {
  const a = o.alpha === undefined ? 1 : o.alpha; if (a <= 0.003) return 0;
  const size = o.size || 11, key = o.icon === false ? null : (o.key || toolKey(str)), hue = o.hue || COL.soft;
  const st = Object.assign(mono(size, o.color || (o.hue ? mix(o.hue, '#FFFFFF', 0.58) : COL.fg), o.ls === undefined ? 1.4 : o.ls), { alpha: a });
  const tw_ = tw(str, st), p = o.pad || 7, isz = key ? Math.round(size * 1.35) : 0, gap = key ? 6 : 0, w = tw_ + 2 * p + isz + gap, h = size + 2 * p - 1;
  const x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x, y0 = y - size - p + 2;
  glass(x0, y0, w, h, Math.min(6, h / 2), { alpha: a, tint: hue, tintA: o.hue ? 0.18 : 0.06, stroke: rgba(o.stroke || hue, o.hue ? 0.65 : 0.5), top: NEU('#1E231F'), bot: NEU('#111612') });
  if (key) icon(ICON_D[key] ? key : 'person', x0 + p + isz / 2, y0 + h / 2, isz, hue, { alpha: a });
  line(str, x0 + p + isz + gap, y, st);
  return w;
}
function tchipW(str, o = {}) {
  const size = o.size || 11, key = o.icon === false ? null : (o.key || toolKey(str)), p = o.pad || 7;
  return tw(str, mono(size, COL.fg, o.ls === undefined ? 1.4 : o.ls)) + 2 * p + (key ? Math.round(size * 1.35) + 6 : 0);
}
// a person's avatar: hue gradient, a glossy top, a ring; initials or a head-and-shoulders glyph
function avatar(x, y, r, label, hue, o = {}) {
  const a = o.alpha === undefined ? 1 : o.alpha; if (a <= 0.003 || r <= 0.5) return;
  const g = c.createLinearGradient(x - r, y - r, x + r, y + r); g.addColorStop(0, mix(hue, '#FDFFFF', 0.1)); g.addColorStop(1, mix(hue, NEU('#0E130F'), 0.62));
  if (o.halo) dot(x, y, r, hue, a * o.halo, 2.2);
  ga(a); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  const hl = c.createLinearGradient(x, y - r, x, y); hl.addColorStop(0, 'rgba(253,255,255,0.32)'); hl.addColorStop(1, 'rgba(253,255,255,0)');
  c.fillStyle = hl; c.beginPath(); c.ellipse(x, y - r * 0.42, r * 0.78, r * 0.5, 0, 0, TAU); c.fill();
  ga(a); c.strokeStyle = rgba(mix(hue, '#FDFFFF', 0.35), 0.9); c.lineWidth = Math.max(1, r * 0.08); c.beginPath(); c.arc(x, y, r - c.lineWidth / 2, 0, TAU); c.stroke();
  if (o.glyph || !label) {
    c.save(); c.beginPath(); c.arc(x, y, r * 0.94, 0, TAU); c.clip(); ga(a * 0.92); c.fillStyle = 'rgba(253,255,255,0.88)';
    c.beginPath(); c.arc(x, y - r * 0.2, r * 0.34, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(x, y + r * 0.78, r * 0.62, r * 0.5, 0, 0, TAU); c.fill(); c.restore();
  } else line(label, x, y + r * 0.3, { size: Math.round(r * 0.78), weight: 650, fam: SANS, color: '#FDFFFF', align: 'center', alpha: a });
}

/* the analyst, seen from behind at a console, lit by what they are looking at: drawn in local units (1 = one world unit), floor at 0,
   y up. Lit like a film figure, not a cut-out: a rim from the scene in front (`rim`, warmed at the top by `key`, the colour of what
   matters on screen), a cool fill that rounds the back, darker flanks, hair with a sheen, a collar and the neck.
   Life, all optional and all zero by default: `turn` (-1..1) turns the head, `lean` (0..1) leans in towards the screen,
   `breath` (a clock in seconds; pass a clock that rests at holds) lets the shoulders rise and fall */
function analystFigure(x, y, s, a, o = {}) {
  if (a <= 0.003 || s <= 0.5) return;
  const rim = o.rim || NEU('#E5E8E6'), key = o.key || COL.orange, turn = cl(o.turn || 0, -1, 1), lean = cl(o.lean || 0);
  const br = o.breath === undefined ? 0 : 0.5 + 0.5 * Math.sin(o.breath * 1.55);
  c.save(); c.translate(x, y); c.scale(s, -s);
  const L = 1 / s, path = pts => { c.beginPath(); pts(); };
  // the floor: a pool of screen light, and the shadow under the chair
  { const g = c.createRadialGradient(0, 0.02, 0, 0, 0.02, 1.7); g.addColorStop(0, rgba(rim, 0.16)); g.addColorStop(1, rgba(rim, 0));
    ga(a); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0.02, 1.7, 0.42, 0, 0, TAU); c.fill();
    ga(a * 0.75); c.fillStyle = NEU('#090F0B'); c.beginPath(); c.ellipse(0, 0.02, 0.62, 0.12, 0, 0, TAU); c.fill(); }
  // the desk beyond them: a top edge that catches the light, and a keyboard glow
  { ga(a); const g = c.createLinearGradient(0, 0.8, 0, 0.35); g.addColorStop(0, NEU('#212622')); g.addColorStop(1, NEU('#0E130F'));
    c.fillStyle = g; path(() => { c.moveTo(-1.05, 0.82); c.quadraticCurveTo(0, 0.9, 1.05, 0.82); c.lineTo(1.0, 0.36); c.quadraticCurveTo(0, 0.42, -1.0, 0.36); c.closePath(); }); c.fill();
    ga(a * 0.9); c.strokeStyle = rgba(rim, 0.7); c.lineWidth = 1.4 * L; path(() => { c.moveTo(-1.05, 0.82); c.quadraticCurveTo(0, 0.9, 1.05, 0.82); }); c.stroke();
    const kg = c.createRadialGradient(0.0, 0.88, 0, 0.0, 0.88, 0.5); kg.addColorStop(0, rgba(key, 0.35)); kg.addColorStop(1, rgba(key, 0));
    ga(a); c.fillStyle = kg; c.beginPath(); c.ellipse(0, 0.88, 0.55, 0.14, 0, 0, TAU); c.fill();
    // a mug on the desk, for scale and a human touch
    ga(a); c.fillStyle = NEU('#292D2A'); rrect(0.72, 0.84, 0.09, 0.12, 0.015); c.fill(); ga(a * 0.8); c.strokeStyle = rgba(rim, 0.5); c.lineWidth = 1 * L; c.beginPath(); c.arc(0.835, 0.9, 0.03, -Math.PI / 2, Math.PI / 2); c.stroke(); }
  // the person. Leaning in moves the upper body away from us (up the frame, a touch smaller); breathing lifts the shoulders a hair
  c.save(); c.translate(0, 0.72 + 0.05 * lean + 0.004 * br); c.scale(1 - 0.035 * lean, 1 - 0.035 * lean + 0.006 * br); c.translate(0, -0.72);
  const torso = () => path(() => {
    c.moveTo(-0.22, 0.72); c.bezierCurveTo(-0.27, 0.95, -0.36, 1.12, -0.36, 1.22);              // the left flank to the shoulder
    c.bezierCurveTo(-0.36, 1.33, -0.27, 1.38, -0.12, 1.4);                                       // the shoulder's round
    c.lineTo(-0.065, 1.43); c.lineTo(-0.06, 1.47); c.lineTo(0.06, 1.47); c.lineTo(0.065, 1.43);  // the neck
    c.lineTo(0.12, 1.4); c.bezierCurveTo(0.27, 1.38, 0.36, 1.33, 0.36, 1.22);
    c.bezierCurveTo(0.36, 1.12, 0.27, 0.95, 0.22, 0.72); c.closePath();
  });
  const arm = sgn => path(() => { c.moveTo(sgn * 0.33, 1.25); c.bezierCurveTo(sgn * 0.42, 1.12, sgn * 0.43, 0.98, sgn * 0.38, 0.88); c.lineTo(sgn * 0.3, 0.86); c.bezierCurveTo(sgn * 0.32, 0.98, sgn * 0.3, 1.1, sgn * 0.26, 1.18); c.closePath(); });
  // the base tone: dark below, lifting towards the light at the shoulders
  const body = c.createLinearGradient(0, 0.7, 0, 1.45); body.addColorStop(0, NEU('#101411')); body.addColorStop(1, NEU('#2F3530'));
  ga(a); c.fillStyle = body; torso(); c.fill(); for (const sgn of [-1, 1]) { arm(sgn); c.fill(); }
  // the form: a soft fill across the middle of the back, shoulder blades, a spine in shadow, darker flanks, the scene's light on the shoulders
  c.save(); torso(); c.clip();
  { const g = c.createRadialGradient(0, 1.2, 0.02, 0, 1.2, 0.4); g.addColorStop(0, rgba(NEU('#A8B4AB'), 0.20)); g.addColorStop(1, rgba(NEU('#A8B4AB'), 0)); ga(a); c.fillStyle = g; c.fillRect(-0.5, 0.6, 1, 1); }
  for (const sgn of [-1, 1]) { const g = c.createRadialGradient(sgn * 0.14, 1.26, 0, sgn * 0.14, 1.26, 0.11); g.addColorStop(0, rgba(rim, 0.10)); g.addColorStop(1, rgba(rim, 0)); ga(a); c.fillStyle = g; c.fillRect(-0.5, 0.6, 1, 1); }
  { const g = c.createLinearGradient(-0.03, 0, 0.03, 0); g.addColorStop(0, rgba(NEU('#060806'), 0)); g.addColorStop(0.5, rgba(NEU('#060806'), 0.32)); g.addColorStop(1, rgba(NEU('#060806'), 0)); ga(a); c.fillStyle = g; c.fillRect(-0.03, 0.74, 0.06, 0.62); }
  { const g = c.createLinearGradient(-0.38, 0, 0.38, 0); g.addColorStop(0, rgba(NEU('#060806'), 0.6)); g.addColorStop(0.3, rgba(NEU('#060806'), 0)); g.addColorStop(0.7, rgba(NEU('#060806'), 0)); g.addColorStop(1, rgba(NEU('#060806'), 0.6)); ga(a); c.fillStyle = g; c.fillRect(-0.5, 0.6, 1, 1); }
  { const g = c.createLinearGradient(0, 1.26, 0, 1.42); g.addColorStop(0, rgba(key, 0)); g.addColorStop(1, rgba(mix(rim, key, 0.5), 0.26)); ga(a); c.fillStyle = g; c.fillRect(-0.5, 1.2, 1, 0.3); }
  c.restore();
  // the collar, and the neck between collar and hair
  { ga(a); const g = c.createLinearGradient(0, 1.38, 0, 1.52); g.addColorStop(0, '#2A2626'); g.addColorStop(1, '#3B3432'); c.fillStyle = g; rrect(-0.052 + 0.01 * turn, 1.38, 0.104, 0.15, 0.03); c.fill();
    ga(a * 0.9); c.strokeStyle = NEU('#4A504B'); c.lineWidth = 2.4 * L; c.lineCap = 'round'; path(() => { c.moveTo(-0.115, 1.392); c.quadraticCurveTo(0, 1.362, 0.115, 1.392); }); c.stroke();
    ga(a * 0.6); c.strokeStyle = rgba(rim, 0.8); c.lineWidth = 1 * L; path(() => { c.moveTo(-0.11, 1.4); c.quadraticCurveTo(0, 1.372, 0.11, 1.4); }); c.stroke(); }
  // the head: it turns a little (the far ear tucks behind, a sliver of cheek catches the light on the near side)
  const hx = 0.024 * turn, hy = 1.6;
  for (const sgn of [-1, 1]) { const tuck = Math.max(0, sgn * turn), ex = hx + sgn * (0.118 - 0.022 * tuck);
    ga(a * (1 - 0.6 * tuck)); c.fillStyle = '#3A3332'; c.beginPath(); c.ellipse(ex, hy - 0.01, 0.022 * (1 - 0.5 * tuck), 0.04, 0, 0, TAU); c.fill();
    ga(a * 0.7 * (1 - tuck)); c.strokeStyle = rgba(rim, 0.75); c.lineWidth = 1 * L; const a0 = sgn > 0 ? -1.2 : Math.PI - 1.2; c.beginPath(); c.ellipse(ex, hy - 0.01, 0.022, 0.04, 0, a0, a0 + 2.4); c.stroke(); }
  if (Math.abs(turn) > 0.05) { const sg = Math.sign(turn); ga(a * 0.75 * Math.abs(turn)); c.strokeStyle = rgba(mix(rim, key, 0.3), 0.9); c.lineWidth = 1.6 * L;
    c.beginPath(); c.ellipse(hx + sg * 0.012, hy - 0.035, 0.105, 0.11, 0, sg > 0 ? -0.75 : Math.PI + 0.2, sg > 0 ? -0.2 : Math.PI + 0.75); c.stroke(); }
  { const hair = c.createLinearGradient(0, hy - 0.14, 0, hy + 0.15); hair.addColorStop(0, NEU('#141815')); hair.addColorStop(1, NEU('#313632'));
    ga(a); c.fillStyle = hair; c.beginPath(); c.ellipse(hx, hy, 0.112, 0.138, 0, 0, TAU); c.fill();
    // the nape: hair tapering into the neck
    c.beginPath(); c.moveTo(hx - 0.07, hy - 0.08); c.quadraticCurveTo(hx, hy - 0.17, hx + 0.07, hy - 0.08); c.closePath(); c.fill();
    // a sheen where the light from the front grazes the crown
    const sh = c.createRadialGradient(hx - 0.03, hy + 0.08, 0, hx - 0.03, hy + 0.08, 0.09); sh.addColorStop(0, rgba(rim, 0.22)); sh.addColorStop(1, rgba(rim, 0));
    c.save(); c.beginPath(); c.ellipse(hx, hy, 0.112, 0.138, 0, 0, TAU); c.clip(); ga(a); c.fillStyle = sh; c.fillRect(hx - 0.2, hy - 0.2, 0.4, 0.4); c.restore(); }
  // the rim light: the screens light the outline (shoulders, arms, the crown), with a soft bloom; brighter at the top, warmed by the key
  c.save(); c.shadowColor = rgba(mix(rim, key, 0.25), 0.85); c.shadowBlur = Math.max(2, 5 * s / 60);
  ga(a); c.lineWidth = 1.9 * L; c.lineCap = 'round';
  const rimL = c.createLinearGradient(0, 0.84, 0, 1.42); rimL.addColorStop(0, rgba(rim, 0.25)); rimL.addColorStop(0.55, rgba(rim, 0.85)); rimL.addColorStop(1, rgba(mix(rim, key, 0.35), 1));
  c.strokeStyle = rimL;
  for (const sgn of [-1, 1]) { path(() => { c.moveTo(sgn * 0.3, 0.86); c.bezierCurveTo(sgn * 0.41, 0.98, sgn * 0.43, 1.12, sgn * 0.36, 1.24); c.bezierCurveTo(sgn * 0.33, 1.33, sgn * 0.26, 1.38, sgn * 0.12, 1.4); }); c.stroke(); }
  const rimH = c.createLinearGradient(0, hy - 0.06, 0, hy + 0.14); rimH.addColorStop(0, rgba(rim, 0)); rimH.addColorStop(1, rgba(mix(rim, key, 0.45), 1));
  c.strokeStyle = rimH; c.lineWidth = 1.7 * L; c.beginPath(); c.ellipse(hx, hy, 0.112, 0.138, 0, 0.12, Math.PI - 0.12); c.stroke();
  c.restore();
  // the headset: a band over the crown, ear cups with a small status light
  ga(a); c.strokeStyle = NEU('#414642'); c.lineWidth = 3.2 * L; c.beginPath(); c.ellipse(hx, hy + 0.005, 0.124, 0.15, 0, 0.12, Math.PI - 0.12); c.stroke();
  ga(a * 0.85); c.strokeStyle = rgba(rim, 0.7); c.lineWidth = 1 * L; c.beginPath(); c.ellipse(hx, hy + 0.012, 0.124, 0.15, 0, 0.5, Math.PI - 0.5); c.stroke();
  for (const sgn of [-1, 1]) { const tuck = Math.max(0, sgn * turn); ga(a * (1 - 0.5 * tuck)); c.fillStyle = NEU('#313633'); c.beginPath(); c.ellipse(hx + sgn * (0.128 - 0.02 * tuck), hy - 0.01, 0.034 * (1 - 0.4 * tuck), 0.052, 0, 0, TAU); c.fill(); }
  dot(hx + 0.142 - 0.02 * Math.max(0, turn), hy - 0.03, 0.009, COL.green, a, 2.5);
  c.restore();
  // the chair back, closest to us: mesh, a lumbar band, a lit edge; then the column and the five-star base
  { const cb = c.createLinearGradient(0, 0.6, 0, 1.14); cb.addColorStop(0, NEU('#0E130F')); cb.addColorStop(1, NEU('#1B201D'));
    ga(a); c.fillStyle = cb; path(() => { c.moveTo(-0.3, 0.6); c.bezierCurveTo(-0.33, 0.8, -0.33, 1.0, -0.27, 1.1); c.quadraticCurveTo(0, 1.17, 0.27, 1.1); c.bezierCurveTo(0.33, 1.0, 0.33, 0.8, 0.3, 0.6); c.closePath(); }); c.fill();
    c.save(); c.clip(); ga(a * 0.18); c.strokeStyle = NEU('#B0B4B1'); c.lineWidth = 0.8 * L;
    for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(i * 0.05, 0.58); c.lineTo(i * 0.05 + 0.04, 1.2); c.stroke(); }
    ga(a * 0.35); c.fillStyle = NEU('#2D312E'); c.fillRect(-0.3, 0.76, 0.6, 0.06); c.restore();
    ga(a * 0.9); c.strokeStyle = rgba(rim, 0.55); c.lineWidth = 1.2 * L; path(() => { c.moveTo(-0.27, 1.1); c.quadraticCurveTo(0, 1.17, 0.27, 1.1); }); c.stroke();
    ga(a); c.fillStyle = NEU('#151916'); c.fillRect(-0.025, 0.14, 0.05, 0.46);
    ga(a * 0.8); c.fillStyle = rgba(NEU('#D1D5D2'), 0.22); c.fillRect(-0.012, 0.16, 0.012, 0.42);
    ga(a); c.strokeStyle = NEU('#232724'); c.lineWidth = 3 * L; c.lineCap = 'round';
    for (let i = 0; i < 5; i++) { const t = -Math.PI / 2 + i * TAU / 5, ex = 0.34 * Math.cos(t), ey = 0.07 * Math.sin(t) + 0.08; c.beginPath(); c.moveTo(0, 0.14); c.lineTo(ex, ey); c.stroke(); dot(ex, ey - 0.012, 0.022, NEU('#131814'), a); }
  }
  c.restore(); c.lineCap = 'butt';
}


/* the backdrop: a near-black floor (L* 6, never pure black), a lift behind the middle of the frame, and a faint brand-green haze from
   the top edge (the ambient light of the product dashboards) */
function backdrop(a = 1) {
  if (LOOK !== LOOKS.glass && LOOK.backdrop) { LOOK.backdrop(a); c.globalAlpha = 1; return; }   // another look's stage (02d_look.js)
  backdropGlass(a);
}
// the house stage: the floor, a soft glow behind the subject, the top light (looks may build on it: 'studio')
function backdropGlass(a = 1) {
  c.globalAlpha = a; c.fillStyle = COL.bg; c.fillRect(-10, -10, SW + 20, SH + 20);
  const g = c.createRadialGradient(800, 420, 40, 800, 470, 1000); g.addColorStop(0, COL.glow); g.addColorStop(0.5, COL.glow2); g.addColorStop(1, rgba(NEU('#0F1410'), 0));
  c.fillStyle = g; c.fillRect(-10, -10, SW + 20, SH + 20);
  const h = c.createRadialGradient(800, -300, 80, 800, -300, 980); h.addColorStop(0, rgba(COL.teal, 0.11)); h.addColorStop(0.55, rgba(COL.haze, 0.10)); h.addColorStop(1, rgba(COL.haze, 0));
  c.fillStyle = h; c.fillRect(-10, -10, SW + 20, SH + 20); c.globalAlpha = 1;
}

/* ---------- product devices (from the dashboard recording) ---------- */
// rings of dots: the polar grid behind the product's charts. n rings from r0 to r1, a dot every `gap` px; alternate rings counter-turn
function dotRings(x, y, r0, r1, n, a, o = {}) {
  if (a <= 0.003) return; const gap = o.gap || 9, rot = o.rot || 0, rd = o.dr || 1.1;
  ga(a); c.fillStyle = o.col || NEU('#79827B'); c.beginPath();
  for (let i = 0; i < n; i++) {
    const r = lp(r0, r1, n > 1 ? i / (n - 1) : 0), m = Math.max(12, Math.round(TAU * r / gap));
    for (let j = 0; j < m; j++) { const t = rot * (i % 2 ? -1 : 1) + j * TAU / m, px = x + r * Math.cos(t), py = y + r * Math.sin(t); c.moveTo(px + rd, py); c.arc(px, py, rd, 0, TAU); }
  }
  c.fill();
}
// a ring of particles (the product's loading ring): scattered at form = 0, gathered at form = 1 into two soft bands, one inside and one
// outside radius r, with a clear gap at the line itself (o.gap, o.spread: fractions of r). It turns slowly and twinkles
function particleRing(x, y, r, n, T, form, a, o = {}) {
  if (a <= 0.003) return; const cols = o.cols || [COL.fg, COL.soft, COL.teal, COL.cool], gap = o.gap === undefined ? 0.07 : o.gap, spread = o.spread === undefined ? 0.2 : o.spread, spin = o.spin === undefined ? 0.05 : o.spin;
  for (let i = 0; i < n; i++) {
    const h1 = hs(i, 1.3), h2 = hs(i, 2.7), h3 = hs(i, 3.1), side = hs(i, 6.1) < 0.58 ? -1 : 1, th = (i / n) * TAU + h1 * 0.25 + T * spin * (0.6 + 0.8 * h3);
    const off = side * r * (gap + spread * h2 * h2), rr = r + off + (1 - form) * (hs(i, 4.9) - 0.5) * r * 1.3, tw = 0.6 + 0.4 * Math.sin(T * (1.4 + 2.2 * h3) + h1 * 20);
    const fade = 1 - 0.55 * (h2 * h2);                       // the bands thin out away from the line
    dot(x + rr * Math.cos(th), y + rr * Math.sin(th), 1.1 + 1.9 * h3, cols[i % cols.length], a * tw * fade * (0.3 + 0.7 * form), i % 5 === 0 ? 3.4 : 0);
  }
}
// a gauge: a thick round-capped arc on a faint track, brightening towards its head, with a glow at the head. frac 0..1, from the top, clockwise
function gauge(x, y, r, frac, a, o = {}) {
  if (a <= 0.003) return; const lw = o.lw || 8, c0 = o.c0 || COL.dim, c1 = o.c1 || COL.fg, t0 = -Math.PI / 2, f = cl(frac), t1 = t0 + TAU * f;
  ga(a); c.lineCap = 'round'; c.strokeStyle = o.track || rgba(NEU('#7D887F'), 0.20); c.lineWidth = lw; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
  if (f > 0.002) {
    const g = c.createConicGradient(t0, x, y); g.addColorStop(0, c0); g.addColorStop(f, c1); if (f < 1) g.addColorStop(Math.min(1, f + 0.002), c0);
    c.strokeStyle = g; ga(a * 0.22); c.lineWidth = lw * 2.6; c.beginPath(); c.arc(x, y, r, t0, t1); c.stroke();
    ga(a); c.lineWidth = lw; c.beginPath(); c.arc(x, y, r, t0, t1); c.stroke();
    dot(x + r * Math.cos(t1), y + r * Math.sin(t1), lw * 0.55, o.head || c1, a, 3.4);
  }
  c.lineCap = 'butt';
}
// a lit sector: a wedge of the disc that glows from the centre out, with a bright rim (a highlighted slice)
function sectorGlow(x, y, r0, r1, th, half, hue, a) {
  if (a <= 0.003) return; const g = c.createRadialGradient(x, y, r0, x, y, r1);
  g.addColorStop(0, rgba(hue, 0)); g.addColorStop(0.3, rgba(hue, 0.22)); g.addColorStop(0.85, rgba(hue, 0.12)); g.addColorStop(1, rgba(hue, 0.02));
  ga(a); c.fillStyle = g; c.beginPath(); c.arc(x, y, r1, th - half, th + half); c.arc(x, y, r0, th + half, th - half, true); c.closePath(); c.fill();
  ga(a * 0.7); c.strokeStyle = rgba(hue, 0.7); c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, r1 - 1, th - half, th + half); c.stroke();
}
// a scale of tick marks round a ring (the outer scale of a polar chart)
function ticks(x, y, r, n, len, a, col = NEU('#545955'), rot = 0) {
  if (a <= 0.003) return; ga(a); c.strokeStyle = col; c.lineWidth = 1; c.beginPath();
  for (let i = 0; i < n; i++) { const t = rot + i * TAU / n, l = i % 5 === 0 ? len * 1.8 : len; c.moveTo(x + r * Math.cos(t), y + r * Math.sin(t)); c.lineTo(x + (r + l) * Math.cos(t), y + (r + l) * Math.sin(t)); }
  c.stroke();
}

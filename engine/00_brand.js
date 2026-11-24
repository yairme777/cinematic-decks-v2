/* =============================================================================
   Cinematic deck engine: brand themes (loaded before 00_core.js, which builds COL from THEME).
   A theme is a near-black floor, a brand column (main, deep, line, pale, hi: one hue from bright to pale), up to two
   more colour families, and the meaning colours, moved only where the brand would collide with them:
     emerald   green #00CC66 (the default), on a green-black floor
     ember     bronze gold #C58908 with deep petrol #127379, on warm graphite
     magma     saffron #FE9A3A with teal #0FAAA2, on warm graphite
     glacier   turquoise #39CABF with sapphire #0F79BF (also its glow), on cool graphite (not navy)
     triad     green #00CC66, bronze gold #C58908 and sapphire #0F79BF, on neutral graphite
   Meaning colours: attack #F24A5E, break #EFA21B, manual #8DB8EC, works #ADD8B1. The gold and saffron families sit
   on the break's amber, so ember, magma and triad move the break to a caution yellow #FAED6E (light enough for text);
   the attack, manual work and what works keep their values in every theme.
   Choosing a theme (default 'emerald'): cat_film.py --theme ID prepends `const BUILD_THEME = 'ID';`; a page may override
   it at run time with globalThis.__THEME_ID before calling the film builder (the gallery and ?theme= do this).
   How a theme recolours the engine, without touching the scenes' design:
     - neutrals (floor, glass, plates, graphite text) are written in the code as default-theme literals wrapped in NEU('#...'):
       NEU keeps each colour's lightness and turns its faint green whisper toward the theme's floor tint;
     - brand-derived shades are wrapped in BRH('#...'): BRH turns the default green's hue to the theme's brand hue
       (the darkest shades to the theme's `brh` hue where it sets one: a gold turns olive when dark, bronze does not);
     - meaning colours (attack, break, manual, works) are COL roles: their meanings never change, only their values,
       and only when a brand hue would collide with them (the role moves, never the brand).
   Under 'emerald' NEU and BRH return their input unchanged, so the default theme renders exactly as before.
   DE00(a, b) measures how far apart two colours look (CIEDE2000, as theme_check.py does), for modules that pick a colour
   by its distance from the brand.
   Add a theme: one entry in THEMES, then `python3 -I scripts/theme_check.py` (it fails on collisions and dim values).
   ========================================================================== */
const BASE_FLOOR = '#0F1410', BASE_HUE = 150;
// fields: name, use, floor (its tint is what NEU turns neutrals toward), brand (main, deep, line, pale, hi: one hue from
// bright to pale), sec (a second family: data flows such as the factory's lanes, and the nebulae of the aurora and
// constellation looks; main, line, pale), ter (a third family, multi-product stories),
// roles (attack, attackDk, brk, manual, works), chromeAcc (the presenter chrome accent; default brand.line),
// glow (a hue the backdrop's soft light leans toward; default none),
// glowK (how far it leans, default 0.13; yellows go muddy above ~0.06),
// brh (an HSL hue for BRH's darkest shades, easing to the brand's own by mid lightness; default: the brand's own hue)
const THEMES = {
  emerald: { name: 'Emerald', use: 'Any story (the default)',
    brand: { main: '#00CC66', deep: '#238A4D', line: '#40A557', pale: '#ADD8B1', hi: '#D6ECD8' } },
  ember: { name: 'Ember', use: 'Corporate, executive and board stories', floor: '#13100E',
    brand: { main: '#C58908', deep: '#986111', line: '#B37B23', pale: '#ECC692', hi: '#F8DEC1' }, brh: 31,
    sec: { main: '#127379', line: '#1B838A', pale: '#98CDCD' },
    roles: { brk: '#FAED6E' } },
  magma: { name: 'Magma', use: 'Warm, energetic stories (a saffron lead)', floor: '#140F0E',
    brand: { main: '#FE9A3A', deep: '#AE6928', line: '#D37F2F', pale: '#F9C8A3', hi: '#FEE0C5' },
    sec: { main: '#0FAAA2', line: '#15968E', pale: '#AADED9' },
    roles: { brk: '#FAED6E' } },
  glacier: { name: 'Glacier', use: 'Cool, calm stories (a turquoise lead)', floor: '#0F1215',
    brand: { main: '#39CABF', deep: '#35867F', line: '#3EA29A', pale: '#ADDAD5', hi: '#C8E9E4' },
    sec: { main: '#0F79BF', line: '#2E81C4', pale: '#B6CEED' },
    glow: '#0F79BF' },
  triad: { name: 'Triad', use: 'Multi-part stories: three colour families in one film', floor: '#111213',
    brand: { main: '#00CC66', deep: '#238A4D', line: '#40A557', pale: '#ADD8B1', hi: '#D6ECD8' },
    sec: { main: '#C58908', line: '#B37B23', pale: '#ECC692' }, ter: { main: '#0F79BF', line: '#2E81C4', pale: '#B6CEED' },
    roles: { brk: '#FAED6E' }, chromeAcc: '#40A557' },
};
const THEME_ID = (typeof globalThis !== 'undefined' && globalThis.__THEME_ID) || (typeof BUILD_THEME !== 'undefined' ? BUILD_THEME : 'emerald');
if (!THEMES[THEME_ID]) throw new Error('unknown theme "' + THEME_ID + '"; themes: ' + Object.keys(THEMES).join(', '));
const THEME = THEMES[THEME_ID];

// colour maths for NEU and BRH (own names: 00_core's hex/mix are defined after this file)
const _h2 = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const _2h = a => '#' + a.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('').toUpperCase();
function _hsl(h) {
  const [r, g, b] = _h2(h).map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1)), hh = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(hh * 60 + 360) % 360, s, l];
}
function _rgb(H, s, l) {
  const C = (1 - Math.abs(2 * l - 1)) * s, X = C * (1 - Math.abs(((H / 60) % 2) - 1)), m = l - C / 2;
  const [r, g, b] = H < 60 ? [C, X, 0] : H < 120 ? [X, C, 0] : H < 180 ? [0, C, X] : H < 240 ? [0, X, C] : H < 300 ? [X, 0, C] : [C, 0, X];
  return _2h([(r + m) * 255, (g + m) * 255, (b + m) * 255]);
}
// a neutral's tint is its offset from its own grey (the plane orthogonal to (1,1,1)). NEU takes the part of that offset
// that lies along the default floor's green whisper and moves it onto the theme floor's tint (scaled to match); any
// other tint (the cool blue in the text white) is kept. The grey stays, so lightness and every L* rule hold.
const _off = a => { const m = (a[0] + a[1] + a[2]) / 3; return [a[0] - m, a[1] - m, a[2] - m]; };
const _TINT = (() => {
  const f = THEME.floor || BASE_FLOOR; if (f.toUpperCase() === BASE_FLOOR) return null;
  const A = _off(_h2(BASE_FLOOR)), V = _off(_h2(f)), nA = Math.hypot(...A), nV = Math.hypot(...V);
  return { a: A.map(x => x / nA), v: nV ? V.map(x => x / nV) : [0, 0, 0], k: nV / nA };
})();
const _NM = new Map(), _BM = new Map();
const _mixh = (x, y, u) => { const A = _h2(x), Bv = _h2(y); return _2h(A.map((v, i) => v + (Bv[i] - v) * u)); };
function NEU(h) {
  if (!_TINT) return h;
  let v = _NM.get(h); if (v !== undefined) return v;
  const c0 = _h2(h), m = (c0[0] + c0[1] + c0[2]) / 3, o = _off(c0), { a, v: tv, k } = _TINT;
  const g = o[0] * a[0] + o[1] * a[1] + o[2] * a[2];              // how much green whisper this neutral carries
  v = _2h([0, 1, 2].map(i => m + o[i] - g * a[i] + g * k * tv[i])); _NM.set(h, v); return v;
}
// BRH: a shade drawn from the default green (an icon tile's deep fill, a lit rim, the haze) moved onto the theme's brand hue,
// keeping its lightness and its saturation relative to the green. A theme's `brh` hue takes over in the darkest shades
// (HSL lightness up to 0.15), easing back to the brand's hue by 0.45: dark gold reads olive, dark bronze reads as metal.
const _BH = _hsl(THEME.brand.main)[0], _BS = _hsl(THEME.brand.main)[1] / _hsl('#00CC66')[1], _BD = THEME.brh;
function BRH(h) {
  if (Math.abs(_BH - BASE_HUE) < 0.5) return h;
  let v = _BM.get(h); if (v !== undefined) return v;
  const [, s, l] = _hsl(h);
  let H = _BH;
  if (_BD !== undefined) { const w = 1 - Math.min(1, Math.max(0, (l - 0.15) / 0.3)), d = ((_BD - _BH + 540) % 360) - 180; H = (_BH + d * w + 360) % 360; }
  v = _rgb(H, Math.min(1, s * _BS), l); _BM.set(h, v); return v;
}
// DE00: how far apart two '#RRGGBB' colours look, CIEDE2000 (sRGB, D65; the formula scripts/theme_check.py uses). About 2 is
// a just-visible step; the theme rules keep a brand 20 from every meaning colour
const _lab = h => { const f = t => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116), [R, G, B] = _h2(h).map(v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  const X = f((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047), Y = f(0.2126 * R + 0.7152 * G + 0.0722 * B), Z = f((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883);
  return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)]; };
function DE00(x, y) {
  const [L1, a1, b1] = _lab(x), [L2, a2, b2] = _lab(y), r = Math.PI / 180, Cm = (Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2;
  const G = 0.5 * (1 - Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7))), A1 = a1 * (1 + G), A2 = a2 * (1 + G), C1 = Math.hypot(A1, b1), C2 = Math.hypot(A2, b2);
  const h1 = (Math.atan2(b1, A1) / r + 360) % 360, h2 = (Math.atan2(b2, A2) / r + 360) % 360, dL = L2 - L1, dC = C2 - C1;
  const dh = C1 * C2 === 0 ? 0 : Math.abs(h2 - h1) <= 180 ? h2 - h1 : h2 > h1 ? h2 - h1 - 360 : h2 - h1 + 360, dH = 2 * Math.sqrt(C1 * C2) * Math.sin(dh * r / 2);
  const Lm = (L1 + L2) / 2, Cp = (C1 + C2) / 2, hm = C1 * C2 === 0 ? h1 + h2 : Math.abs(h1 - h2) <= 180 ? (h1 + h2) / 2 : h1 + h2 < 360 ? (h1 + h2 + 360) / 2 : (h1 + h2 - 360) / 2;
  const T = 1 - 0.17 * Math.cos((hm - 30) * r) + 0.24 * Math.cos(2 * hm * r) + 0.32 * Math.cos((3 * hm + 6) * r) - 0.2 * Math.cos((4 * hm - 63) * r);
  const SL = 1 + 0.015 * (Lm - 50) ** 2 / Math.sqrt(20 + (Lm - 50) ** 2), SC = 1 + 0.045 * Cp, SH = 1 + 0.015 * Cp * T;
  const RT = -2 * Math.sqrt(Cp ** 7 / (Cp ** 7 + 25 ** 7)) * Math.sin(60 * Math.exp(-(((hm - 275) / 25) ** 2)) * r);
  return Math.sqrt((dL / SL) ** 2 + (dC / SC) ** 2 + (dH / SH) ** 2 + RT * (dC / SC) * (dH / SH));
}
// the resolved palette (00_core.js turns it into COL) and the presenter chrome's tokens (build_deck.py reads them)
const THEME_COL = (() => {
  const r = THEME.roles || {}, b = THEME.brand, s = THEME.sec || null, t = THEME.ter || null;
  return { bg: NEU('#0F1410'), fg: NEU('#F4F7FC'), soft: NEU('#E0E3E1'), grey: NEU('#C1C5C2'), dim: NEU('#79807A'), rule: NEU('#3A433C'),
    line: NEU('#5C675E'), panel: NEU('#161B17'), panel2: NEU('#1D231E'), edge: NEU('#58615A'), cool: NEU('#CDD1CE'),
    amber: r.manual || '#8DB8EC', green: r.works || '#ADD8B1', orange: r.attack || '#F24A5E', red: r.brk || '#EFA21B',
    glow: THEME.glow ? _mixh(NEU('#1F2821'), THEME.glow, THEME.glowK || 0.13) : NEU('#1F2821'),
    glow2: THEME.glow ? _mixh(NEU('#151B16'), THEME.glow, (THEME.glowK || 0.13) * 0.46) : NEU('#151B16'),
    teal: b.main, blue: s ? s.main : '#4F8FD6', violet: '#6B63D6', haze: BRH('#0B2E1C'),
    brand: b.main, brandDeep: b.deep, brandLine: b.line, brandPale: b.pale, brandHi: b.hi,
    sec: s ? s.main : b.main, secLine: s ? s.line : b.line, secPale: s ? s.pale : b.pale,
    ter: t ? t.main : (s ? s.main : b.main), terLine: t ? t.line : (s ? s.line : b.line), terPale: t ? t.pale : (s ? s.pale : b.pale) };
})();
const THEME_CHROME = (() => {
  const C = THEME_COL, r = THEME.roles || {}, sh = _h2(NEU('#060907')).join(',');
  return {
    css: { '--c-board': C.bg, '--c-board2': NEU('#161B17'), '--c-char': NEU('#2B302C'), '--c-char2': NEU('#343A35'), '--c-ink': NEU('#161B17'),
      '--c-ink2': NEU('#232824'), '--c-mute': NEU('#545955'), '--c-graphite': NEU('#9CA09D'), '--c-graphiteink': NEU('#343A35'), '--c-neu': NEU('#C8CBC9'),
      '--c-neulit': NEU('#F1F5FB'), '--c-neuink': NEU('#343A35'), '--c-bad': C.orange, '--c-acc': C.orange, '--c-accdk': r.attackDk || '#8E2236',
      '--c-good': C.green, '--c-goodfill': C.green, '--c-shade': sh },
    root: { '--acc': THEME.chromeAcc || THEME.brand.line, '--overlay': NEU('#262B27'), '--surface': NEU('#1A1E1B'), '--surface-2': NEU('#232824'),
      '--bg': C.bg, '--ink': NEU('#F1F5FB'), '--ink-2': NEU('#E0E3E1'), '--ink-3': NEU('#C8CBC9') },
    pal: { ground: C.bg, panel: NEU('#161B17'), rule: NEU('#343A35'), text: NEU('#F1F5FB'), text2: NEU('#C9CDCA'), data: NEU('#C8CBC9'),
      ok: C.green, deny: C.orange, panel2: NEU('#1D231E'), rule2: NEU('#404741') },
  };
})();

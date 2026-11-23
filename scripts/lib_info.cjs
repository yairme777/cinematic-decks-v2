// The animation library's catalogue as JSON: every module's LIB_INFO entry plus its default instance's id, length and
// holds (built with LIB_INFO.<id>.demo as opts when the module needs some). Used by new_film.py and build_gallery.py.
//   node lib_info.cjs [LIBRARY_DIR] [ENGINE_DIR]   -> JSON on stdout; modules that fail to build are listed with "error"
const fs = require('fs'), path = require('path');
const K = path.join(__dirname, '..'), LIBD = path.resolve(process.argv[2] || path.join(K, 'library')), ENG = path.resolve(process.argv[3] || path.join(K, 'engine'));
const files = [...fs.readdirSync(ENG).filter(f => f.endsWith('.js')).map(f => path.join(ENG, f)),
               ...fs.readdirSync(LIBD).filter(f => f.endsWith('.js')).map(f => path.join(LIBD, f))].sort((a, b) => path.basename(a) < path.basename(b) ? -1 : 1);
const src = files.map(f => fs.readFileSync(f, 'utf8')).join('\n');
const lib = new Function('SW', 'SH', 'R', 'spring', 'setWorld', 'setHud', 'document', src + ';return { LIB, LIB_INFO, THEMES };')(1600, 900, {}, () => 1, () => {}, () => {}, {});
const out = {};
for (const id of Object.keys(lib.LIB_INFO)) {
  const info = Object.assign({}, lib.LIB_INFO[id]);
  try { const s = lib.LIB[id](info.demo || {}); Object.assign(info, { sceneId: s.id, L: +s.L.toFixed(3), marks: s.marks.map(m => +m.toFixed(3)), holds: s.marks.length, look: s.look || 'glass' }); }
  catch (e) { info.error = String(e && e.message || e); }
  out[id] = info;
}
console.log(JSON.stringify({ modules: out, themes: Object.fromEntries(Object.entries(lib.THEMES).map(([k, v]) => [k, { name: v.name, use: v.use }])) }, null, 1));

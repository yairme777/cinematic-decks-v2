// Render the console screens to PNG for the window cards: 1600 x 1000, fonts loaded, one file per page.
//   NODE_PATH=<global node_modules with playwright> node render.cjs [OUTDIR] [page ...]
// OUTDIR defaults to this folder's parent (shots/); pages default to every *.html here. It also prints the box of every
// element with an id, in 0..1 image coordinates [x, y, w, h], which is how the card choreography (push, ring, arrow) is
// measured: the treatment's table was read from this output.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
(async () => {
  const here = __dirname, out = path.resolve(process.argv[2] || path.join(here, '..'));
  const pages = process.argv.length > 3 ? process.argv.slice(3) : fs.readdirSync(here).filter(f => f.endsWith('.html')).map(f => f.replace(/\.html$/, ''));
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 });
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  for (const name of pages) {
    await p.goto('file://' + path.join(here, name + '.html'));
    await p.evaluate(async () => { await document.fonts.ready; await document.fonts.load('500 30px Manrope'); await document.fonts.load('300 60px Manrope'); await document.fonts.load('400 15px Inter'); await document.fonts.load('500 15px Inter'); });
    const fonts = await p.evaluate(() => [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family).filter((v, i, a) => a.indexOf(v) === i));
    const boxes = await p.evaluate(() => [...document.querySelectorAll('[id]')].map(el => { const r = el.getBoundingClientRect(); return [el.id, +(r.left / 1600).toFixed(4), +(r.top / 1000).toFixed(4), +(r.width / 1600).toFixed(4), +(r.height / 1000).toFixed(4)]; }));
    const over = await p.evaluate(() => [...document.querySelectorAll('.main *')].filter(el => el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflow !== 'visible' && el.clientWidth > 0).map(el => el.className || el.tagName).slice(0, 8));
    const file = path.join(out, name + '.png');
    await p.screenshot({ path: file, clip: { x: 0, y: 0, width: 1600, height: 1000 } });
    console.log(name, '->', file, '| fonts:', fonts.join(', '), over.length ? '| clipped: ' + over.join(', ') : '');
    for (const bx of boxes) console.log('   ', bx[0].padEnd(12), JSON.stringify(bx.slice(1)));
  }
  console.log('errors:', errs.length ? errs.slice(0, 8) : 'none');
  await b.close();
})();

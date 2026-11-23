// Shared by the browser tools: resolve paths, find Playwright (NODE_PATH or the global install), open a page and wait for
// window.__ready, and say why when it never comes (a wrong path opens a directory listing, which never becomes ready).
const path = require('path'), fs = require('fs');
// a failed check exits with its message, not a stack trace
process.on('unhandledRejection', e => { console.error('error:', e && e.message ? e.message : e); process.exit(1); });
function playwright() {
  for (const p of ['playwright', '/opt/node22/lib/node_modules/playwright']) { try { return require(p); } catch (e) { /* next */ } }
  throw new Error('Playwright not found: set NODE_PATH to the global node_modules (e.g. /opt/node22/lib/node_modules)');
}
function need(file, ext) {
  const f = path.resolve(file);
  if (!fs.existsSync(f) || !fs.statSync(f).isFile()) throw new Error(`not a file: ${f}`);
  if (ext && !f.endsWith(ext)) throw new Error(`expected a ${ext} file: ${f}`);
  return f;
}
function outDir(d) { const o = path.resolve(d); fs.mkdirSync(o, { recursive: true }); return o; }
async function open(file, o = {}) {
  const { chromium } = playwright();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: o.width || 1600, height: Math.round((o.width || 1600) * 9 / 16) } });
  const errs = [];
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  if (o.init) await page.addInitScript(o.init, o.initArg);
  await page.goto('file://' + need(file, '.html') + (o.query || '?t=0'));
  try { await page.waitForFunction(() => window.__ready === true, null, { timeout: o.timeout || 120000 }); }
  catch (e) {
    const st = await page.evaluate(() => [typeof window.seek, typeof window.deck, window.__ready, document.readyState, document.title]).catch(() => 'unreadable');
    console.error('NOT READY: [seek, deck, __ready, readyState, title] =', JSON.stringify(st), '\n', errs.slice(0, 10).join('\n'));
    await browser.close(); process.exit(1);
  }
  return { browser, page, errs };
}
const usage = (file, n) => { if (process.argv.length - 2 < n) { console.log(fs.readFileSync(file, 'utf8').split('\n').filter(l => l.startsWith('//')).join('\n')); process.exit(1); } };
module.exports = { open, need, outDir, usage };

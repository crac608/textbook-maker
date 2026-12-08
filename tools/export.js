#!/usr/bin/env node
/* 교재 파일(.textbook.json)을 PDF · PNG 로 내보낸다 (Playwright + Chromium 필요)
   사용법:
     node tools/export.js <교재.json | sample> [--format a4|wide|both] [--out 폴더] [--png] [--pdf]
   --png, --pdf 를 둘 다 빼면 둘 다 만든다. */
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const serve = require('./serve-in-browser.js');

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const src = args[0];
if (!src || src.startsWith('--')) { console.error('사용법: node tools/export.js <교재.json | sample> [--format a4|wide|both] [--out 폴더] [--png] [--pdf]'); process.exit(1); }
const formats = (opt('--format', 'both') === 'both') ? ['a4', 'wide'] : [opt('--format')];
const outDir = path.resolve(opt('--out', 'out'));
let wantPng = args.includes('--png'), wantPdf = args.includes('--pdf');
if (!wantPng && !wantPdf) wantPng = wantPdf = true;
const book = src === 'sample' ? null : JSON.parse(fs.readFileSync(src, 'utf8'));
const base = src === 'sample' ? 'sample' : path.basename(src).replace(/(\.textbook)?\.json$/i, '');

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  for (const fmt of formats) {
    const ctx = await browser.newContext({ deviceScaleFactor: fmt === 'a4' ? 2.5 : 1, viewport: { width: 2000, height: 1200 } });
    const url = await serve(ctx);
    const page = await ctx.newPage();
    page.on('pageerror', e => console.error('[page error]', e.message));
    await page.goto(url + 'builder/render.html');
    const r = await page.evaluate(([b, f]) => window.renderBook(b, f), [book, fmt]);
    const tag = fmt === 'a4' ? 'A4' : '1920x1080';
    console.log(`${tag}: ${r.count}쪽` + (r.over ? ` (한 쪽보다 긴 블록 ${r.over}개)` : ''));
    if (wantPdf) {
      const f = path.join(outDir, `${base}_${tag}.pdf`);
      await page.pdf({ path: f, preferCSSPageSize: true, printBackground: true });
      console.log('  →', path.relative(process.cwd(), f));
    }
    if (wantPng) {
      const dir = path.join(outDir, `${base}_${tag}_png`); fs.mkdirSync(dir, { recursive: true });
      const els = await page.$$('#pages > .tb-page');
      for (let i = 0; i < els.length; i++) await els[i].screenshot({ path: path.join(dir, String(i + 1).padStart(3, '0') + '.png') });
      console.log('  →', path.relative(process.cwd(), dir) + '/ (' + els.length + '장)');
    }
    await ctx.close();
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });

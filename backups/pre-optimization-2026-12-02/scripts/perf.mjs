// 轻量性能测量（未安装 Lighthouse 时的替代）：统计构建产物体积，并用 Playwright 在本地读取
// Navigation Timing / LCP / CLS。数值来自本机回环地址，不代表真实网络下的线上表现。
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const walk = (d) => readdirSync(d).flatMap((f) => { const p = path.join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const files = walk(dist);
const sum = (ext) => files.filter((f) => f.endsWith(ext)).reduce((a, f) => a + statSync(f).size, 0);
const assets = files.filter((f) => /\.(js|css)$/.test(f)).map((f) => ({ file: path.relative(dist, f).replace(/\\/g, '/'), bytes: statSync(f).size, gzip: gzipSync(readFileSync(f)).length }));

const server = createServer((req, res) => {
  let file = path.join(dist, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!existsSync(file)) { res.writeHead(404).end(); return; }
  const type = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' }[path.extname(file)] ?? 'application/octet-stream';
  res.writeHead(200, { 'Content-Type': type }).end(readFileSync(file));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
const pages = ['/', '/brands/', '/brands/lingdongyun/', '/compatibility/', '/pricing/', '/articles/v2ray-jichang-2027-checklist/', '/tools/budget/'];
const timings = [];
for (const p of pages) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.addInitScript(() => {
    window.__lcp = 0; window.__cls = 0;
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto(BASE + p, { waitUntil: 'load' });
  await page.waitForTimeout(500);
  const t = await page.evaluate(() => {
    const n = performance.getEntriesByType('navigation')[0];
    const res = performance.getEntriesByType('resource');
    return { domContentLoaded: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd), lcp: Math.round(window.__lcp), cls: Math.round(window.__cls * 1000) / 1000, htmlBytes: n.transferSize || n.encodedBodySize, requests: res.length + 1 };
  });
  timings.push({ page: p, ...t });
  await ctx.close();
}
await browser.close();
server.close();
const report = { at: new Date().toISOString(), note: '本机回环测量，非真实网络；未运行 Lighthouse', totals: { html: sum('.html'), css: sum('.css'), js: sum('.js'), png: sum('.png'), files: files.length }, assets, timings };
writeFileSync(path.join(root, 'reports/perf.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report.totals));
console.table(assets);
console.table(timings);

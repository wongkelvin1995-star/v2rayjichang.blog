// 推广链接可达性与页面标题核验（只做 GET 抓取首页 HTML，不提交任何数据）。
// 结果写入 reports/link-check.json，供 BRAND_LINK_AUDIT.md 引用。
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const links = JSON.parse(readFileSync(new URL('../src/data/brand-links.json', import.meta.url), 'utf8'));
const results = [];
for (const l of links) {
  const started = Date.now();
  const r = { slug: l.slug, name: l.name, url: l.url, configuredStatus: l.status };
  try {
    const res = await fetch(l.url.split('#')[0], { redirect: 'follow', signal: AbortSignal.timeout(15000), headers: { 'user-agent': 'Mozilla/5.0 (link-audit)' } });
    const html = await res.text();
    r.httpStatus = res.status;
    r.finalUrl = res.url;
    r.title = (html.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1]?.trim() ?? null;
    r.ok = res.ok;
  } catch (e) {
    r.ok = false;
    r.error = String(e.message || e);
  }
  r.ms = Date.now() - started;
  results.push(r);
  console.log(`${r.ok ? '✔' : '✘'} ${l.name.padEnd(6)} ${r.httpStatus ?? '-'} ${r.title ?? r.error ?? ''}`);
}
mkdirSync(new URL('../reports/', import.meta.url), { recursive: true });
writeFileSync(new URL('../reports/link-check.json', import.meta.url), JSON.stringify({ checkedAt: new Date().toISOString(), results }, null, 2));

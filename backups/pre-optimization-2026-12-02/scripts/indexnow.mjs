// IndexNow 提交：只提交“新增 / 内容实际变化 / 删除”的 URL，不做全站每日提交。
// 用法：
//   node scripts/indexnow.mjs            → 预演（dry-run），列出将提交的 URL，不发送请求
//   node scripts/indexnow.mjs --submit   → 实际提交，并把返回状态写入 reports/indexnow-log.json
// 变化检测：对 dist 中每个可索引页面的 <main> 内容做 SHA-256，与 reports/indexnow-state.json 比较。
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(readFileSync(path.join(root, 'indexnow.config.json'), 'utf8'));
const pages = JSON.parse(readFileSync(path.join(root, 'reports/pages.json'), 'utf8')).filter((p) => !p.path.startsWith('/404') && !(p.robots ?? '').includes('noindex'));
const statePath = path.join(root, 'reports/indexnow-state.json');
const logPath = path.join(root, 'reports/indexnow-log.json');
const prev = existsSync(statePath) ? JSON.parse(readFileSync(statePath, 'utf8')) : {};
const submit = process.argv.includes('--submit');

const next = {};
const changed = [];
for (const p of pages) {
  const file = path.join(root, 'dist', p.path, 'index.html');
  if (!existsSync(file)) continue;
  const html = readFileSync(file, 'utf8');
  const main = (html.match(/<main[\s\S]*<\/main>/) || [html])[0];
  const hash = createHash('sha256').update(main).digest('hex');
  next[p.path] = hash;
  if (prev[p.path] !== hash) changed.push(p.path);
}
const removed = Object.keys(prev).filter((p) => !(p in next));
const urls = [...changed, ...removed].map((p) => `https://${cfg.host}${p}`);

console.log(`IndexNow：新增/变化 ${changed.length}，删除 ${removed.length}，共 ${urls.length} 个 URL${submit ? '' : '（预演模式，未提交）'}`);
if (!urls.length) process.exit(0);
if (!submit) {
  urls.slice(0, 20).forEach((u) => console.log('  ' + u));
  if (urls.length > 20) console.log(`  … 另 ${urls.length - 20} 个`);
  process.exit(0);
}

const res = await fetch(cfg.endpoint, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: cfg.host, key: cfg.key, keyLocation: cfg.keyLocation, urlList: urls.slice(0, 10000) }),
});
const log = existsSync(logPath) ? JSON.parse(readFileSync(logPath, 'utf8')) : [];
log.push({ at: new Date().toISOString(), status: res.status, statusText: res.statusText, count: urls.length, removed: removed.length });
writeFileSync(logPath, JSON.stringify(log, null, 2));
console.log(`提交返回：HTTP ${res.status} ${res.statusText}`);
if (res.status === 200 || res.status === 202) writeFileSync(statePath, JSON.stringify(next, null, 2));
else process.exitCode = 1;

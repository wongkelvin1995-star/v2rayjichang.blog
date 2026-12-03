// 独立 SEO 自动审查（基于 dist 构建产物）。错误(error)导致退出码 1；警告(warn)仅报告。
// 检查：Title/Description 重复与长度、H1、Canonical、Sitemap 死链与 noindex、Robots、内链与锚点、
// 结构化数据解析、图片 ALT、孤立页面、元刷新重定向、推广链接 rel、暂停链接、关键词映射冲突、违禁表述。
import { readFileSync, existsSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const SITE = 'https://v2rayjichang.blog';
const errors = [];
const warns = [];
const E = (m) => errors.push(m);
const W = (m) => warns.push(m);

function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = path.join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') ? [p] : [];
  });
}
const files = walk(dist);
const pages = new Map();
for (const f of files) {
  const rel = '/' + path.relative(dist, f).replace(/\\/g, '/').replace(/index\.html$/, '');
  pages.set(rel, readFileSync(f, 'utf8'));
}
const exists = (p) => pages.has(p) || existsSync(path.join(dist, p.replace(/^\//, '')));
const stripTags = (s) => s.replace(/<[^>]+>/g, '').trim();

const titles = new Map();
const descs = new Map();
const inbound = new Map([...pages.keys()].map((k) => [k, 0]));
const brands = JSON.parse(readFileSync(path.join(root, 'src/data/brands.json'), 'utf8'));
const paused = brands.filter((b) => b.affiliate.status === 'paused').map((b) => b.affiliate.url);
const affiliateUrls = new Set(brands.map((b) => b.affiliate.url));

for (const [p, html] of pages) {
  const is404 = p.startsWith('/404');
  const noindex = /<meta name="robots" content="[^"]*noindex/.test(html);
  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1];
  const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1];
  if (!title) E(`${p} 缺少 <title>`);
  else {
    if (!is404) titles.set(title, [...(titles.get(title) ?? []), p]);
    const len = [...title].length;
    if (len > 70) W(`${p} Title 过长（${len}字）`);
  }
  if (!desc) E(`${p} 缺少 meta description`);
  else {
    if (!is404) descs.set(desc, [...(descs.get(desc) ?? []), p]);
    const len = [...desc].length;
    if (len < 50 || len > 170) W(`${p} Description 长度 ${len}（建议 50–170）`);
  }
  const h1s = html.match(/<h1[\s>]/g) ?? [];
  if (h1s.length !== 1) E(`${p} H1 数量为 ${h1s.length}`);
  const canonical = (html.match(/<link rel="canonical" href="([^"]*)"/) || [])[1];
  if (!is404) {
    if (canonical !== SITE + p) E(`${p} canonical 不是自引用：${canonical}`);
  }
  if (/http-equiv="refresh"/i.test(html)) E(`${p} 使用 meta refresh 重定向`);
  if (/localhost|127\.0\.0\.1/.test(html)) E(`${p} 含 localhost 地址`);
  // H2/H3 层级：H3 前必须出现过 H2（文档内）
  const main = (html.match(/<main[\s\S]*<\/main>/) || [''])[0];
  const firstH3 = main.search(/<h3[\s>]/);
  const firstH2 = main.search(/<h2[\s>]/);
  if (firstH3 >= 0 && (firstH2 < 0 || firstH3 < firstH2)) W(`${p} 在首个 H2 之前出现 H3`);
  // 结构化数据
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const data = JSON.parse(m[1]);
      const types = JSON.stringify(data).match(/"@type":"(Review|AggregateRating)"/);
      if (types) E(`${p} 结构化数据包含禁止的 ${types[1]}`);
    } catch { E(`${p} JSON-LD 无法解析`); }
  }
  // 图片 ALT
  for (const m of html.matchAll(/<img\b[^>]*>/g)) if (!/\balt="[^"]*"/.test(m[0])) E(`${p} 图片缺少 alt：${m[0].slice(0, 80)}`);
  // 链接
  for (const m of html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/g)) {
    const href = m[1].replace(/&amp;/g, '&');
    const tag = m[0];
    if (affiliateUrls.has(href)) {
      if (!/rel="sponsored nofollow noopener noreferrer"/.test(tag)) E(`${p} 推广链接 rel 不完整：${href}`);
      if (paused.includes(href)) E(`${p} 出现已暂停的推广链接：${href}`);
      continue;
    }
    if (href.startsWith('/') && !href.startsWith('//')) {
      const [pathPart, hash] = href.split('#');
      const clean = pathPart.split('?')[0];
      if (clean && !clean.endsWith('/') && !/\.[a-z0-9]+$/i.test(clean)) W(`${p} 内链缺少结尾斜杠：${href}`);
      if (clean && !exists(clean)) E(`${p} 内链死链：${href}`);
      else if (clean && pages.has(clean) && clean !== p) inbound.set(clean, (inbound.get(clean) ?? 0) + 1);
      if (hash && pages.has(clean || p)) {
        const target = pages.get(clean || p);
        if (!new RegExp(`id="${hash.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`).test(target)) W(`${p} 锚点不存在：${href}`);
      }
    }
  }
  // 违禁表述（不得声称实测/官方）
  const text = stripTags(main);
  for (const bad of ['亲测', '本站实测数据显示', '官方认证', 'V2Ray官方网站推荐', '保证收录']) {
    let i = text.indexOf(bad);
    while (i >= 0) {
      const before = text.slice(Math.max(0, i - 10), i);
      // 否定语境（如“不代表任何官方认证”“不是亲测”）属于正确声明，不计为违规
      if (!/(不|无|非|没有|未|并非|不是|不代表|不得|禁止)/.test(before)) { E(`${p} 含违禁表述「${bad}」：…${text.slice(Math.max(0, i - 12), i + 12)}…`); break; }
      i = text.indexOf(bad, i + 1);
    }
  }
  if (noindex && p !== '/account/' && !is404) W(`${p} 设置了 noindex`);
}

for (const [t, ps] of titles) if (ps.length > 1) E(`Title 重复「${t}」：${ps.join(', ')}`);
for (const [d, ps] of descs) if (ps.length > 1) E(`Description 重复：${ps.join(', ')}（${d.slice(0, 30)}…）`);
for (const [p, n] of inbound) if (n === 0 && p !== '/' && !p.startsWith('/404')) E(`孤立页面（无站内入链）：${p}`);

// Robots
const robots = readFileSync(path.join(dist, 'robots.txt'), 'utf8');
if (/Disallow:\s*\/\s*$/m.test(robots)) E('robots.txt 阻止了全站抓取');
if (!robots.includes(`Sitemap: ${SITE}/sitemap.xml`)) E('robots.txt 缺少 Sitemap 声明');

// Sitemap
const idx = readFileSync(path.join(dist, 'sitemap.xml'), 'utf8');
const sitemapFiles = [...idx.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(SITE + '/', ''));
let sitemapUrls = 0;
for (const sf of sitemapFiles) {
  if (!existsSync(path.join(dist, sf))) { E(`Sitemap 索引引用不存在的文件：${sf}`); continue; }
  const xml = readFileSync(path.join(dist, sf), 'utf8');
  for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    sitemapUrls++;
    const u = m[1].replace(SITE, '');
    if (!pages.has(u)) E(`Sitemap 死链：${m[1]}`);
    else if (/<meta name="robots" content="[^"]*noindex/.test(pages.get(u))) E(`Sitemap 包含 noindex 页面：${u}`);
  }
}
for (const f of ['sitemap-brands.xml', 'sitemap-articles.xml', 'sitemap-protocols.xml', 'sitemap-clients.xml', 'sitemap-pages.xml']) if (!existsSync(path.join(dist, f))) E(`缺少 ${f}`);

// IndexNow key
const inCfg = JSON.parse(readFileSync(path.join(root, 'indexnow.config.json'), 'utf8'));
if (!existsSync(path.join(dist, `${inCfg.key}.txt`))) E('IndexNow 密钥文件未发布');
else if (readFileSync(path.join(dist, `${inCfg.key}.txt`), 'utf8').trim() !== inCfg.key) E('IndexNow 密钥文件内容不匹配');

// 关键词映射冲突：目标 URL 必须存在且可索引；同一关键词只能指向一个 URL
const km = JSON.parse(readFileSync(path.join(root, 'src/data/seo-keyword-map.json'), 'utf8'));
const seenKw = new Map();
for (const k of km) {
  const u = k['Target URL'].replace(SITE, '');
  const [pp, hash] = u.split('#');
  if (!pages.has(pp)) E(`关键词 ${k['Keyword ID']} 目标页面不存在：${u}`);
  else if (hash && !pages.get(pp).includes(`id="${hash}"`)) E(`关键词 ${k['Keyword ID']} 目标锚点不存在：${u}`);
  if (seenKw.has(k.Keyword)) E(`关键词重复：${k.Keyword}`);
  seenKw.set(k.Keyword, u);
}
if (km.length !== 400) E(`关键词数量 ${km.length} ≠ 400`);

const report = { at: new Date().toISOString(), pages: pages.size, sitemapUrls, errors, warns };
writeFileSync(path.join(root, 'reports/seo-audit.json'), JSON.stringify(report, null, 2));
console.log(`SEO 审查：${pages.size} 个页面，Sitemap ${sitemapUrls} 个 URL，错误 ${errors.length}，警告 ${warns.length}`);
errors.slice(0, 40).forEach((e) => console.log('  ✘ ' + e));
warns.slice(0, 40).forEach((w) => console.log('  ! ' + w));
if (errors.length) process.exitCode = 1;

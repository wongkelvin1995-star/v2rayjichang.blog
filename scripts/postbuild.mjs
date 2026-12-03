// 构建后处理：
// 1) 扫描 dist 中的 HTML，排除 noindex/404，按栏目生成分组 Sitemap + sitemap.xml 索引；lastmod 取页面 <meta name="lastmod">。
// 2) 由 seo/redirect-map.json 生成 dist/_redirects（301，Cloudflare Pages / Netlify 格式）。
// 3) 输出 reports/pages.json、reports/page-titles.json，并生成 seo/url-registry.json、seo/canonical-map.json、seo/cannibalization-report.md。
// 4) 若设置环境变量 BING_SITE_AUTH_XML，则生成 BingSiteAuth.xml（无值时不生成，避免伪造验证文件）。
import { readdirSync, readFileSync, writeFileSync, statSync, mkdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const SITE = 'https://v2rayjichang.blog';

function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = path.join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') ? [p] : [];
  });
}
const pick = (html, re) => (html.match(re) || [])[1] ?? null;
const strip = (s) => (s ?? '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

const pages = walk(dist).map((file) => {
  const rel = '/' + path.relative(dist, file).replace(/\\/g, '/').replace(/index\.html$/, '');
  const html = readFileSync(file, 'utf8');
  return {
    path: rel,
    title: pick(html, /<title>([^<]*)<\/title>/),
    description: pick(html, /<meta name="description" content="([^"]*)"/),
    canonical: pick(html, /<link rel="canonical" href="([^"]*)"/),
    robots: pick(html, /<meta name="robots" content="([^"]*)"/),
    lastmod: pick(html, /<meta name="lastmod" content="([^"]*)"/),
    h1: strip(pick(html, /<h1[^>]*>([\s\S]*?)<\/h1>/)),
  };
});

const indexable = pages.filter((p) => !p.path.startsWith('/404') && !(p.robots ?? '').includes('noindex'));
const group = (p) => {
  const u = p.path;
  if (u.startsWith('/brands/') || u.startsWith('/airports/')) return 'airports';
  if (u.startsWith('/articles/')) return 'articles';
  if (/^\/(v2ray|core|protocols|compare\/|nodes|github|speedtest|subscription|security)/.test(u)) return 'knowledge';
  if (/^\/(clients|download|compatibility)\//.test(u)) return 'clients';
  if (/^\/(guides|troubleshooting)\//.test(u)) return 'guides';
  if (u.startsWith('/tools/')) return 'tools';
  return 'pages';
};
const groups = { pages: [], airports: [], knowledge: [], clients: [], guides: [], tools: [], articles: [] };
for (const p of indexable) groups[group(p)].push(p);

const esc = (s) => s.replace(/&/g, '&amp;');
for (const [name, list] of Object.entries(groups)) {
  list.sort((a, b) => a.path.localeCompare(b.path));
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${list
    .map((p) => `  <url><loc>${esc(SITE + p.path)}</loc>${p.lastmod ? `<lastmod>${p.lastmod}</lastmod>` : ''}</url>`)
    .join('\n')}\n</urlset>\n`;
  writeFileSync(path.join(dist, `sitemap-${name}.xml`), xml);
}
const latest = (list) => list.map((p) => p.lastmod).filter(Boolean).sort().pop();
const index = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.entries(groups)
  .map(([name, list]) => `  <sitemap><loc>${SITE}/sitemap-${name}.xml</loc>${latest(list) ? `<lastmod>${latest(list)}</lastmod>` : ''}</sitemap>`)
  .join('\n')}\n</sitemapindex>\n`;
writeFileSync(path.join(dist, 'sitemap.xml'), index);

// 301 跳转
const redirectMap = JSON.parse(readFileSync(path.join(root, 'seo/redirect-map.json'), 'utf8'));
const builtPaths = new Set(pages.map((p) => p.path));
const badRedirects = redirectMap.redirects.filter((r) => !builtPaths.has(r.to.split('#')[0]) || builtPaths.has(r.from));
writeFileSync(path.join(dist, '_redirects'), redirectMap.redirects.map((r) => `${r.from} ${r.to} 301\n${r.from.replace(/\/$/, '')} ${r.to} 301`).join('\n') + '\n');

if (process.env.BING_SITE_AUTH_XML) {
  writeFileSync(path.join(dist, 'BingSiteAuth.xml'), `<?xml version="1.0"?>\n<users>\n\t<user>${process.env.BING_SITE_AUTH_XML}</user>\n</users>\n`);
  console.log('✔ 已生成 BingSiteAuth.xml');
}

mkdirSync(path.join(root, 'reports'), { recursive: true });
writeFileSync(path.join(root, 'reports/pages.json'), JSON.stringify(pages, null, 2));
writeFileSync(path.join(root, 'reports/page-titles.json'), JSON.stringify(Object.fromEntries(pages.map((p) => [p.path, p.title])), null, 2));
execFileSync(process.execPath, [path.join(root, 'scripts/build-keywords.mjs')], { stdio: 'inherit' });

// URL 注册表、canonical 表与蚕食报告
const km = JSON.parse(readFileSync(path.join(root, 'seo/keyword-map.json'), 'utf8'));
const kwByUrl = {};
for (const k of km.keywords) { const u = k['Target URL'].replace(SITE, '').split('#')[0]; (kwByUrl[u] ??= []).push(k.Keyword); }
const registry = [
  ...pages.filter((p) => !p.path.startsWith('/404')).map((p) => ({ url: p.path, status: (p.robots ?? '').includes('noindex') ? 'noindex' : 'published', title: p.title, h1: p.h1, keywords: kwByUrl[p.path] ?? [] })),
  ...redirectMap.redirects.map((r) => ({ url: r.from, status: 'redirect-301', to: r.to, reason: r.reason })),
  ...km.keywords.filter((k) => k.Status === 'planned').map((k) => ({ url: k['Target URL'].replace(SITE, ''), status: 'planned-unpublished', keywords: [k.Keyword], reason: k['Unpublished Reason'] })),
].sort((a, b) => a.url.localeCompare(b.url));
mkdirSync(path.join(root, 'seo'), { recursive: true });
writeFileSync(path.join(root, 'seo/url-registry.json'), JSON.stringify(registry, null, 2) + '\n');
writeFileSync(path.join(root, 'seo/canonical-map.json'), JSON.stringify(Object.fromEntries(indexable.map((p) => [p.path, p.canonical])), null, 2) + '\n');

const dup = (key) => {
  const m = {};
  for (const p of indexable) if (p[key]) (m[p[key]] ??= []).push(p.path);
  return Object.entries(m).filter(([, v]) => v.length > 1);
};
const dupTitles = dup('title');
const dupH1 = dup('h1');
const canonIssues = indexable.filter((p) => p.canonical !== SITE + p.path);
const paramUrls = pages.filter((p) => p.path.includes('?'));
const report = [
  '# 关键词蚕食检测报告', '', `生成时间：构建时自动生成（scripts/postbuild.mjs）。可索引页面 ${indexable.length} 个。`, '',
  '| 检查项 | 结果 |', '|---|---|',
  `| 重复 Title | ${dupTitles.length} |`, `| 重复 H1 | ${dupH1.length} |`, `| 关键词指向多个 URL | ${km.conflicts.length} |`,
  `| canonical 非自引用 | ${canonIssues.length} |`, `| 参数 URL 页面 | ${paramUrls.length} |`, `| 301 目标不存在或来源仍有页面 | ${badRedirects.length} |`,
  `| 已合并的重复意图（301） | ${redirectMap.redirects.length} |`, '',
  ...(dupTitles.length ? ['## 重复 Title', ...dupTitles.map(([t, v]) => `- ${t}：${v.join('、')}`), ''] : []),
  ...(dupH1.length ? ['## 重复 H1', ...dupH1.map(([t, v]) => `- ${t}：${v.join('、')}`), ''] : []),
  ...(km.conflicts.length ? ['## 关键词冲突', ...km.conflicts.map((c) => `- ${c.keyword}：${c.urls.join('、')}`), ''] : []),
  ...(badRedirects.length ? ['## 跳转问题', ...badRedirects.map((r) => `- ${r.from} → ${r.to}`), ''] : []),
  '## 已处理的意图合并', ...redirectMap.redirects.map((r) => `- \`${r.from}\` → \`${r.to}\`：${r.reason}`), '',
].join('\n');
writeFileSync(path.join(root, 'seo/cannibalization-report.md'), report);
if (existsSync(path.join(root, 'audits'))) writeFileSync(path.join(root, 'audits/seo-cannibalization.md'), report);

console.log(`✔ Sitemap：${indexable.length} 个可索引页面（${Object.entries(groups).map(([k, v]) => `${k} ${v.length}`).join('，')}）；排除 ${pages.length - indexable.length} 个 noindex/404 页面`);
console.log(`✔ _redirects：${redirectMap.redirects.length} 条 301；问题 ${badRedirects.length} 条；重复 Title ${dupTitles.length}，重复 H1 ${dupH1.length}`);

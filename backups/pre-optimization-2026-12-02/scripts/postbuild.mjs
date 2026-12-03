// 构建后处理：
// 1) 扫描 dist 中的 HTML，排除 noindex/404，按栏目生成分组 Sitemap + sitemap.xml 索引；lastmod 取页面 <meta name="lastmod">（真实内容日期）。
// 2) 输出 reports/page-titles.json 与 reports/pages.json，供关键词映射与 SEO 审计使用。
// 3) 若设置环境变量 BING_SITE_AUTH_XML，则生成 BingSiteAuth.xml（无值时不生成，避免伪造验证文件）。
import { readdirSync, readFileSync, writeFileSync, statSync, mkdirSync } from 'node:fs';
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
  };
});

const indexable = pages.filter((p) => !p.path.startsWith('/404') && !(p.robots ?? '').includes('noindex'));
const group = (p) => {
  if (p.path.startsWith('/brands/') && p.path !== '/brands/') return 'brands';
  if (p.path.startsWith('/articles/') && p.path !== '/articles/') return 'articles';
  if (p.path.startsWith('/protocols/')) return 'protocols';
  if (p.path.startsWith('/clients/')) return 'clients';
  return 'pages';
};
const groups = { pages: [], brands: [], articles: [], protocols: [], clients: [] };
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

if (process.env.BING_SITE_AUTH_XML) {
  writeFileSync(path.join(dist, 'BingSiteAuth.xml'), `<?xml version="1.0"?>\n<users>\n\t<user>${process.env.BING_SITE_AUTH_XML}</user>\n</users>\n`);
  console.log('✔ 已生成 BingSiteAuth.xml');
}

mkdirSync(path.join(root, 'reports'), { recursive: true });
writeFileSync(path.join(root, 'reports/pages.json'), JSON.stringify(pages, null, 2));
writeFileSync(path.join(root, 'reports/page-titles.json'), JSON.stringify(Object.fromEntries(pages.map((p) => [p.path, p.title])), null, 2));
execFileSync(process.execPath, [path.join(root, 'scripts/build-keywords.mjs')], { stdio: 'inherit' });

console.log(`✔ Sitemap：${indexable.length} 个可索引页面（${Object.entries(groups).map(([k, v]) => `${k} ${v.length}`).join('，')}）；排除 ${pages.length - indexable.length} 个 noindex/404 页面`);

// 关键词归属表（2026）：一个搜索意图只对应一个 URL。
// 输出：seo/keyword-map.json、seo/search-intent-map.json、src/data/seo-keyword-map.json（供审计/测试）、seo-keyword-map.csv、SEO_KEYWORD_MAP.md
// 分级 SSS/SS/S/A+/A/B 为站内内部分级，不是 Bing / Google 官方权重；Bing 与 Google 数据字段保持为空，直到有真实站长后台数据。
// status = planned 的 URL 尚未达到发布标准（缺少可核查内容），不生成可索引页面。
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const brands = JSON.parse(readFileSync(path.join(root, 'src/data/brands.json'), 'utf8'));
const titlesPath = path.join(root, 'reports/page-titles.json');
const titles = existsSync(titlesPath) ? JSON.parse(readFileSync(titlesPath, 'utf8')) : {};

// [关键词, 分级, URL, 意图, 状态?, 未发布原因?]
const PLANNED = '缺少可核查的品牌协议或测试数据，暂不生成可索引页面';
const SPEC = [
  ['V2Ray机场推荐', 'SSS', '/', 'commercial'], ['V2Ray机场推荐2026', 'SSS', '/', 'commercial'], ['2026 V2Ray机场推荐', 'SSS', '/', 'commercial'],
  ['V2Ray机场', 'SSS', '/airports/', 'commercial'], ['V2Ray', 'SSS', '/v2ray/', 'informational'],
  ['V2Ray VPN', 'SS', '/v2ray/vpn/', 'informational'], ['V2Ray节点', 'SS', '/nodes/', 'informational'], ['V2Ray下载', 'SS', '/download/', 'navigational'],
  ['V2Ray客户端', 'SS', '/clients/', 'navigational'], ['V2Ray订阅', 'SS', '/subscription/', 'informational'], ['V2Ray机场排行', 'SS', '/ranking/', 'commercial'],
  ['V2Ray机场价格', 'SS', '/pricing/', 'commercial'],
  ['V2Ray机场测评', 'S', '/reviews/', 'commercial', 'planned', '没有本站实际测试记录，不发布测评页'],
  ['V2Ray机场测速', 'S', '/speedtest/', 'informational'], ['V2Ray机场优惠码', 'S', '/deals/', 'transactional'], ['V2Ray教程', 'S', '/guides/', 'informational'],
  ['V2Ray协议', 'S', '/protocols/', 'informational'], ['v2rayN', 'S', '/clients/v2rayn/', 'navigational'], ['v2rayNG', 'S', '/clients/v2rayng/', 'navigational'],
  ['V2Ray GitHub', 'S', '/github/', 'navigational'], ['V2Ray兼容性', 'S', '/compatibility/', 'informational'], ['V2Ray机场对比', 'S', '/compare/', 'commercial'],
  ['便宜V2Ray机场', 'A+', '/airports/budget/', 'commercial'], ['V2Ray专线机场', 'A+', '/airports/dedicated/', 'informational'],
  ['稳定V2Ray机场', 'A+', '/airports/stable/', 'commercial', 'planned', PLANNED], ['高速V2Ray机场', 'A+', '/airports/high-speed/', 'commercial', 'planned', PLANNED],
  ['多设备V2Ray机场', 'A+', '/airports/multi-device/', 'commercial', 'planned', PLANNED], ['学生V2Ray机场', 'A+', '/airports/student/', 'commercial', 'planned', PLANNED],
  ['VMess机场', 'A+', '/airports/vmess/', 'commercial', 'planned', PLANNED], ['VLESS机场', 'A+', '/airports/vless/', 'commercial', 'planned', PLANNED],
  ['Trojan机场', 'A+', '/airports/trojan/', 'commercial', 'planned', PLANNED], ['REALITY机场', 'A+', '/airports/reality/', 'commercial', 'planned', PLANNED],
  ['V2Ray年付机场', 'A+', '/pricing/annual/', 'commercial'], ['V2Ray月付机场', 'A+', '/pricing/monthly/', 'commercial'],
  ['V2Ray按量付费机场', 'A+', '/pricing/pay-as-you-go/', 'commercial'], ['V2Ray机场性价比', 'A+', '/pricing/value/', 'commercial'],
  ['V2Ray机场怎么选', 'A+', '/guides/choose-airport/', 'informational'], ['V2Ray机场购买', 'A+', '/guides/purchase/', 'informational'],
  ['V2Ray机场怎么导入', 'A+', '/guides/import/', 'informational'], ['V2Ray TUN模式', 'A+', '/guides/tun/', 'informational'],
  ['VMess协议', 'A+', '/protocols/vmess/', 'informational'], ['VLESS协议', 'A+', '/protocols/vless/', 'informational'], ['Trojan协议', 'A+', '/protocols/trojan/', 'informational'],
  ['Shadowsocks协议', 'A+', '/protocols/shadowsocks/', 'informational'], ['REALITY技术', 'A+', '/protocols/reality/', 'informational'], ['XTLS Vision', 'A+', '/protocols/xtls-vision/', 'informational'],
  ['Xray Core', 'A+', '/core/xray/', 'informational'], ['V2Ray Core', 'A+', '/core/v2ray/', 'informational'], ['V2Fly', 'A+', '/core/v2fly/', 'informational'],
  ['VMess和VLESS区别', 'A+', '/compare/vmess-vless/', 'informational'], ['V2Ray和Xray区别', 'A+', '/compare/v2ray-xray/', 'informational'], ['V2Ray和Clash区别', 'A+', '/compare/v2ray-clash/', 'informational'],
  ['V2Ray Windows', 'A', '/download/windows/', 'navigational'], ['V2Ray Android', 'A', '/download/android/', 'navigational'], ['V2Ray iOS', 'A', '/download/ios/', 'navigational'],
  ['V2Ray macOS', 'A', '/download/macos/', 'navigational'], ['V2Ray Linux', 'A', '/download/linux/', 'navigational'], ['V2Ray路由器', 'A', '/download/router/', 'navigational'],
  ['v2rayN下载', 'A', '/clients/v2rayn/download/', 'navigational'], ['v2rayN使用教程', 'A', '/clients/v2rayn/guide/', 'informational'],
  ['v2rayNG下载', 'A', '/clients/v2rayng/download/', 'navigational'], ['v2rayNG使用教程', 'A', '/clients/v2rayng/guide/', 'informational'],
  ['V2Ray小火箭', 'A', '/clients/shadowrocket/', 'navigational'], ['V2Ray Clash兼容', 'A', '/compatibility/clash/', 'informational'],
  ['V2Ray sing-box兼容', 'A', '/compatibility/sing-box/', 'informational'], ['V2Ray Mihomo兼容', 'A', '/compatibility/mihomo/', 'informational'], ['V2Ray兼容矩阵', 'A', '/compatibility/matrix/', 'informational'],
  ['V2Ray无法连接', 'B', '/troubleshooting/connection/', 'informational'], ['V2Ray订阅更新失败', 'B', '/troubleshooting/subscription/', 'informational'],
  ['V2Ray节点超时', 'B', '/troubleshooting/timeout/', 'informational'], ['V2Ray核心启动失败', 'B', '/troubleshooting/core/', 'informational'],
  ['V2Ray TLS错误', 'B', '/troubleshooting/tls/', 'informational'], ['V2Ray DNS错误', 'B', '/troubleshooting/dns/', 'informational'], ['V2Ray系统代理异常', 'B', '/troubleshooting/system-proxy/', 'informational'],
  ['V2Ray流量计算', 'B', '/tools/traffic-calculator/', 'transactional'], ['V2Ray套餐计算', 'B', '/tools/pricing-calculator/', 'transactional'],
  ['V2Ray协议检测', 'B', '/tools/protocol-checker/', 'transactional'], ['V2Ray客户端匹配', 'B', '/tools/client-matcher/', 'transactional'],
  ['V2Ray订阅链接格式', 'B', '/subscription/formats/', 'informational'], ['V2Ray节点安全性', 'B', '/security/nodes/', 'informational'], ['V2Ray订阅安全', 'B', '/security/subscription/', 'informational'],
];

// 知识页 frontmatter 中的 primaryKeyword 也纳入归属表（若与上表重复且 URL 相同则合并；URL 不同则在审计中报冲突）
function walk(dir) { return readdirSync(dir).flatMap((f) => { const p = path.join(dir, f); return statSync(p).isDirectory() ? walk(p) : p.endsWith('.md') ? [p] : []; }); }
const docKw = walk(path.join(root, 'src/content/docs')).map((f) => {
  const s = readFileSync(f, 'utf8');
  const g = (k) => (s.match(new RegExp(`^${k}:\\s*"?([^"\\r\\n]+)"?`, 'm')) || [])[1]?.trim();
  return { kw: g('primaryKeyword'), url: g('path'), intent: g('intent') ?? 'informational' };
}).filter((d) => d.kw && d.url);

const rows = [];
const seen = new Map();
const norm = (k) => k.toLowerCase().replace(/\s+/g, '');
const conflicts = [];
function add(keyword, tier, url, intent, brand = '', status = 'published', reason = '') {
  const n = norm(keyword);
  if (seen.has(n)) {
    const prev = seen.get(n);
    if (prev.url !== url) conflicts.push({ keyword, urls: [prev.url, url] });
    return;
  }
  const r = { keyword, tier, url, intent, brand, status, reason };
  seen.set(n, r); rows.push(r);
}
for (const [k, t, u, i, st, rs] of SPEC) add(k, t, u, i, '', st ?? 'published', rs ?? '');
for (const d of docKw) add(d.kw, 'B', d.url, d.intent);
for (const b of [...brands].sort((a, z) => a.order - z.order)) {
  add(`${b.name}机场`, 'A', `/brands/${b.slug}/`, 'navigational', b.name);
  add(`${b.name}优惠码`, 'A', `/brands/${b.slug}/#coupon`, 'transactional', b.name);
  add(`${b.name}套餐价格`, 'A', `/brands/${b.slug}/#pricing`, 'commercial', b.name);
}

const SITE = 'https://v2rayjichang.blog';
const out = rows.map((r, i) => ({
  'Keyword ID': String(i + 1).padStart(3, '0'), Keyword: r.keyword, Priority: r.tier, 'Search Intent': r.intent,
  'Target URL': SITE + r.url, 'Target Title': titles[r.url.split('#')[0]] ?? '', 'Related Brand': r.brand, Status: r.status, 'Unpublished Reason': r.reason,
  'Bing Impressions': '', 'Bing Clicks': '', 'Bing Avg Position': '', 'Google Impressions': '', 'Google Clicks': '', 'Google Avg Position': '',
}));
mkdirSync(path.join(root, 'seo'), { recursive: true });
writeFileSync(path.join(root, 'seo/keyword-map.json'), JSON.stringify({ note: '分级为站内内部分级，不是搜索引擎官方权重；搜索数据字段为空，待真实站长后台数据回填。', conflicts, keywords: out }, null, 2) + '\n');
writeFileSync(path.join(root, 'src/data/seo-keyword-map.json'), JSON.stringify(out, null, 2) + '\n');

// 搜索意图表：同一 URL 下的关键词聚合
const byUrl = {};
for (const r of rows) { const u = r.url.split('#')[0]; (byUrl[u] ??= { url: u, intent: r.intent, status: r.status, primary: r.keyword, secondary: [] }); if (byUrl[u].primary !== r.keyword) byUrl[u].secondary.push(r.keyword); }
writeFileSync(path.join(root, 'seo/search-intent-map.json'), JSON.stringify(Object.values(byUrl), null, 2) + '\n');

const cols = Object.keys(out[0]);
const csvCell = (v) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
writeFileSync(path.join(root, 'seo-keyword-map.csv'), '﻿' + [cols.join(','), ...out.map((r) => cols.map((c) => csvCell(r[c])).join(','))].join('\n') + '\n', 'utf8');
const md = [
  '# SEO_KEYWORD_MAP · v2rayjichang.blog（2026）', '',
  `> 关键词归属表：每个搜索意图只对应一个 URL，共 ${out.length} 条（已发布 ${out.filter((r) => r.Status === 'published').length}，规划未发布 ${out.filter((r) => r.Status === 'planned').length}）。分级 SSS/SS/S/A+/A/B 为**站内内部分级**，不是 Bing / Google 官方权重；搜索数据字段为空，待真实站长后台数据回填。由 \`scripts/build-keywords.mjs\` 生成，请勿手改。`, '',
  conflicts.length ? `**关键词冲突 ${conflicts.length} 条**：${conflicts.map((c) => `${c.keyword}（${c.urls.join(' / ')}）`).join('；')}` : '关键词冲突：0', '',
  '| ID | 关键词 | 分级 | 意图 | 目标 URL | 状态 |', '|---|---|---|---|---|---|',
  ...out.map((r) => `| ${r['Keyword ID']} | ${r.Keyword} | ${r.Priority} | ${r['Search Intent']} | ${r['Target URL'].replace(SITE, '')} | ${r.Status === 'planned' ? '规划（未发布）' : '已发布'} |`),
].join('\n') + '\n';
writeFileSync(path.join(root, 'SEO_KEYWORD_MAP.md'), md, 'utf8');
console.log(`✔ 关键词归属 ${out.length} 条（规划未发布 ${out.filter((r) => r.Status === 'planned').length}），冲突 ${conflicts.length} 条`);

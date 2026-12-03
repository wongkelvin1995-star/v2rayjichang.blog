// 生成 400 条 SEO 关键词映射：src/data/seo-keyword-map.json、seo-keyword-map.csv、SEO_KEYWORD_MAP.md
// 优先级为站内内部分级（SSS/SS/S/A+/A），不是 Bing 官方权重。Bing 数据字段初始为空。
// 如存在 reports/page-titles.json（postbuild 生成），会自动回填目标页标题。
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const brands = JSON.parse(readFileSync(path.join(root, 'src/data/brands.json'), 'utf8'));
const titlesPath = path.join(root, 'reports/page-titles.json');
const titles = existsSync(titlesPath) ? JSON.parse(readFileSync(titlesPath, 'utf8')) : {};
const articleSlugByBrand = {
  lingdongyun: 'lingdongyun-third-party-subscription', twilight: 'twilight-client-compatibility', breezenet: 'breezenet-client-rules', flycat: 'flycat-subscription-pricing',
  dalaoyun: 'dalaoyun-client-plans', flyv: 'flyv-devices', wavenet: 'wavenet-traffic-clients', invisible: 'invisible-third-party-import', laddercloud: 'laddercloud-client-subscription',
  worryfree: 'worryfree-client-rules', firefly: 'firefly-client-overview', globalcloud: 'globalcloud-plans-compatibility', civet: 'civet-client-pricing', flashleap: 'flashleap-third-party-subscription',
  kuajie: 'kuajie-device-compatibility', sogo: 'sogo-official-client', v2yun: 'v2yun-subscription-format', u1s1: 'u1s1-pricing-devices', lightspeed: 'lightspeed-client-compatibility', stardream: 'stardream-protocol-client',
};

const T = (s) => s.trim().split('\n').map((l) => l.trim()).filter(Boolean);
const groups = [
  // [起始编号, 优先级, 关键词, 默认URL, 意图, 内容区块, 内链来源, 覆盖规则]
  [1, 'SSS', T(`V2Ray机场推荐
V2Ray机场
V2Ray机场推荐2027
2027 V2Ray机场推荐
V2Ray机场大全
V2Ray机场排行榜
V2Ray机场精选
V2Ray机场指南
V2Ray机场导航
V2Ray机场博客
V2Ray机场品牌
V2Ray机场怎么选
V2Ray机场有哪些
V2Ray机场选购
V2Ray机场推荐指南
V2Ray网络服务
V2Ray机场服务推荐
V2Ray机场资料库
V2Ray机场年度推荐
V2Ray机场综合指南`), '/', 'commercial', '首页 Hero / TOP5 / 品牌资料库', '全站导航 · 页脚', { 6: '/ranking/' }],
  [21, 'SS', T(`V2Ray是什么
V2Ray是什么意思
V2Ray介绍
V2Ray原理
V2Ray网络协议
V2Ray核心
V2Ray软件
V2Ray代理软件
V2Ray工作原理
V2Ray网络知识
V2Ray技术介绍
V2Ray基础知识
V2Ray入门
V2Ray新手指南
V2Ray使用条件
V2Ray支持协议
V2Ray协议类型
V2Ray客户端区别
V2Ray与VPN区别
V2Ray技术百科`), '/protocols/v2ray/', 'informational', '协议百科 · V2Ray是什么', '首页协议快捷入口 · /protocols/', {}],
  [41, 'SS', T(`VMess是什么
VMess协议
VMess机场
VMess机场推荐
VMess机场2027
VMess客户端
VMess订阅
VMess协议介绍
VMess协议原理
VMess协议特点
VMess兼容性
VMess支持设备
VMess机场怎么选
VMess网络协议
VMess与V2Ray
VMess安全性
VMess配置知识
VMess协议版本
VMess使用条件
VMess基础指南`), '/protocols/vmess/', 'informational', '协议百科 · VMess', '首页模块09 · /protocols/', { 43: '/compatibility/vmess/', 44: '/compatibility/vmess/', 45: '/compatibility/vmess/', 51: '/compatibility/vmess/', 53: '/compatibility/vmess/' }],
  [61, 'SS', T(`VLESS是什么
VLESS协议
VLESS机场
VLESS机场推荐
VLESS机场2027
VLESS客户端
VLESS订阅
VLESS协议介绍
VLESS协议原理
VLESS协议特点
VLESS兼容性
VLESS支持设备
VLESS机场怎么选
VLESS网络协议
VLESS与V2Ray
VLESS安全性
VLESS配置知识
VLESS协议版本
VLESS使用条件
VLESS基础指南`), '/protocols/vless/', 'informational', '协议百科 · VLESS', '首页模块10 · /protocols/', { 63: '/compatibility/vless/', 64: '/compatibility/vless/', 65: '/compatibility/vless/', 71: '/compatibility/vless/', 73: '/compatibility/vless/' }],
  [81, 'SS', T(`VMess和VLESS区别
VMess和VLESS哪个好
VMess与VLESS对比
V2Ray和Xray区别
V2Ray和Xray比较
V2Ray和Shadowsocks区别
Trojan与VMess区别
机场协议怎么选
机场网络协议比较
代理协议有什么区别`), '/protocols/vmess-vs-vless/', 'informational', '协议对比', '首页模块11/12', { 84: '/protocols/v2ray-vs-xray/', 85: '/protocols/v2ray-vs-xray/', 86: '/protocols/shadowsocks/', 87: '/protocols/trojan/', 88: '/protocols/', 89: '/protocols/', 90: '/protocols/' }],
  [91, 'S', T(`v2rayN
v2rayN机场
v2rayN机场推荐
v2rayN机场推荐2027
v2rayN客户端
v2rayN是什么
v2rayN使用指南
v2rayN官方下载入口
v2rayN Windows
v2rayN支持协议
v2rayN订阅
v2rayN兼容机场
v2rayN客户端介绍
v2rayN版本区别
v2rayN安全下载
v2rayN机场怎么选
v2rayN使用条件
v2rayN常见问题
v2rayN客户端兼容性
v2rayN订阅格式`), '/clients/v2rayn/', 'informational', '客户端中心 · v2rayN', '首页模块13 · /clients/', {}],
  [111, 'S', T(`v2rayNG
v2rayNG机场
v2rayNG机场推荐
v2rayNG机场推荐2027
v2rayNG客户端
v2rayNG是什么
v2rayNG使用指南
v2rayNG官方下载入口
v2rayNG Android
v2rayNG支持协议
v2rayNG订阅
v2rayNG兼容机场
v2rayNG客户端介绍
v2rayNG版本区别
v2rayNG安全下载
v2rayNG机场怎么选
v2rayNG使用条件
v2rayNG常见问题
v2rayNG客户端兼容性
v2rayNG订阅格式`), '/clients/v2rayng/', 'informational', '客户端中心 · v2rayNG', '首页模块14 · /clients/', {}],
  [131, 'S', T(`V2Ray订阅
V2Ray机场订阅
V2Ray订阅格式
V2Ray机场兼容性
V2Ray机场客户端
V2Ray支持设备
V2Ray Windows
V2Ray Android
V2Ray macOS
V2Ray iOS
V2Ray Linux
V2Ray与Clash区别
V2Ray与Shadowrocket区别
机场第三方订阅
机场官方客户端
机场订阅兼容性
机场客户端怎么选
机场协议支持查询
机场订阅类型
V2Ray多设备使用`), '/subscriptions/', 'informational', '订阅/兼容性/客户端', '首页模块08/19', {
    134: '/compatibility/', 135: '/clients/', 136: '/clients/', 137: '/clients/windows/', 138: '/clients/android/', 139: '/clients/macos/', 140: '/clients/ios/', 141: '/clients/linux/',
    142: '/clients/clash/', 143: '/clients/shadowrocket/', 146: '/compatibility/', 147: '/clients/selection/', 148: '/tools/protocol-check/', 150: '/clients/',
  }],
  [151, 'S', T(`V2Ray机场价格
V2Ray机场套餐
V2Ray机场套餐推荐
V2Ray机场价格对比
V2Ray机场月付
V2Ray机场年付
V2Ray机场收费标准
V2Ray机场流量
V2Ray机场流量套餐
V2Ray机场购买价格
便宜V2Ray机场
平价V2Ray机场
高性价比V2Ray机场
V2Ray学生机场
V2Ray大流量机场
V2Ray机场套餐比较
V2Ray机场月付价格
V2Ray机场年付价格
V2Ray机场优惠码
V2Ray机场折扣`), '/pricing/', 'commercial', '价格中心', '首页模块20–23', {
    155: '/pricing/monthly/', 156: '/pricing/yearly/', 161: '/guides/budget/', 162: '/guides/budget/', 163: '/guides/budget/', 164: '/guides/budget/', 165: '/guides/budget/',
    167: '/pricing/monthly/', 168: '/pricing/yearly/', 169: '/coupons/', 170: '/coupons/',
  }],
  [171, 'A+', T(`V2Ray机场稳定性
稳定V2Ray机场
V2Ray机场网络质量
V2Ray机场节点
V2Ray机场节点地区
V2Ray机场线路
V2Ray机场线路对比
V2Ray机场延迟
V2Ray机场速度
V2Ray机场测速
V2Ray机场网络测试
V2Ray连接问题
V2Ray客户端连接异常
V2Ray网络排查
V2Ray订阅更新问题
V2Ray客户端常见问题
V2Ray机场服务限制
V2Ray机场选择标准
V2Ray机场使用注意事项
V2Ray网络质量判断`), '/guides/network/', 'informational', '网络知识指南', '页脚 · /guides/', {}],
  [191, 'A+', T(`V2Ray机场对比
V2Ray机场价格比较工具
V2Ray兼容性查询
V2Ray机场筛选
V2Ray机场套餐计算器
V2Ray机场预算计算
V2Ray流量计算器
V2Ray机场需求匹配
V2Ray机场选购工具
V2Ray机场品牌比较`), '/compare/', 'transactional', '工具', '首页模块24–26 · /tools/', {
    193: '/compatibility/', 194: '/compatibility/', 195: '/tools/budget/', 196: '/tools/budget/', 197: '/tools/traffic/', 198: '/tools/client-match/', 199: '/tools/',
  }],
];

const rows = [];
for (const [start, priority, words, url, intent, section, linkSrc, overrides] of groups) {
  words.forEach((kw, i) => {
    const id = start + i;
    rows.push({ id, keyword: kw, priority, intent, url: overrides[id] ?? url, section, brand: '', linkSource: linkSrc });
  });
}
const RULES = [
  ['机场', 'navigational', '', '品牌资料页 · 概览'],
  ['V2Ray兼容性', 'informational', '#compat', '兼容性表'],
  ['支持V2Ray吗', 'informational', '#compat', '兼容性表 · FAQ'],
  ['支持VMess吗', 'informational', '#compat', '兼容性表 · FAQ'],
  ['支持VLESS吗', 'informational', '#compat', '兼容性表 · FAQ'],
  ['v2rayN兼容性', 'informational', '#compat', '兼容性表 · FAQ'],
  ['第三方订阅', 'informational', '#compat', '第三方订阅状态'],
  ['客户端', 'informational', '#clients', '客户端与设备'],
  ['套餐价格', 'commercial', '#pricing', '套餐价格表'],
  ['使用指南', 'informational', 'ARTICLE', '品牌专题文章'],
];
brands.forEach((b, bi) => {
  RULES.forEach(([suffix, intent, anchor, section], ri) => {
    const id = 201 + bi * 10 + ri;
    const url = anchor === 'ARTICLE' ? `/articles/${articleSlugByBrand[b.slug]}/` : `/brands/${b.slug}/${anchor}`;
    rows.push({ id, keyword: `${b.name}${suffix}`, priority: 'A', intent, url, section, brand: b.name, linkSource: anchor === 'ARTICLE' ? `/brands/${b.slug}/ 相关文章` : '首页品牌卡片 · /brands/ · /compatibility/' });
  });
});

if (rows.length !== 400) throw new Error(`关键词数量应为400，当前 ${rows.length}`);
const ids = new Set(rows.map((r) => r.id));
if (ids.size !== 400) throw new Error('关键词编号重复');

const out = rows.map((r) => ({
  'Keyword ID': String(r.id).padStart(3, '0'),
  Keyword: r.keyword,
  Priority: r.priority,
  'Search Intent': r.intent,
  'Target URL': `https://v2rayjichang.blog${r.url}`,
  'Primary Page Title': titles[r.url.split('#')[0]] ?? '',
  'Content Section': r.section,
  'Related Brand': r.brand,
  'Internal Link Source': r.linkSource,
  'Index Status': 'pending',
  'Bing Impressions': null,
  'Bing Clicks': null,
  'Bing Average Position': null,
}));

writeFileSync(path.join(root, 'src/data/seo-keyword-map.json'), JSON.stringify(out, null, 2) + '\n', 'utf8');
const cols = Object.keys(out[0]);
const csvCell = (v) => (v == null ? '' : /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
writeFileSync(path.join(root, 'seo-keyword-map.csv'), '﻿' + [cols.join(','), ...out.map((r) => cols.map((c) => csvCell(r[c])).join(','))].join('\n') + '\n', 'utf8');

// 意图聚类统计：每个目标 URL 承接多少关键词
const byUrl = {};
for (const r of out) { const u = r['Target URL'].replace('https://v2rayjichang.blog', '').split('#')[0]; (byUrl[u] ??= []).push(r['Keyword ID']); }
const md = [
  '# SEO_KEYWORD_MAP · v2rayjichang.blog',
  '',
  '> 400 条候选关键词（001–200 主题词 + 201–400 品牌长尾词）。优先级 SSS/SS/S/A+/A 为**站内内部分级**，不是 Bing 官方搜索权重。Bing 展示/点击/平均排名字段初始为空，待 Bing Webmaster Tools 真实数据回填。由 `scripts/build-keywords.mjs` 生成，请勿手改。',
  '',
  '## 意图聚类：URL 承接关系（一页承接一个意图簇，避免多个页面竞争同一主要需求）',
  '',
  '| 目标 URL | 承接数量 | 关键词编号 |',
  '|---|---:|---|',
  ...Object.entries(byUrl).sort((a, b) => b[1].length - a[1].length).map(([u, list]) => `| ${u} | ${list.length} | ${list.length > 12 ? `${list.slice(0, 12).join(', ')} …` : list.join(', ')} |`),
  '',
  '## 关键词明细',
  '',
  '| ID | 关键词 | 优先级 | 意图 | 目标 URL | 区块 | 品牌 |',
  '|---|---|---|---|---|---|---|',
  ...out.map((r) => `| ${r['Keyword ID']} | ${r.Keyword} | ${r.Priority} | ${r['Search Intent']} | ${r['Target URL'].replace('https://v2rayjichang.blog', '')} | ${r['Content Section']} | ${r['Related Brand']} |`),
  '',
  '## 品牌关键词规则（201–400）',
  '',
  '每家 10 条：品牌+机场 → 品牌页；V2Ray兼容性/支持V2Ray吗/支持VMess吗/支持VLESS吗/v2rayN兼容性/第三方订阅 → 品牌页 #compat（兼容性问答形式，不把未确认品牌宣传为V2Ray机场）；客户端 → #clients；套餐价格 → #pricing；使用指南 → 对应品牌专题文章。',
  '',
].join('\n');
writeFileSync(path.join(root, 'SEO_KEYWORD_MAP.md'), md, 'utf8');
console.log(`✔ 关键词 ${out.length} 条，目标 URL ${Object.keys(byUrl).length} 个${Object.keys(titles).length ? '（已回填标题）' : ''}`);

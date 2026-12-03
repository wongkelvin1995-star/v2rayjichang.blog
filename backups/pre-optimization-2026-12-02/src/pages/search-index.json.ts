import type { APIRoute } from 'astro';
import { brands, pricing, STATUS_META } from '../utils/site';
import { articles, protocols, clients, guides, subscriptionsDoc } from '../utils/content';

// 全站搜索索引：品牌（含别名、套餐名、优惠码）、协议、客户端、指南、文章、功能页。
export const GET: APIRoute = () => {
  const docs: { t: string; u: string; k: string; c: string }[] = [];
  for (const b of brands) {
    docs.push({
      t: `${b.displayName} 机场资料`, u: `/brands/${b.slug}/`, c: '品牌',
      k: [b.name, b.englishName, ...b.aliases, b.coupon.code, b.tagline, STATUS_META[b.compat.v2ray.status].label, ...(pricing[b.slug] ?? []).map((p) => p.name), b.network.protocolsRaw ?? ''].join(' '),
    });
  }
  for (const p of protocols) docs.push({ t: p.frontmatter.h1, u: `/protocols/${p.slug}/`, c: '协议百科', k: [p.frontmatter.navLabel, ...(p.frontmatter.keywords ?? [])].join(' ') });
  for (const p of clients) docs.push({ t: p.frontmatter.h1, u: `/clients/${p.slug}/`, c: '客户端', k: [p.frontmatter.navLabel, ...(p.frontmatter.keywords ?? [])].join(' ') });
  for (const p of guides) docs.push({ t: p.frontmatter.h1, u: `/guides/${p.slug}/`, c: '指南', k: (p.frontmatter.keywords ?? []).join(' ') });
  if (subscriptionsDoc) docs.push({ t: subscriptionsDoc.frontmatter.h1, u: '/subscriptions/', c: '订阅知识', k: (subscriptionsDoc.frontmatter.keywords ?? []).join(' ') });
  for (const a of articles) docs.push({ t: a.frontmatter.h1, u: `/articles/${a.slug}/`, c: '文章', k: [a.frontmatter.description, ...(a.frontmatter.keywords ?? [])].join(' ') });
  const pages: [string, string, string][] = [
    ['兼容性查询', '/compatibility/', 'V2Ray 兼容性 筛选 矩阵'], ['VMess兼容性', '/compatibility/vmess/', 'VMess 机场'], ['VLESS兼容性', '/compatibility/vless/', 'VLESS 机场'],
    ['套餐价格中心', '/pricing/', '价格 流量 套餐'], ['月付套餐', '/pricing/monthly/', '月付'], ['年付套餐', '/pricing/yearly/', '年付 折月'],
    ['优惠码中心', '/coupons/', '优惠码 折扣 8折'], ['品牌比较', '/compare/', '对比 比较'], ['编辑推荐榜', '/ranking/', '排行 推荐'],
    ['预算计算器', '/tools/budget/', '预算 计算'], ['流量计算器', '/tools/traffic/', '流量 计算'], ['客户端匹配', '/tools/client-match/', '客户端 设备 匹配'],
    ['协议查询', '/tools/protocol-check/', 'VMess VLESS 查询'], ['FAQ中心', '/faq/', '常见问题'], ['个人中心', '/account/', '收藏 记录'],
  ];
  for (const [t, u, k] of pages) docs.push({ t, u, k, c: '功能' });
  return new Response(JSON.stringify(docs), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};

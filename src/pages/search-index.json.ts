import type { APIRoute } from 'astro';
import { brands, pricing } from '../utils/site';
import { articles, docs, SECTIONS } from '../utils/content';
import { clientCatalog } from '../utils/v2ray';

// 全站搜索索引：品牌（含别名、套餐名、优惠码）、知识页、文章、客户端、功能页。
export const GET: APIRoute = () => {
  const out: { t: string; u: string; k: string; c: string }[] = [];
  for (const b of brands) {
    out.push({
      t: `${b.displayName} 机场资料`, u: `/brands/${b.slug}/`, c: '机场',
      k: [b.name, b.englishName, ...b.aliases, b.coupon.code, b.tagline, ...(pricing[b.slug] ?? []).map((p) => p.name)].join(' '),
    });
  }
  for (const d of docs) {
    const f = d.frontmatter;
    out.push({ t: f.h1, u: f.path, c: SECTIONS[f.section]?.name ?? '百科', k: [f.navLabel, f.primaryKeyword ?? '', ...(f.secondaryKeywords ?? []), ...(f.keywords ?? [])].join(' ') });
  }
  for (const c of clientCatalog) if (!docs.some((d) => d.frontmatter.path === c.page)) out.push({ t: c.name, u: c.page, c: '客户端', k: c.originalName });
  for (const a of articles) out.push({ t: a.frontmatter.h1, u: `/articles/${a.slug}/`, c: '文章', k: [a.frontmatter.description, ...(a.frontmatter.keywords ?? [])].join(' ') });
  const pages: [string, string, string][] = [
    ['机场资料库', '/airports/', 'V2Ray机场 20家 品牌'], ['便宜机场', '/airports/budget/', '便宜 低价 学生'],
    ['兼容性查询中心', '/compatibility/', 'V2Ray 兼容性 查询 套餐 客户端'], ['兼容矩阵', '/compatibility/matrix/', '矩阵 协议 传输 客户端'],
    ['下载中心', '/download/', 'V2Ray下载 客户端 官方'], ['客户端中心', '/clients/', '客户端 v2rayN v2rayNG'],
    ['套餐价格中心', '/pricing/', '价格 流量 套餐'], ['月付套餐', '/pricing/monthly/', '月付'], ['年付套餐', '/pricing/annual/', '年付 折月'],
    ['性价比对比', '/pricing/value/', '性价比 每GB'], ['按量付费', '/pricing/pay-as-you-go/', '按量 一次性 流量包'],
    ['优惠码汇总', '/deals/', '优惠码 折扣 8折'], ['品牌对比', '/compare/', '对比 比较'], ['编辑推荐榜', '/ranking/', '排行 推荐'],
    ['客户端匹配', '/tools/client-matcher/', '客户端 设备 匹配'], ['协议识别', '/tools/protocol-identifier/', '分享链接 识别 vmess vless'],
    ['订阅格式检测', '/tools/format-checker/', '订阅 格式 Base64 Clash YAML'], ['流量计算器', '/tools/traffic-calculator/', '流量 计算'],
    ['套餐计算器', '/tools/pricing-calculator/', '预算 套餐 计算'], ['第三方订阅权限查询', '/tools/permission-lookup/', '第三方 订阅 权限'],
    ['客户端版本查询', '/tools/client-versions/', '版本 更新 Release'], ['协议兼容性检查', '/tools/protocol-checker/', '协议 兼容 检查'],
    ['常见问题', '/faq/', 'FAQ 常见问题'], ['个人中心', '/account/', '收藏 记录'],
  ];
  for (const [t, u, k] of pages) out.push({ t, u, k, c: '功能' });
  return new Response(JSON.stringify(out), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};

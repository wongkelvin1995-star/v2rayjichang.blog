// 提供给前端工具（对比、计算器、匹配、查询）的精简数据，统一来源 brands.json / pricing.json。
import { brands, pricing, STATUS_META, couponLabel, yuan } from './site';

export const toolBrands = brands.map((b) => ({
  slug: b.slug, order: b.order, name: b.name, displayName: b.displayName, aliases: b.aliases,
  minMonthly: b.minMonthly.price, minMonthlyText: b.minMonthly.text, minYearly: b.minYearly.price, minYearlyPerMonth: b.minYearly.perMonth,
  minYearlyTraffic: b.minYearly.traffic, limited: b.historicalPriceFlags.some((f) => f.includes('限时')),
  coupon: b.coupon.code, discount: b.coupon.discount, couponLabel: couponLabel(b), couponScope: b.coupon.scope,
  affiliateActive: b.affiliate.status === 'active',
  lineType: b.network.lineType, regions: b.network.regions, devices: b.devices,
  clients: b.clients,
  compat: Object.fromEntries(
    (['v2ray', 'vmess', 'vless', 'thirdPartySub', 'v2rayN', 'v2rayNG', 'clash', 'shadowrocket', 'officialClient'] as const).map((k) => [k, { s: b.compat[k].status, n: b.compat[k].note }]),
  ),
  otherProtocols: b.compat.otherProtocols, planDiff: b.compat.planDiff,
  strengths: b.strengths, limitations: b.limitations,
  plans: (pricing[b.slug] ?? []).map((p) => ({
    name: p.name, traffic: p.traffic.raw, gb: p.traffic.gb, kind: p.traffic.kind,
    m: p.prices.monthly?.value ?? null, q: p.prices.quarterly?.value ?? null, h: p.prices.semiannual?.value ?? null,
    y: p.prices.yearly?.value ?? null, o: p.prices.oneTime?.value ?? null, from: Boolean(p.prices.monthly?.from),
  })),
}));

export const statusLabels = Object.fromEntries(Object.entries(STATUS_META).map(([k, v]) => [k, { label: v.label, short: v.short, tone: v.tone }]));
export const fmtYuan = yuan;

// 提供给前端工具（对比、计算器、匹配、查询）的精简数据。
// 统一来源：brands.json / pricing.json（价格）＋ src/utils/v2ray.ts（已发布的权限、客户端版本与官方文档证据）。
// 未发布（未核查）的兼容记录不会进入这里，因此工具不会把它们计入结果或推荐。
import { brands, pricing, couponLabel, yuan } from './site';
import {
  permissionsFor, scopeText, clientCatalog, releaseById, evidenceFor, assetsFor, archesFor, assetPlatform,
  ITEM_LABEL, PERMISSION_LABEL, OS_LABEL, OS_PAGE, PROTOCOL_KEYS, TRANSPORT_KEYS, SECURITY_KEYS, FORMAT_KEYS, RELEASES_FETCHED_AT, fmtDate,
} from './v2ray';

export const toolBrands = brands.map((b) => ({
  slug: b.slug, order: b.order, name: b.name, displayName: b.displayName, aliases: b.aliases,
  minMonthly: b.minMonthly.price, minMonthlyText: b.minMonthly.text, minYearly: b.minYearly.price, minYearlyPerMonth: b.minYearly.perMonth,
  minYearlyTraffic: b.minYearly.traffic, limited: b.historicalPriceFlags.some((f) => f.includes('限时')),
  coupon: b.coupon.code, discount: b.coupon.discount, couponLabel: couponLabel(b), couponScope: b.coupon.scope,
  affiliateActive: b.affiliate.status === 'active', resetRule: b.resetRule,
  cycles: b.billingCycles,
  perms: permissionsFor(b.slug).map((p) => ({
    scope: p.package_scope, scopeLabel: scopeText(p, (pricing[b.slug] ?? []).map((x) => x.name)), permission: p.import_permission, label: PERMISSION_LABEL[p.import_permission ?? ''] ?? '',
    conditions: p.conditions, requiresSupport: p.requires_support, verifiedAt: p.verified_at,
  })),
  plans: (pricing[b.slug] ?? []).map((p) => ({
    name: p.name, traffic: p.traffic.raw, gb: p.traffic.gb, kind: p.traffic.kind,
    m: p.prices.monthly?.value ?? null, q: p.prices.quarterly?.value ?? null, h: p.prices.semiannual?.value ?? null,
    y: p.prices.yearly?.value ?? null, o: p.prices.oneTime?.value ?? null, from: Boolean(p.prices.monthly?.from),
  })),
}));

const ALL_KEYS = [...PROTOCOL_KEYS, ...TRANSPORT_KEYS, ...SECURITY_KEYS, ...FORMAT_KEYS];
export const toolClients = clientCatalog.map((c) => {
  const r = releaseById(c.id);
  const ev = evidenceFor(c.id);
  const support: Record<string, string> = {};
  for (const k of ALL_KEYS) {
    const it = ev?.items.find((i) => i.key === k && i.supported === true);
    if (it) support[k] = it.source;
  }
  const assets = assetsFor(c.id).map((a) => ({ name: a.name, size: a.size, url: a.url, ...assetPlatform(a.name) }));
  return {
    id: c.id, name: c.name, originalName: c.originalName, kind: c.kind ?? 'client', os: c.os, distribution: c.distribution,
    page: c.page, download: c.download, guide: c.guide,
    version: r?.version ?? null, publishedAt: fmtDate(r?.publishedAt), prerelease: r?.prerelease ?? false,
    releaseUrl: r?.releaseUrl ?? r?.storeUrl ?? null, license: r?.license ?? null, price: r?.price ?? null,
    minimumOsVersion: r?.minimumOsVersion ?? null, developer: r?.developer ?? r?.owner ?? ev?.developer ?? null,
    cores: ev?.cores ?? [], arches: archesFor(c.id), assets, support,
  };
});

export const toolMeta = {
  itemLabels: ITEM_LABEL, permissionLabels: PERMISSION_LABEL, osLabels: OS_LABEL, osPages: OS_PAGE,
  protocolKeys: PROTOCOL_KEYS, transportKeys: TRANSPORT_KEYS, securityKeys: SECURITY_KEYS, formatKeys: FORMAT_KEYS,
  releasesFetchedAt: fmtDate(RELEASES_FETCHED_AT),
};
export const fmtYuan = yuan;

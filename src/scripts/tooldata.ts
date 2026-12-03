// 前端工具共享：读取页面内嵌的 JSON 数据（ToolData.astro）与格式化函数。
// 品牌侧只包含“已发布”的第三方订阅权限记录；客户端侧 support 为官方文档来源链接（文档层面，非连接测试）。
export interface TPerm {
  scope: string[]; scopeLabel?: string; permission: string | null; label: string; conditions: string[];
  requiresSupport: boolean | null; verifiedAt: string | null;
}
export interface TPlan {
  name: string; traffic: string; gb: number | null; kind: string;
  m: number | null; q: number | null; h: number | null; y: number | null; o: number | null; from: boolean;
}
export interface TB {
  slug: string; order: number; name: string; displayName: string; aliases: string[];
  minMonthly: number | null; minMonthlyText: string; minYearly: number | null; minYearlyPerMonth: number | null; minYearlyTraffic: string | null; limited: boolean;
  coupon: string; discount: number | null; couponLabel: string; couponScope: string; affiliateActive: boolean; resetRule: string;
  cycles: string[]; perms: TPerm[]; plans: TPlan[];
}
export interface TAsset { name: string; size: number; url: string; os: string | null; arch: string | null }
export interface TC {
  id: string; name: string; originalName: string; kind: string; os: string[]; distribution: string;
  page: string; download: string; guide: string | null;
  version: string | null; publishedAt: string; prerelease: boolean; releaseUrl: string | null; license: string | null; price: string | null;
  minimumOsVersion: string | null; developer: string | null; cores: string[]; arches: string[]; assets: TAsset[];
  support: Record<string, string>;
}
export interface TMeta {
  itemLabels: Record<string, string>; permissionLabels: Record<string, string>; osLabels: Record<string, string>; osPages: Record<string, string>;
  protocolKeys: string[]; transportKeys: string[]; securityKeys: string[]; formatKeys: string[]; releasesFetchedAt: string;
}
export interface ToolData { brands: TB[]; clients: TC[]; meta: TMeta }

const EMPTY_META: TMeta = {
  itemLabels: {}, permissionLabels: {}, osLabels: {}, osPages: {},
  protocolKeys: [], transportKeys: [], securityKeys: [], formatKeys: [], releasesFetchedAt: '',
};

export function loadData(): ToolData {
  const el = document.getElementById('tool-data');
  try {
    const d = el ? JSON.parse(el.textContent || '{}') : {};
    return { brands: d.brands ?? [], clients: d.clients ?? [], meta: { ...EMPTY_META, ...(d.meta ?? {}) } };
  } catch {
    return { brands: [], clients: [], meta: EMPTY_META };
  }
}

export const yuan = (v: number | null | undefined) => (v == null ? '—' : `¥${Number.isInteger(v) ? v : v.toFixed(2).replace(/\.?0+$/, '')}`);
export const esc = (s: string) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
export const label = (meta: TMeta, key: string) => meta.itemLabels[key] ?? key;

/** 已发布的第三方订阅权限徽章（与 PermissionBadge.astro 同色）。 */
export function permBadge(meta: TMeta, permission: string | null) {
  const p = permission ?? '';
  const tone = p === 'allowed' ? 'ok' : p === 'conditional' ? 'cond' : p === 'official_client_only' || p === 'discouraged' ? 'official' : 'muted-no';
  return `<span class="badge ${tone}">${esc(meta.permissionLabels[p] ?? p)}</span>`;
}

/** 套餐名中的“限时”标记（排除“不限时”一次性包）。 */
export const isLimitedPlan = (name: string) => /(^|[^不])限时/.test(name);

/** 官方文档同时声明支持全部 keys 的客户端。 */
export const clientsSupporting = (clients: TC[], keys: string[]) => clients.filter((c) => keys.every((k) => Boolean(c.support[k])));

/** 某客户端各 key 的官方文档来源链接（去重）。 */
export function sourceLinks(meta: TMeta, c: TC, keys: string[]) {
  const bySrc = new Map<string, string[]>();
  for (const k of keys) {
    const s = c.support[k];
    if (!s) continue;
    bySrc.set(s, [...(bySrc.get(s) ?? []), label(meta, k)]);
  }
  return [...bySrc.entries()]
    .map(([u, ks]) => `<a href="${esc(u)}" rel="nofollow noopener noreferrer" target="_blank">${esc(ks.join(' / '))}</a>`)
    .join(' · ');
}

export const DOC_NOTE = '官方文档声明支持（文档层面，非连接测试）';

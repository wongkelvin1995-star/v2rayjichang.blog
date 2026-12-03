// 前端工具共享：读取页面内嵌的 JSON 数据与格式化函数。
export interface TB {
  slug: string; order: number; name: string; displayName: string; aliases: string[];
  minMonthly: number | null; minMonthlyText: string; minYearly: number | null; minYearlyPerMonth: number | null; minYearlyTraffic: string | null; limited: boolean;
  coupon: string; discount: number | null; couponLabel: string; couponScope: string; affiliateActive: boolean;
  lineType: string | null; regions: string | null; devices: string;
  clients: Record<string, string | null>;
  compat: Record<string, { s: string; n: string }>;
  otherProtocols: string | null; planDiff: string | null; strengths: string[]; limitations: string[];
  plans: { name: string; traffic: string; gb: number | null; kind: string; m: number | null; q: number | null; h: number | null; y: number | null; o: number | null; from: boolean }[];
}
export type Labels = Record<string, { label: string; short: string; tone: string }>;

export function loadData(): { brands: TB[]; labels: Labels } {
  const el = document.getElementById('tool-data');
  return el ? JSON.parse(el.textContent || '{}') : { brands: [], labels: {} };
}
export const yuan = (v: number | null | undefined) => (v == null ? '—' : `¥${Number.isInteger(v) ? v : v.toFixed(2).replace(/\.?0+$/, '')}`);
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
export function badge(labels: Labels, s: string) {
  const m = labels[s];
  return `<span class="badge ${m?.tone ?? 'unk'}">${esc(m?.short ?? s)}</span>`;
}

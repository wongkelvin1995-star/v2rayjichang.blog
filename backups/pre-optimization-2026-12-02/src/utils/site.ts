import brandsJson from '../data/brands.json';
import pricingJson from '../data/pricing.json';

export const SITE = {
  url: 'https://v2rayjichang.blog',
  name: 'V2RAY机场推荐',
  englishName: 'V2Ray Airport Guide',
  author: '凯文',
  locale: 'zh-CN',
  checkedDate: '2026-12-01',
  contentDate: '2026-12-02',
  year: '2027',
  ogImage: '/og/default.png',
} as const;

export type CompatStatus =
  | 'confirmed_supported'
  | 'conditional_supported'
  | 'official_client_only'
  | 'discouraged'
  | 'confirmed_unsupported'
  | 'legacy_only'
  | 'unconfirmed';

export const STATUS_META: Record<CompatStatus, { label: string; short: string; tone: string; desc: string }> = {
  confirmed_supported: { label: '资料明确支持', short: '明确支持', tone: 'ok', desc: '资料明确记录支持。' },
  conditional_supported: { label: '特定套餐或条件支持', short: '条件支持', tone: 'cond', desc: '仅在特定套餐、申请流程或账户开放后可用。' },
  official_client_only: { label: '以官方客户端为主', short: '官方客户端', tone: 'official', desc: '以官方客户端为主或仅支持官方客户端，按原资料区分。' },
  discouraged: { label: '服务商不推荐第三方导入', short: '不推荐', tone: 'warn', desc: '服务商不推荐第三方导入。' },
  confirmed_unsupported: { label: '资料明确不支持', short: '明确不支持', tone: 'no', desc: '资料明确记录不支持。' },
  legacy_only: { label: '仅适用于符合条件的老用户', short: '仅老用户', tone: 'warn', desc: '仅适用于符合条件的老用户。' },
  unconfirmed: { label: '尚无充分资料确认', short: '待确认', tone: 'unk', desc: '尚无充分资料确认，请向服务商核实。' },
};

export const EVIDENCE_LABEL: Record<string, string> = {
  none: '无资料',
  historical_sample: '历史样本',
  brand_claim: '品牌宣传',
  public_tutorial: '公开教程',
  third_party_record: '第三方记录',
  user_confirmed: '用户确认',
};

export interface CompatItem { status: CompatStatus; note: string; evidence?: string }
export interface Price { value: number; from: boolean }
export interface Plan {
  name: string;
  traffic: { raw: string; gb: number | null; kind: 'monthly' | 'total' | 'custom' };
  prices: Record<'monthly' | 'quarterly' | 'semiannual' | 'yearly' | 'biennial' | 'triennial' | 'oneTime', Price | null>;
}
export interface Brand {
  order: number; slug: string; mdId: string; name: string; displayName: string;
  englishName: string; englishNameSource: string; aliases: string[]; tagline: string;
  positioning: string | null; history: string;
  officialSite: { url: string | null; status: string; note: string };
  affiliate: { url: string; status: 'active' | 'paused'; note: string };
  minMonthly: { price: number | null; text: string; plan: string | null; traffic: string | null };
  minYearly: { price: number | null; text: string; perMonth: number | null; plan: string | null; traffic: string | null };
  historicalPriceFlags: string[]; billingCycles: string[]; resetRule: string; oneTimePlans: string[]; priceNotes: string[];
  network: { lineType: string | null; regions: string | null; nodes: string | null; protocolsRaw: string | null; clientsRaw: string | null; devicesRaw: string | null; supportRaw: string | null };
  nodeCount: string | null; nodeMultiplier: string | null;
  compat: {
    v2ray: CompatItem; vmess: CompatItem; vless: CompatItem; otherProtocols: string | null;
    thirdPartySub: CompatItem; v2rayN: CompatItem; v2rayNG: CompatItem; clash: CompatItem; shadowrocket: CompatItem;
    officialClient: CompatItem; planDiff: string | null; userPolicyDiff: string | null;
  };
  clients: { windows: string | null; macos: string | null; android: string | null; ios: string | null; linux: string | null };
  devices: string; accountRules: string; payment: string | null; support: string;
  strengths: string[]; limitations: string[];
  coupon: { code: string; discount: number | null; discountStatus: 'user_confirmed' | 'unconfirmed'; scope: string };
  tests: string[]; scenarios: string[]; sources: string[]; checkedDate: string; dataVersion: string;
}

export const brands = (brandsJson as unknown as Brand[]).slice().sort((a, b) => a.order - b.order);
export const pricing = pricingJson as unknown as Record<string, Plan[]>;
export const brandBySlug = (slug: string) => brands.find((b) => b.slug === slug);

export const CYCLE_LABEL: Record<string, string> = {
  monthly: '月付', quarterly: '季付', semiannual: '半年付', yearly: '年付', biennial: '两年付', triennial: '三年付', oneTime: '一次性',
};
export const CYCLE_MONTHS: Record<string, number> = { monthly: 1, quarterly: 3, semiannual: 6, yearly: 12, biennial: 24, triennial: 36 };

export function yuan(v: number | null | undefined, from = false): string {
  if (v == null) return '—';
  const s = Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/\.?0+$/, '');
  return `¥${s}${from ? '起' : ''}`;
}
export const perMonth = (yearly: number) => Math.round((yearly / 12) * 100) / 100;

export function couponLabel(b: Brand): string {
  return b.coupon.discount ? `${Math.round(b.coupon.discount * 10)}折（用户已确认）` : '折扣比例未确认';
}

export function abs(path: string) {
  return new URL(path, SITE.url).toString();
}

export const NAV = [
  { href: '/', label: '首页' },
  { href: '/ranking/', label: '机场推荐' },
  { href: '/protocols/', label: '协议百科' },
  { href: '/clients/', label: '客户端中心' },
  { href: '/compatibility/', label: '兼容性查询' },
  { href: '/pricing/', label: '套餐价格' },
  { href: '/tools/', label: '实用工具' },
  { href: '/articles/', label: '技术文章' },
];

export const FOOTER_NAV = [
  { title: '机场资料', links: [['/ranking/', '编辑推荐榜'], ['/brands/', '品牌大全'], ['/compare/', '品牌比较'], ['/coupons/', '优惠码中心'], ['/pricing/monthly/', '月付套餐'], ['/pricing/yearly/', '年付套餐']] },
  { title: '协议与客户端', links: [['/protocols/', '协议百科'], ['/protocols/vmess/', 'VMess'], ['/protocols/vless/', 'VLESS'], ['/clients/', '客户端中心'], ['/clients/v2rayn/', 'v2rayN'], ['/clients/v2rayng/', 'v2rayNG']] },
  { title: '查询与工具', links: [['/compatibility/', '兼容性查询'], ['/compatibility/vmess/', 'VMess兼容性'], ['/compatibility/vless/', 'VLESS兼容性'], ['/subscriptions/', '订阅知识'], ['/tools/', '实用工具'], ['/tools/budget/', '预算计算器']] },
  { title: '指南', links: [['/guides/beginner/', '新手指南'], ['/guides/network/', '网络知识'], ['/guides/budget/', '预算指南'], ['/guides/security/', '安全知识'], ['/guides/2027/', '年度选购指南'], ['/articles/', '原创文章']] },
  { title: '关于本站', links: [['/about/', '关于本站'], ['/methodology/', '推荐标准'], ['/disclosure/', '推广关系声明'], ['/updates/', '更新日志'], ['/faq/', 'FAQ中心'], ['/contact/', '联系与纠错'], ['/privacy/', '隐私政策'], ['/account/', '个人中心']] },
] as const;

export const SPONSORED_REL = 'sponsored nofollow noopener noreferrer';

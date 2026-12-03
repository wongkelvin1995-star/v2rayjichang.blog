import brandsJson from '../data/brands.json';
import pricingJson from '../data/pricing.json';

export const SITE = {
  url: 'https://v2rayjichang.blog',
  name: 'V2RAY机场推荐',
  englishName: 'V2Ray Airport Guide',
  author: '凯文',
  locale: 'zh-CN',
  checkedDate: '2026-12-03',
  contentDate: '2026-12-03',
  year: '2026',
  ogImage: '/og/default.png',
  /** 站长 Telegram 群组（2026-12-03 站长指定） */
  telegram: 'https://t.me/+qQNTB901g9diZTZl',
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
  coupon: { code: string; discount: number | null; discountStatus: 'user_confirmed' | 'unconfirmed'; scope: string; discountSource?: string | null; howTo?: string | null };
  tests: string[]; scenarios: string[]; sources: string[]; checkedDate: string; dataVersion: string;
  // 2026-12-03 站长资料新增字段（大佬云沿用历史资料，以下字段为空）
  founded?: string | null; intro?: string[]; trafficRules?: string[];
  protocols?: string[]; securityLayers?: string[];
  clientPolicy?: { devices: string | null; systems: string | null; usage: string | null; subscription: string | null; thirdParty: string | null; otherDevices: string | null; download: string | null } | null;
  media?: { ipType: string | null; streaming: string[]; ai: string[]; crossBorder: string | null; checks: string[]; note: string | null } | null;
  service?: { channels: string | null; hours: string | null; refund: string | null; trial: string | null; payment: string | null; antiScam: string | null; extra: string[] } | null;
  purchaseSteps?: string[]; audience?: string[]; speedtests?: SpeedTest[]; dataSource?: string; legacyNote?: string | null;
}
export interface SpeedRegion { region?: string; nodes?: number; responded?: number; avg?: number | null; min?: number | null; max?: number | null; raw: string }
export interface SpeedTest {
  kind: 'latency_chart' | 'owner_speedtest' | 'brand_speedtest' | 'brand_connectivity'; label: string; head: string;
  items: { key: string | null; value: string; children: string[] }[];
  window?: string | null; dateText?: string | null; period?: string | null; source?: string | null; protocol?: string | null; pending?: boolean;
  summary?: { total: number | null; responded: number | null; timeouts: number; timeoutNodes: string | null; rate: number | null; avg: number | null; min: number | null; max: number | null; raw: string };
  regions?: SpeedRegion[]; aux?: string | null; lowNodes?: string | null; highNodes?: string | null; abnormal?: string | null; nodeNote?: string | null;
  recommend?: string | null; audience?: string | null; advice?: string | null; method?: string | null; note?: string | null;
}
/** 站长提供的测速图文件（public/images/speedtests/） */
export const SPEEDTEST_IMAGES: Record<string, { src: string; width: number; height: number }> = {
  twilight: { src: '/images/speedtests/twilight-0100-0200.webp', width: 1400, height: 2110 },
  invisible: { src: '/images/speedtests/invisible-0700-0800.webp', width: 1400, height: 2104 },
  flycat: { src: '/images/speedtests/flycat-1100-1200.webp', width: 1400, height: 2003 },
  laddercloud: { src: '/images/speedtests/laddercloud-1400-1500.webp', width: 1400, height: 2100 },
  flyv: { src: '/images/speedtests/flyv-1700-1800.webp', width: 1400, height: 2111 },
  lingdongyun: { src: '/images/speedtests/lingdongyun-2000-2100.webp', width: 1400, height: 1494 },
};
export const TEST_KIND_LABEL: Record<string, string> = {
  latency_chart: '站长提供 · 全节点延迟测试图', owner_speedtest: '站长提供 · 单节点测速', brand_speedtest: '品牌方提供 · 测速', brand_connectivity: '品牌方提供 · 连通性检测',
};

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
  return b.coupon.discount ? `${Math.round(b.coupon.discount * 10)}折（站长确认）` : '折扣以结算页为准';
}

export function abs(path: string) {
  return new URL(path, SITE.url).toString();
}

export const NAV = [
  { href: '/', label: '首页' },
  { href: '/airports/', label: '机场资料库' },
  { href: '/v2ray/', label: 'V2Ray百科' },
  { href: '/protocols/', label: '协议百科' },
  { href: '/download/', label: '客户端下载' },
  { href: '/compatibility/', label: '兼容性查询' },
  { href: '/pricing/', label: '套餐价格' },
  { href: '/tools/', label: '实用工具' },
];

export const FOOTER_NAV = [
  { title: '机场资料', links: [['/airports/', '机场资料库'], ['/ranking/', '推荐榜单'], ['/airports/budget/', '便宜V2Ray机场'], ['/airports/dedicated/', '专线机场'], ['/compare/', '品牌比较'], ['/speedtest/', '节点测速'], ['/deals/', '优惠码']] },
  { title: 'V2Ray百科', links: [['/v2ray/', 'V2Ray是什么'], ['/core/xray/', 'Xray Core'], ['/protocols/vmess/', 'VMess'], ['/protocols/vless/', 'VLESS'], ['/protocols/reality/', 'REALITY'], ['/compare/v2ray-xray/', 'V2Ray与Xray']] },
  { title: '下载与兼容', links: [['/download/', '客户端下载中心'], ['/clients/v2rayn/', 'v2rayN'], ['/clients/v2rayng/', 'v2rayNG'], ['/compatibility/', '兼容性查询'], ['/compatibility/matrix/', '兼容矩阵'], ['/github/', 'GitHub资源']] },
  { title: '价格与工具', links: [['/pricing/', '套餐价格'], ['/pricing/monthly/', '月付机场'], ['/pricing/annual/', '年付机场'], ['/pricing/value/', '性价比'], ['/tools/', '实用工具'], ['/tools/pricing-calculator/', '套餐计算器']] },
  { title: '指南与排障', links: [['/guides/', '使用教程'], ['/guides/choose-airport/', '机场怎么选'], ['/guides/import/', '订阅导入'], ['/subscription/', '订阅知识'], ['/troubleshooting/', '故障排查'], ['/security/', '安全与隐私'], ['/articles/', '技术文章']] },
  { title: '关于本站', links: [['/about/', '关于本站'], ['/methodology/', '推荐标准'], ['/disclosure/', '推广关系声明'], ['/updates/', '更新日志'], ['/faq/', 'FAQ中心'], ['/contact/', '联系与纠错'], ['/privacy/', '隐私政策'], ['/account/', '个人中心']] },
] as const;

export const SPONSORED_REL = 'sponsored nofollow noopener noreferrer';

// 从 sources/20家机场核心资料_推广链接完整版.md 解析套餐表与网络字段，
// 与 src/data/brand-curation.json（人工兼容性整理层）合并，生成统一数据源：
// brands.json / pricing.json / coupons.json / compatibility.json / brand-links.json / sources.json
// 原始 MD 只读，不做任何修改。
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MD_PATH = path.join(root, 'sources', '20家机场核心资料_推广链接完整版.md');
const CURATION_PATH = path.join(root, 'src', 'data', 'brand-curation.json');
const OUT = (f) => path.join(root, 'src', 'data', f);

const md = readFileSync(MD_PATH, 'utf8').replace(/\r\n/g, '\n');
const curation = JSON.parse(readFileSync(CURATION_PATH, 'utf8'));
const DATA_VERSION = 'md-2026-12-01';

const sections = md.split(/\n---\n/);
const indexSection = sections[0];

function parseYuan(cell) {
  if (cell == null) return null;
  const c = cell.trim();
  if (!c || c === '—' || c === '-') return null;
  const m = c.match(/([\d.]+)(\+)?/);
  if (!m) return null;
  return { value: Number(m[1]), from: Boolean(m[2]) };
}

function parseTraffic(raw) {
  const t = raw.trim();
  const m = t.match(/([\d.]+)\s*(GB|TB)/i);
  let gb = null;
  if (m) gb = Number(m[1]) * (m[2].toUpperCase() === 'TB' ? 1024 : 1);
  const kind = /总量/.test(t) ? 'total' : /\/月/.test(t) ? 'monthly' : 'custom';
  return { raw: t, gb, kind };
}

function cells(line) {
  return line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((s) => s.trim());
}

const COL_MAP = { 月付: 'monthly', 季付: 'quarterly', 半年: 'semiannual', 年付: 'yearly', 两年: 'biennial', 三年: 'triennial', 一次性: 'oneTime' };

function parseTable(text) {
  const lines = text.split('\n');
  const hi = lines.findIndex((l) => /^\|\s*套餐\s*\|/.test(l));
  if (hi < 0) return [];
  const header = cells(lines[hi]).map((h) => h.replace(/（元）/, ''));
  const plans = [];
  for (let i = hi + 2; i < lines.length && lines[i].startsWith('|'); i++) {
    const row = cells(lines[i]);
    const plan = { name: row[0], traffic: parseTraffic(row[1]), prices: {} };
    header.forEach((h, idx) => {
      const key = COL_MAP[h];
      if (key) plan.prices[key] = parseYuan(row[idx]);
    });
    for (const k of Object.values(COL_MAP)) if (!(k in plan.prices)) plan.prices[k] = null;
    plans.push(plan);
  }
  return plans;
}

function line(text, label) {
  const re = new RegExp(`^- ${label}：(.+)$`, 'm');
  const m = text.match(re);
  return m ? m[1].trim() : null;
}

function subsection(text, num) {
  const re = new RegExp(`## ${num}[^\\n]*\\n([\\s\\S]*?)(?=\\n## |$)`);
  const m = text.match(re);
  return m ? m[1].trim() : '';
}

function bullets(text) {
  return text.split('\n').filter((l) => l.startsWith('- ')).map((l) => l.slice(2).trim());
}

function indexRow(heading) {
  const row = indexSection.split('\n').find((l) => {
    const c = cells(l);
    return /^\d{2}$/.test(c[0] ?? '') && heading.startsWith(c[1]);
  });
  if (!row) throw new Error(`索引表缺少品牌：${heading}`);
  const c = cells(row);
  const num = (s) => { const m = s.match(/¥([\d.]+)/); return m ? Number(m[1]) : null; };
  return {
    minMonthlyText: c[2], minMonthly: num(c[2]),
    minYearlyText: c[3], minYearly: num(c[3]),
    yearlyPerMonthText: c[4], couponText: c[5].replace(/`/g, ''), affiliateUrl: c[6],
  };
}

function urls(text) {
  return [...new Set([...text.matchAll(/https?:\/\/[^\s)）]+/g)].map((m) => m[0].replace(/[。，；]$/, '')))];
}

const brands = [];
const pricing = {};
const coupons = [];
const compatibility = {};
const links = [];
const sources = {};

for (const c of curation.brands) {
  const sec = sections.find((s) => s.trim().startsWith(`# ${c.mdHeading}｜`));
  if (!sec) throw new Error(`MD 中找不到品牌章节：${c.mdHeading}`);
  const idx = indexRow(c.mdHeading);
  const s01 = subsection(sec, '01');
  const s02 = subsection(sec, '02');
  const s03 = subsection(sec, '03');
  const s04 = subsection(sec, '04');
  const s05 = subsection(sec, '05');
  const s07 = subsection(sec, '07');
  const plans = parseTable(s02);
  if (!plans.length) throw new Error(`套餐表解析失败：${c.name}`);

  if (idx.affiliateUrl !== c.affiliate.url) {
    throw new Error(`推广链接与MD不一致：${c.name}\n MD: ${idx.affiliateUrl}\n 整理层: ${c.affiliate.url}`);
  }
  const mdCode = (s02.match(/优惠码：`([^`]+)`/) || [])[1];
  if (mdCode !== c.coupon.code) throw new Error(`优惠码与MD不一致：${c.name} ${mdCode} vs ${c.coupon.code}`);

  const priceNotes = s02.split('\n').filter((l) => /^- (注意|其他|长周期)/.test(l)).map((l) => l.replace(/^- (注意：)?/, '').trim());
  const cycles = ['monthly', 'quarterly', 'semiannual', 'yearly', 'biennial', 'triennial', 'oneTime']
    .filter((k) => plans.some((p) => p.prices[k]));
  const yearlyPlan = plans.find((p) => p.prices.yearly && p.prices.yearly.value === idx.minYearly);
  const monthlyPlan = plans.find((p) => p.prices.monthly && p.prices.monthly.value === idx.minMonthly);

  const network = {
    lineType: line(s03, '线路'),
    regions: line(s03, '地区'),
    nodes: line(s03, '节点'),
    protocolsRaw: line(s03, '协议'),
    clientsRaw: line(s03, '客户端与订阅') ?? line(s03, '客户端'),
    devicesRaw: line(s03, '设备/速率'),
    supportRaw: line(s03, '售后'),
  };

  const brand = {
    // 01–06 品牌信息
    order: c.order, slug: c.slug, mdId: c.mdId,
    name: c.name, displayName: c.displayName,
    englishName: c.englishName, englishNameSource: c.englishNameSource,
    aliases: c.aliases,
    tagline: c.tagline,
    positioning: line(s01, '定位'),
    history: c.history,
    // 07–08 入口
    officialSite: c.officialSite,
    affiliate: c.affiliate,
    // 09–15 价格与流量
    minMonthly: { price: idx.minMonthly, text: idx.minMonthlyText, plan: monthlyPlan?.name ?? null, traffic: monthlyPlan?.traffic.raw ?? null },
    minYearly: { price: idx.minYearly, text: idx.minYearlyText, perMonth: idx.minYearly ? Math.round((idx.minYearly / 12) * 100) / 100 : null, plan: yearlyPlan?.name ?? null, traffic: yearlyPlan?.traffic.raw ?? null },
    historicalPriceFlags: [],
    billingCycles: cycles,
    resetRule: '周期套餐按月额度列示；具体重置日与结转规则以账户中心为准（资料未统一说明）。',
    oneTimePlans: plans.filter((p) => p.prices.oneTime).map((p) => p.name),
    priceNotes,
    // 16–19 网络
    network,
    nodeCount: network.nodes,
    nodeMultiplier: null,
    // 20–32 协议与客户端
    compat: c.compat,
    clients: c.clients,
    // 33–38 使用规则
    devices: c.devices,
    accountRules: c.accountRules,
    payment: null,
    support: c.support,
    strengths: c.strengths,
    limitations: c.limitations,
    // 39 优惠
    coupon: c.coupon,
    // 测试与场景
    tests: bullets(s04),
    scenarios: bullets(s05),
    // 40 来源
    sources: urls(s07),
    checkedDate: curation.checkedDate,
    dataVersion: DATA_VERSION,
  };
  if (c.slug === 'dalaoyun') brand.historicalPriceFlags.push('¥15 福云限时版为历史限时价格，不保证在售。');
  if (c.slug === 'v2yun') brand.historicalPriceFlags.push('¥14.9 节假日限时月付为历史限时价格，不保证在售。');
  if (c.slug === 'lightspeed') brand.historicalPriceFlags.push('另有 ¥17/月(110GB)、¥23/月(148GB)、¥90/年(59GB) 等历史档案，不与主参考档合并。');
  if (c.slug === 'stardream') brand.historicalPriceFlags.push('另有双专线 ¥16/月(100GB)、¥32/月(240GB) 记录，未确认是否同时在售。');

  brands.push(brand);
  pricing[c.slug] = plans;
  coupons.push({ slug: c.slug, name: c.name, ...c.coupon });
  compatibility[c.slug] = { name: c.name, ...c.compat, protocolsRaw: network.protocolsRaw, clientsRaw: network.clientsRaw };
  links.push({ slug: c.slug, name: c.name, ...c.affiliate, officialSite: c.officialSite });
  sources[c.slug] = { primary: urls(s07), tests: urls(s04), checkedDate: curation.checkedDate, dataVersion: DATA_VERSION };
}

if (brands.length !== 20) throw new Error(`品牌数量必须为20，当前 ${brands.length}`);
if (brands[0].slug !== 'lingdongyun') throw new Error('灵动云必须固定第一');

const write = (f, data) => writeFileSync(OUT(f), JSON.stringify(data, null, 2) + '\n', 'utf8');
write('brands.json', brands);
write('pricing.json', pricing);
write('coupons.json', coupons);
write('compatibility.json', compatibility);
write('brand-links.json', links);
write('sources.json', { md: 'sources/20家机场核心资料_推广链接完整版.md', checkedDate: curation.checkedDate, dataVersion: DATA_VERSION, brands: sources });
console.log(`✔ 导入 ${brands.length} 家品牌，${Object.values(pricing).flat().length} 个套餐`);

// 品牌数据导入：
//   前 19 家：sources/推荐机场资料库_19家_2026-12-03.md（站长提供的最新资料，纯文本分节格式）
//   大佬云：sources/大佬云品牌资料_2026-12-03.md（站长 2026-12-03 补充的单品牌资料，同一格式；curation 中以 mdFile 指定）
//   旧版解析（parseLegacy）保留给 source 为 md-2026-12-01 的品牌，目前没有品牌使用
// 与 src/data/brand-curation.json（顺序、推广链接、人工整理层）合并，生成：
//   brands.json / pricing.json / coupons.json / compatibility.json / brand-links.json / sources.json
// 原始 MD 只读，不做任何修改；资料里没有的字段不推算、不补数。
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MD19_PATH = path.join(root, 'sources', '推荐机场资料库_19家_2026-12-03.md');
const LEGACY_PATH = path.join(root, 'sources', '20家机场核心资料_推广链接完整版.md');
const CURATION_PATH = path.join(root, 'src', 'data', 'brand-curation.json');
const OUT = (f) => path.join(root, 'src', 'data', f);
const DATA_VERSION = 'md-2026-12-03';
const MD19_DATE = '2026-12-03';

const curation = JSON.parse(readFileSync(CURATION_PATH, 'utf8'));
const md19 = readFileSync(MD19_PATH, 'utf8').replace(/\r\n/g, '\n');
const legacyMd = readFileSync(LEGACY_PATH, 'utf8').replace(/\r\n/g, '\n');

const EMPTY_PRICES = () => ({ monthly: null, quarterly: null, semiannual: null, yearly: null, biennial: null, triennial: null, oneTime: null });
const CYCLE_WORD = { 月付: 'monthly', 季付: 'quarterly', 半年付: 'semiannual', 年付: 'yearly', 两年付: 'biennial', 二年付: 'biennial', 三年付: 'triennial' };
const num = (s) => Number(String(s).replace(/,/g, ''));
const LIMITED = /(?<!不)限时/;

// ---------------------------------------------------------------- 新版 19 家解析
function index19() {
  const rows = {};
  for (const l of md19.split('\n')) {
    const m = l.match(/^\|\s*(\d{2})\s*\|\s*(.+?)\s*\|\s*(https?:\/\/\S+)\s*\|$/);
    if (m) rows[m[2]] = { order: Number(m[1]), url: m[3] };
  }
  return rows;
}

function brandBlock(heading, text = md19) {
  const lines = text.split('\n');
  const start = lines.findIndex((l, i) => l.trim().replace(/\s+品牌资料$/, '品牌资料') === `${heading}品牌资料` && /^=+$/.test((lines[i + 1] ?? '').trim()));
  if (start < 0) throw new Error(`新版 MD 中找不到品牌：${heading}`);
  let end = lines.length;
  for (let i = start + 2; i < lines.length; i++) {
    if ((/品牌资料$/.test(lines[i].trim()) && /^=+$/.test((lines[i + 1] ?? '').trim())) || /^# /.test(lines[i])) { end = i; break; }
  }
  return lines.slice(start + 2, end);
}

const SECTION_RE = /^([一二三四五六七八九十]+)、(.+)$/;
function splitSections(block) {
  const intro = [];
  const sections = {};
  let cur = null;
  for (let i = 0; i < block.length; i++) {
    const l = block[i];
    const m = l.trim().match(SECTION_RE);
    if (m && /^-+$/.test((block[i + 1] ?? '').trim())) { cur = m[2].trim(); sections[cur] = []; i++; continue; }
    if (cur) sections[cur].push(l); else intro.push(l);
  }
  return { intro, sections };
}

/** 顶层 “键：值” 行与缩进子行 */
function kv(lines) {
  const items = [];
  for (const raw of lines ?? []) {
    if (!raw.trim()) continue;
    const indented = /^\s{2,}/.test(raw);
    const l = raw.trim();
    if (indented && items.length) { items[items.length - 1].children.push(l); continue; }
    const m = l.match(/^([^：:]{1,24}?)\s*[：:]\s*(.*)$/);
    if (m && !/^https?$/.test(m[1])) items.push({ key: m[1].trim(), value: m[2].trim(), children: [] });
    else items.push({ key: null, value: l, children: [] });
  }
  return items;
}
const get = (items, ...keys) => {
  for (const k of keys) { const it = items.find((x) => x.key === k); if (it) return it; }
  return null;
};
const val = (items, ...keys) => get(items, ...keys)?.value || null;

function parseTraffic(raw) {
  const t = raw.trim();
  const m = t.match(/([\d.]+)\s*(GB|TB)/i);
  const gb = m ? num(m[1]) * (m[2].toUpperCase() === 'TB' ? 1024 : 1) : null;
  const kind = /\/月/.test(t) ? 'monthly' : m ? 'total' : 'custom';
  return { raw: t.replace(/\s+/g, ''), gb, kind };
}

function parsePlans(lines) {
  const plans = [];
  const groupNotes = [];
  let group = null;
  for (const raw of lines ?? []) {
    if (!raw.trim()) continue;
    const l = raw.trim();
    if (!/^\s{2,}/.test(raw)) {
      group = /周期/.test(l) ? 'cycle' : /长周期/.test(l) ? 'long' : /年付/.test(l) ? 'yearlyLite' : /不限时|一次性/.test(l) ? 'oneTime' : /独享|定制/.test(l) ? 'custom' : 'other';
      if (/^长周期/.test(l)) group = 'long';
      continue;
    }
    if (group === 'long') { groupNotes.push(l); continue; }
    const m = l.match(/^(.+?)：(.+)$/);
    if (!m) continue;
    const name = m[1].trim();
    let rest = m[2].trim();
    const noteM = rest.match(/（([^）]*)）\s*$/);
    const note = noteM ? noteM[1] : null;
    if (noteM) rest = rest.slice(0, noteM.index).trim();
    const prices = EMPTY_PRICES();
    let trafficRaw = '';
    const parts = rest.split('，');
    if (parts.length > 1 && !/¥/.test(parts[0])) { trafficRaw = parts.shift(); }
    const priceText = parts.join('，');
    const cyc = [...priceText.matchAll(/(月付|季付|半年付|年付|两年付|二年付|三年付)\s*¥([\d.,]+)/g)];
    if (cyc.length) for (const c of cyc) prices[CYCLE_WORD[c[1]]] = { value: num(c[2]), from: false };
    else {
      const single = priceText.match(/¥([\d.,]+)(?:\/(月|年))?/);
      if (single) {
        const unit = single[2];
        const key = unit === '年' ? 'yearly' : unit === '月' ? 'monthly' : group === 'oneTime' ? 'oneTime' : 'monthly';
        prices[key] = { value: num(single[1]), from: false };
      }
    }
    const traffic = trafficRaw ? parseTraffic(trafficRaw) : { raw: rest.split('，')[0].includes('¥') ? '按需定制' : rest.split('，')[0], gb: null, kind: 'custom' };
    if (group === 'oneTime' && traffic.kind === 'monthly') traffic.kind = 'total';
    plans.push({ name, traffic, prices, group: group === 'other' ? 'cycle' : group, note });
  }
  // 同名套餐（如多个“永久不限时”）以流量区分，避免表格与权限范围混淆
  const seen = {};
  for (const p of plans) seen[p.name] = (seen[p.name] ?? 0) + 1;
  for (const p of plans) if (seen[p.name] > 1) p.name = `${p.name} ${p.traffic.raw.replace(/\/月$/, '')}`;
  return { plans, groupNotes };
}

function parseTests(lines) {
  const blocks = [];
  let cur = null;
  for (const raw of lines ?? []) {
    if (!raw.trim()) continue;
    const l = raw.trimEnd();
    const h = l.trim().match(/^【([^】]+)】\s*(.*)$/);
    if (h) { cur = { label: h[1], head: h[2], lines: [] }; blocks.push(cur); continue; }
    if (!cur) { cur = { label: null, head: '', lines: [] }; blocks.push(cur); }
    cur.lines.push(l);
  }
  return blocks.map((b) => {
    const items = kv(b.lines);
    const kind = /宽带节点实测图/.test(b.label ?? '') ? 'latency_chart'
      : /站长实测/.test(b.label ?? '') ? 'owner_speedtest'
      : /品牌方提供测速/.test(b.label ?? '') ? 'brand_speedtest'
      : /品牌方提供连通性/.test(b.label ?? '') ? 'brand_connectivity' : 'note';
    const t = { kind, label: b.label, head: b.head, items };
    if (kind === 'latency_chart') {
      const window = (b.head.match(/(\d{2}:\d{2})[–-](\d{2}:\d{2})/) || []).slice(1, 3);
      t.window = window.length ? `${window[0]}–${window[1]}` : null;
      t.dateText = b.head.replace(/，?\s*北京时间.*$/, '').trim() || null;
      t.period = val(items, '网络时段');
      t.source = val(items, '数据来源');
      t.protocol = val(items, '协议');
      const nodes = val(items, '节点');
      t.pending = !nodes;
      if (nodes) {
        const s = {};
        const total = nodes.match(/(\d+)\s*个/); s.total = total ? Number(total[1]) : null;
        const resp = nodes.match(/响应\s*(\d+)\s*个/); s.responded = resp ? Number(resp[1]) : s.total;
        const to = nodes.match(/超时\s*(\d+)\s*个（([^）]+)）/); s.timeouts = to ? Number(to[1]) : 0; s.timeoutNodes = to ? to[2] : null;
        const rate = nodes.match(/(?:响应率\s*)?([\d.]+)%/); s.rate = rate ? num(rate[1]) : null;
        const avg = nodes.match(/平均延迟\s*([\d.]+)\s*ms/); s.avg = avg ? num(avg[1]) : null;
        const mn = nodes.match(/最低\s*([\d.]+)\s*ms/); s.min = mn ? num(mn[1]) : null;
        const mx = nodes.match(/最高\s*([\d.]+)\s*ms/); s.max = mx ? num(mx[1]) : null;
        s.raw = nodes;
        t.summary = s;
      }
      const reg = get(items, '各地区延迟（按平均延迟由低到高）');
      t.regions = (reg?.children ?? []).map((r) => {
        const m = r.match(/^(\S+?)（(\d+)\s*个(?:，(\d+)\s*个响应)?）：\s*(.*)$/);
        if (!m) return { raw: r };
        const body = m[4];
        const avg = body.match(/([\d.]+)\s*ms/);
        const range = body.match(/（([\d.]+)–([\d.]+)\s*ms）/);
        return { region: m[1], nodes: Number(m[2]), responded: m[3] != null ? Number(m[3]) : Number(m[2]), avg: /超时/.test(body) ? null : avg ? num(avg[1]) : null, min: range ? num(range[1]) : avg ? num(avg[1]) : null, max: range ? num(range[2]) : avg ? num(avg[1]) : null, raw: r };
      });
      t.aux = val(items, '辅助策略（不计入统计）');
      t.lowNodes = val(items, '低延迟节点');
      t.highNodes = val(items, '高延迟节点');
      t.abnormal = val(items, '异常节点');
      t.nodeNote = val(items, '节点说明');
      t.recommend = val(items, '推荐主力时段');
      t.audience = val(items, '适合人群');
      t.advice = val(items, '使用建议');
      t.method = val(items, '统计口径');
      t.note = val(items, '说明');
    }
    return t;
  });
}

const splitList = (s) => (s ? s.split(/[，、,]\s*/).map((x) => x.trim()).filter(Boolean) : []);
const PROTO_MAP = [[/VLESS/i, 'vless'], [/VMess/i, 'vmess'], [/Trojan/i, 'trojan'], [/Shadowsocks|\bSS\b/i, 'shadowsocks'], [/Hysteria\s*2|Hy2/i, 'hysteria2'], [/TUIC/i, 'tuic']];
const SEC_MAP = [[/REALITY/i, 'reality'], [/\bTLS\b/i, 'tls']];

function parse19(c, text = md19) {
  const block = brandBlock(c.mdHeading19, text);
  const { intro, sections } = splitSections(block);
  const basic = kv(sections['基本信息']);
  const net = kv(sections['线路与节点']);
  const traffic = (sections['流量规则'] ?? []).map((l) => l.trim()).filter(Boolean);
  const dev = kv(sections['设备与客户端']);
  const media = kv(sections['流媒体与 AI']);
  const coupon = kv(sections['优惠码']);
  const support = kv(sections['客服与防骗']);
  const steps = (sections['购买流程'] ?? []).map((l) => l.trim()).filter((l) => /^\d+\./.test(l)).map((l) => l.replace(/^\d+\.\s*/, ''));
  const tests = parseTests(sections['节点测速与实测']);
  const { plans, groupNotes } = parsePlans(sections['套餐与价格']);
  if (!plans.length) throw new Error(`套餐解析失败：${c.name}`);

  // 介绍：去掉【小标题】与品牌口号类句子
  const introParas = intro.map((l) => l.trim()).filter((l) => l && !/^【.+】$/.test(l) && !/^品牌(使命|愿景|价值观|核心价值|口号)/.test(l) && !/｜/.test(l));
  // 最大优势 / 适合人群（灵动云为编号列表）
  let strengths = val(basic, '最大优势') ? [val(basic, '最大优势')] : [];
  if (!strengths.length) {
    const lines = sections['基本信息'] ?? [];
    const si = lines.findIndex((l) => /^最大优势：/.test(l.trim()));
    for (let i = si + 1; si >= 0 && i < lines.length; i++) {
      const l = lines[i].trim();
      if (/^适合人群/.test(l)) break;
      const m = l.match(/^\d+\.\s*(.+)$/);
      if (m) strengths.push(m[1]);
    }
  }
  let audience = /？$/.test(val(basic, '适合人群') ?? '') ? [] : splitList(val(basic, '适合人群'));
  if (!audience.length) audience = (sections['基本信息'] ?? []).map((l) => l.trim()).filter((l) => /^[①②③④⑤⑥⑦⑧⑨]/.test(l)).map((l) => l.replace(/^[①②③④⑤⑥⑦⑧⑨]\s*/, ''));

  const protoText = val(net, '协议');
  const protocols = PROTO_MAP.filter(([re]) => re.test(protoText ?? '')).map(([, k]) => k);
  const security = SEC_MAP.filter(([re]) => re.test(protoText ?? '')).map(([, k]) => k);
  const lineItem = get(net, '线路类型', '线路类型（按套餐档位）', '各地区线路类型');
  const lineType = lineItem ? [lineItem.value, ...lineItem.children].filter(Boolean).join('；') : null;
  const regionsLine = val(net, '节点地区');

  const couponCode = val(coupon, '优惠码');
  const discountText = val(coupon, '折扣');
  const dm = discountText?.match(/(\d(?:\.\d)?)\s*折/);
  const mdDiscount = dm ? Number(dm[1]) / 10 : null;
  const scopeParts = [
    val(coupon, '适用套餐') && `适用：${val(coupon, '适用套餐')}`,
    val(coupon, '不适用') && `不适用：${val(coupon, '不适用')}`,
    val(coupon, '使用限制') && `限制：${val(coupon, '使用限制')}`,
  ].filter(Boolean);

  return {
    introParas, basic, net, traffic, dev, media, coupon, support, steps, tests, plans, groupNotes,
    strengths, audience, protocols, security, protoText, lineType, regionsLine,
    couponCode, mdDiscount, discountText, couponScope: scopeParts.length ? `${scopeParts.join('；')}。实付金额以结算页为准。` : '适用套餐与叠加条件以结算页为准。',
  };
}

// ---------------------------------------------------------------- 旧版（大佬云）解析
const legacySections = legacyMd.split(/\n---\n/);
function lcells(line) { return line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((s) => s.trim()); }
const COL_MAP = { 月付: 'monthly', 季付: 'quarterly', 半年: 'semiannual', 年付: 'yearly', 两年: 'biennial', 三年: 'triennial', 一次性: 'oneTime' };
function lparseYuan(cell) {
  const c = (cell ?? '').trim();
  if (!c || c === '—' || c === '-') return null;
  const m = c.match(/([\d.]+)(\+)?/);
  return m ? { value: Number(m[1]), from: Boolean(m[2]) } : null;
}
function lparseTable(text) {
  const lines = text.split('\n');
  const hi = lines.findIndex((l) => /^\|\s*套餐\s*\|/.test(l));
  if (hi < 0) return [];
  const header = lcells(lines[hi]).map((h) => h.replace(/（元）/, ''));
  const plans = [];
  for (let i = hi + 2; i < lines.length && lines[i].startsWith('|'); i++) {
    const row = lcells(lines[i]);
    const plan = { name: row[0], traffic: parseTraffic(row[1]), prices: EMPTY_PRICES(), group: 'cycle', note: null };
    header.forEach((h, idx) => { const key = COL_MAP[h]; if (key) plan.prices[key] = lparseYuan(row[idx]); });
    if (/总量/.test(row[1])) { plan.traffic.kind = 'total'; plan.group = 'oneTime'; }
    plans.push(plan);
  }
  return plans;
}
const lline = (text, label) => (text.match(new RegExp(`^- ${label}：(.+)$`, 'm')) || [])[1]?.trim() ?? null;
const lsub = (text, n) => (text.match(new RegExp(`## ${n}[^\\n]*\\n([\\s\\S]*?)(?=\\n## |$)`)) || [])[1]?.trim() ?? '';
const lbullets = (text) => text.split('\n').filter((l) => l.startsWith('- ')).map((l) => l.slice(2).trim());
const urls = (text) => [...new Set([...text.matchAll(/https?:\/\/[^\s)）]+/g)].map((m) => m[0].replace(/[。，；]$/, '')))];
function parseLegacy(c) {
  const sec = legacySections.find((s) => s.trim().startsWith(`# ${c.mdHeading}｜`));
  if (!sec) throw new Error(`历史 MD 中找不到品牌：${c.mdHeading}`);
  const s01 = lsub(sec, '01'), s02 = lsub(sec, '02'), s03 = lsub(sec, '03'), s04 = lsub(sec, '04'), s05 = lsub(sec, '05'), s07 = lsub(sec, '07');
  const row = legacySections[0].split('\n').find((l) => { const x = lcells(l); return /^\d{2}$/.test(x[0] ?? '') && c.mdHeading.startsWith(x[1]); });
  const affiliateUrl = row ? lcells(row)[6] : null;
  if (affiliateUrl !== c.affiliate.url) throw new Error(`推广链接与历史 MD 不一致：${c.name}`);
  return {
    plans: lparseTable(s02),
    priceNotes: s02.split('\n').filter((l) => /^- (注意|其他|长周期)/.test(l)).map((l) => l.replace(/^- (注意：)?/, '').trim()),
    positioning: lline(s01, '定位'),
    network: { lineType: lline(s03, '线路'), regions: lline(s03, '地区'), nodes: lline(s03, '节点'), protocolsRaw: lline(s03, '协议'), clientsRaw: lline(s03, '客户端与订阅') ?? lline(s03, '客户端'), devicesRaw: lline(s03, '设备/速率'), supportRaw: lline(s03, '售后') },
    tests: lbullets(s04), scenarios: lbullets(s05), sources: urls(s07),
  };
}

// ---------------------------------------------------------------- 合并
const idx19 = index19();
const brands = [];
const pricing = {};
const coupons = [];
const compatibility = {};
const links = [];
const sources = {};
const CYCLES = ['monthly', 'quarterly', 'semiannual', 'yearly', 'biennial', 'triennial', 'oneTime'];
const planLabel = (p) => `${p.name}，${p.traffic.raw}`;
let lastMdOrder = 0;

for (const c of [...curation.brands].sort((a, b) => a.order - b.order)) {
  let brand;
  let plans;
  if (c.source === 'md-2026-12-03') {
    // 单品牌资料（如大佬云 2026-12-03 补充资料）：独立 MD 文件，推广链接写在“基本信息”
    const ownText = c.mdFile ? readFileSync(path.join(root, 'sources', c.mdFile), 'utf8').replace(/\r\n/g, '\n') : null;
    const d = parse19(c, ownText ?? md19);
    if (ownText) {
      const url = val(d.basic, '推广链接');
      if (url !== c.affiliate.url) throw new Error(`推广链接与品牌 MD 不一致：${c.name}\n MD: ${url}\n 整理层: ${c.affiliate.url}`);
    } else {
      const shortName = c.mdHeading19.replace(/（.*$/, '');
      const row = idx19[c.mdHeading19] ?? Object.entries(idx19).find(([k]) => k.startsWith(shortName))?.[1];
      if (!row) throw new Error(`新版索引缺少品牌：${c.name}`);
      if (row.url !== c.affiliate.url) throw new Error(`推广链接与新版 MD 不一致：${c.name}\n MD: ${row.url}\n 整理层: ${c.affiliate.url}`);
      // 站长可插入单独资料的品牌（大佬云第 5），因此只校验 19 家之间的相对顺序与 MD 一致
      if (row.order <= lastMdOrder) throw new Error(`展示顺序与新版 MD 的相对顺序不一致：${c.name}（MD 第 ${row.order}）`);
      lastMdOrder = row.order;
    }
    plans = d.plans;
    if (d.couponCode !== c.coupon.code && c.coupon.code) {
      // 优惠码以最新资料为准（例如无忧连接 2026-12-03 资料为 wuyou666）
      c.coupon.code = d.couponCode;
    }
    const discount = d.mdDiscount ?? c.coupon.discount; // 新资料未写折扣时沿用站长此前确认的折扣
    const regular = plans.filter((p) => p.group === 'cycle' && !LIMITED.test(`${p.name}${p.note ?? ''}`));
    const monthlyPlan = regular.filter((p) => p.prices.monthly).sort((a, b) => a.prices.monthly.value - b.prices.monthly.value)[0];
    const yearlyAll = plans.filter((p) => p.prices.yearly && !LIMITED.test(`${p.name}${p.note ?? ''}`));
    const yearlyPlan = yearlyAll.sort((a, b) => a.prices.yearly.value - b.prices.yearly.value)[0];
    const flags = plans.filter((p) => LIMITED.test(`${p.name}${p.note ?? ''}`)).map((p) => `${p.name}（${p.traffic.raw}，月付 ¥${p.prices.monthly?.value ?? '—'}）为限时档，资料标注“${p.note ?? '限时'}”，不保证在售。`);
    const cp = d.coupon;
    brand = {
      order: c.order, slug: c.slug, mdId: c.mdId, name: c.name, displayName: c.displayName,
      englishName: val(d.basic, '英文名', '英文品牌') ?? c.englishName, englishNameSource: val(d.basic, '英文名', '英文品牌') ? 'brand_data' : c.englishNameSource,
      aliases: c.aliases,
      tagline: (val(d.basic, '品牌定位') ?? c.tagline).replace(/[。；]$/, ''),
      positioning: val(d.basic, '品牌定位'),
      history: val(d.basic, '成立时间') ? `成立时间：${val(d.basic, '成立时间')}（站长提供的品牌资料）。` : '站长提供的资料未写成立时间。',
      founded: val(d.basic, '成立时间'),
      intro: d.introParas,
      officialSite: c.officialSite,
      affiliate: c.affiliate,
      minMonthly: { price: monthlyPlan?.prices.monthly.value ?? null, text: monthlyPlan ? `¥${monthlyPlan.prices.monthly.value}（${planLabel(monthlyPlan)}）` : '—', plan: monthlyPlan?.name ?? null, traffic: monthlyPlan?.traffic.raw ?? null },
      minYearly: { price: yearlyPlan?.prices.yearly.value ?? null, text: yearlyPlan ? `¥${yearlyPlan.prices.yearly.value}（${planLabel(yearlyPlan)}）` : '—', perMonth: yearlyPlan ? Math.round((yearlyPlan.prices.yearly.value / 12) * 100) / 100 : null, plan: yearlyPlan?.name ?? null, traffic: yearlyPlan?.traffic.raw ?? null },
      historicalPriceFlags: flags,
      billingCycles: CYCLES.filter((k) => plans.some((p) => p.prices[k])),
      resetRule: d.traffic.length ? d.traffic.join('；') : '资料未写流量重置规则，以账户中心为准。',
      trafficRules: d.traffic,
      oneTimePlans: plans.filter((p) => p.group === 'oneTime').map((p) => p.name),
      priceNotes: d.groupNotes.map((n) => `长周期：${n}`),
      network: {
        lineType: d.lineType, regions: d.regionsLine, nodes: val(d.net, '各地区节点数'),
        protocolsRaw: d.protoText, clientsRaw: val(d.dev, '使用方式'), devicesRaw: val(d.dev, '设备数'), supportRaw: val(d.support, '客服渠道'),
        multiplier: val(d.net, '倍率'),
      },
      nodeCount: (d.regionsLine?.match(/(\d+\+?)\s*个节点/) || [])[1] ?? null,
      nodeMultiplier: val(d.net, '倍率'),
      protocols: d.protocols, securityLayers: d.security,
      clientPolicy: {
        devices: val(d.dev, '设备数'), systems: val(d.dev, '支持系统'), usage: val(d.dev, '使用方式'),
        subscription: val(d.dev, '订阅链接'), thirdParty: val(d.dev, '第三方客户端'),
        otherDevices: val(d.dev, '电视盒子、软路由等其他设备'), download: val(d.dev, '下载渠道'),
      },
      media: {
        ipType: d.media.filter((x) => !x.key && /IP/.test(x.value)).map((x) => x.value)[0] ?? null,
        streaming: splitList(val(d.media, '流媒体')), ai: splitList(val(d.media, 'AI 工具')),
        crossBorder: val(d.media, '跨境 / 社交'),
        checks: [...d.media.filter((x) => /实测|检测/.test(x.key ?? '') && x.key !== '解锁 / 连通检测').map((x) => `${x.key}：${x.value}`), ...(get(d.media, '解锁 / 连通检测')?.children ?? [])],
        note: val(d.media, '说明'),
      },
      service: {
        channels: val(d.support, '客服渠道'), hours: val(d.support, '客服时间'), refund: val(d.support, '退款'),
        trial: val(d.support, '试用'), payment: val(d.support, '付款方式'), antiScam: val(d.support, '防骗提醒'),
        extra: d.support.filter((x) => !x.key).map((x) => x.value),
      },
      purchaseSteps: d.steps,
      audience: d.audience,
      compat: c.compat,
      clients: c.clients,
      devices: val(d.dev, '设备数') ?? c.devices,
      accountRules: c.accountRules,
      payment: val(d.support, '付款方式'),
      support: [val(d.support, '客服渠道'), val(d.support, '客服时间')].filter(Boolean).join('，') || '资料未写客服渠道，以官网为准',
      strengths: d.strengths,
      limitations: [],
      coupon: { code: d.couponCode ?? c.coupon.code, discount, discountStatus: discount ? 'user_confirmed' : 'unconfirmed', discountSource: d.mdDiscount ? `站长资料（${MD19_DATE}）` : discount ? '站长此前确认（2026-12-01）' : null, scope: d.couponScope, howTo: val(cp, '使用方法') },
      speedtests: d.tests.filter((t) => t.kind !== 'note'),
      tests: [], scenarios: [], sources: [],
      checkedDate: MD19_DATE, dataVersion: DATA_VERSION, dataSource: `sources/${c.mdFile ?? '推荐机场资料库_19家_2026-12-03.md'}`,
    };
    // 注意事项：只取资料里的客观限制
    const lim = [];
    if (val(cp, '不适用')) lim.push(`优惠码不适用：${val(cp, '不适用')}`);
    if (val(cp, '使用限制')) lim.push(`优惠码限制：${val(cp, '使用限制')}`);
    if (/不提供|不再提供|不对外/.test(brand.clientPolicy.subscription ?? '')) lim.push(`订阅链接：${brand.clientPolicy.subscription}`);
    if (val(d.support, '试用')) lim.push(`试用：${val(d.support, '试用')}`);
    if (/不支持|特殊商品/.test(val(d.support, '退款') ?? '')) lim.push(`退款：${val(d.support, '退款')}`);
    brand.limitations = lim;
  } else {
    const d = parseLegacy(c);
    plans = d.plans;
    const monthly = plans.filter((p) => p.prices.monthly).sort((a, b) => a.prices.monthly.value - b.prices.monthly.value)[0];
    const yearly = plans.filter((p) => p.prices.yearly).sort((a, b) => a.prices.yearly.value - b.prices.yearly.value)[0];
    brand = {
      order: c.order, slug: c.slug, mdId: c.mdId, name: c.name, displayName: c.displayName,
      englishName: c.englishName, englishNameSource: c.englishNameSource, aliases: c.aliases, tagline: c.tagline,
      positioning: d.positioning, history: c.history, founded: null, intro: [],
      officialSite: c.officialSite, affiliate: c.affiliate,
      minMonthly: { price: monthly?.prices.monthly.value ?? null, text: monthly ? `¥${monthly.prices.monthly.value}（${planLabel(monthly)}）` : '—', plan: monthly?.name ?? null, traffic: monthly?.traffic.raw ?? null },
      minYearly: { price: yearly?.prices.yearly.value ?? null, text: yearly ? `¥${yearly.prices.yearly.value}（${planLabel(yearly)}）` : '—', perMonth: yearly ? Math.round((yearly.prices.yearly.value / 12) * 100) / 100 : null, plan: yearly?.name ?? null, traffic: yearly?.traffic.raw ?? null },
      historicalPriceFlags: c.slug === 'dalaoyun' ? ['¥15 福云限时版为历史限时价格，不保证在售。', '2026-12-03 新版资料未收录大佬云，本页价格沿用 2026-12-01 历史资料。'] : [],
      billingCycles: CYCLES.filter((k) => plans.some((p) => p.prices[k])),
      resetRule: '周期套餐按月额度列示；具体重置日与结转规则以账户中心为准。', trafficRules: [],
      oneTimePlans: plans.filter((p) => p.prices.oneTime).map((p) => p.name),
      priceNotes: d.priceNotes,
      network: { ...d.network, multiplier: null }, nodeCount: d.network.nodes, nodeMultiplier: null,
      protocols: [], securityLayers: [], clientPolicy: null, media: null, service: null, purchaseSteps: [], audience: [],
      compat: c.compat, clients: c.clients, devices: c.devices, accountRules: c.accountRules, payment: null, support: c.support,
      strengths: c.strengths, limitations: c.limitations,
      coupon: { ...c.coupon, discountSource: c.coupon.discount ? '站长确认（2026-12-01）' : null, howTo: '在结算页优惠码栏填写，实付金额以结算页显示为准' },
      speedtests: [], tests: d.tests, scenarios: d.scenarios, sources: d.sources,
      checkedDate: '2026-12-01', dataVersion: 'md-2026-12-01', dataSource: 'sources/20家机场核心资料_推广链接完整版.md',
      legacyNote: c.legacyNote ?? null,
    };
  }
  brands.push(brand);
  pricing[c.slug] = plans;
  coupons.push({ slug: c.slug, name: c.name, ...brand.coupon });
  compatibility[c.slug] = { name: c.name, ...c.compat, protocolsRaw: brand.network.protocolsRaw, clientsRaw: brand.network.clientsRaw };
  links.push({ slug: c.slug, name: c.name, ...c.affiliate, officialSite: c.officialSite });
  sources[c.slug] = { primary: brand.dataSource, legacyUrls: brand.sources, checkedDate: brand.checkedDate, dataVersion: brand.dataVersion };
}

if (brands.length !== 20) throw new Error(`品牌数量必须为20，当前 ${brands.length}`);
if (brands[0].slug !== 'lingdongyun') throw new Error('灵动云必须固定第一');

const write = (f, data) => writeFileSync(OUT(f), JSON.stringify(data, null, 2) + '\n', 'utf8');
write('brands.json', brands);
write('pricing.json', pricing);
write('coupons.json', coupons);
write('compatibility.json', compatibility);
write('brand-links.json', links);
write('sources.json', { md: 'sources/推荐机场资料库_19家_2026-12-03.md', legacyMd: 'sources/20家机场核心资料_推广链接完整版.md', checkedDate: MD19_DATE, dataVersion: DATA_VERSION, brands: sources });
console.log(`✔ 导入 ${brands.length} 家品牌，${Object.values(pricing).flat().length} 个套餐，测速记录 ${brands.reduce((n, b) => n + b.speedtests.length, 0)} 条`);

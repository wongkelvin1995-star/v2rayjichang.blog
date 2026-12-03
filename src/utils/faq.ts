// 品牌专属 FAQ：只使用该品牌真实、可公开的数据（套餐价格、周期、优惠码、已发布的协议与订阅规则、测速记录、入口状态），
// 不生成 20 个品牌通用的模板问答，也不对未发布的协议/客户端给出答案。
import { brands, pricing, yuan, couponLabel, CYCLE_LABEL, type Brand } from './site';
import { permissionsFor, protocolsFor, scopeText, PERMISSION_LABEL, ITEM_LABEL } from './v2ray';
import type { Faq } from './content';

/** 历史资料里的描述性条目：剔除涉及协议/客户端/订阅且未发布的内容，以及占位性表述。
 *  2026-12-03 站长资料为第一级来源，条目原样保留（页面上标注为品牌资料）。 */
const UNVERIFIED = /订阅|客户端|协议|VLESS|VMess|Clash|v2ray|未确认|未独立|未验证|待确认|待核|未核|疑似|可能|IPLC|IEPL|BGP|专线/i;
export function profileItems(b: Brand, list: string[]): string[] {
  if (b.dataVersion === 'md-2026-12-03') return list;
  return list.filter((s) => !UNVERIFIED.test(s));
}

export function brandFaqs(b: Brand): Faq[] {
  const faqs: Faq[] = [];
  const perms = permissionsFor(b.slug);
  const plans = (pricing[b.slug] ?? []).map((p) => p.name);
  const protos = protocolsFor(b.slug).map((p) => ITEM_LABEL[p] ?? p);
  if (protos.length) {
    faqs.push({
      q: `${b.name}用的是什么协议？能用 v2rayN 吗？`,
      a: `站长提供的品牌资料（${b.checkedDate}）记载${b.name}节点协议为：${b.network.protocolsRaw}。协议只说明节点类型；能否用 v2rayN 等第三方客户端，要看是否提供订阅：${perms.map((p) => `${perms.length > 1 ? scopeText(p, plans) + '，' : ''}${p.summary}`).join('；') || '资料未写订阅政策'}。`,
    });
  } else if (perms.length) {
    faqs.push({
      q: `${b.name}哪些套餐可以使用第三方客户端？`,
      a: perms.map((p) => `${p.package_scope.join('、')}：${PERMISSION_LABEL[p.import_permission!] ?? p.import_permission}${p.conditions.length ? `（${p.conditions.join('；')}）` : ''}`).join('；') + `。核查日期 ${perms[0].verified_at}。`,
    });
  }
  if (b.slug === 'lingdongyun' && perms.length) {
    faqs.push({
      q: '灵动云哪些套餐可以领取第三方订阅？',
      a: perms.map((p) => `${scopeText(p, plans)}：${PERMISSION_LABEL[p.import_permission!] ?? p.import_permission}${p.conditions.length ? `（${p.conditions.join('；')}）` : ''}`).join('；') + `。规则来源：站长书面确认（${perms[0].verified_at}）。领取到的配置能在哪些客户端使用，取决于配置格式。`,
    });
  }
  faqs.push({
    q: `${b.name}最便宜的套餐多少钱？`,
    a: `最低月付为${b.minMonthly.text}${b.minYearly.price ? `；最低年付为${b.minYearly.text}，折合约${yuan(b.minYearly.perMonth)}/月，需一次付清` : ''}。${b.historicalPriceFlags.join('')}实付金额以结算页为准。`,
  });
  faqs.push({ q: `${b.name}优惠码 ${b.coupon.code} 怎么用？`, a: `在结算页优惠码栏填写 ${b.coupon.code}（${couponLabel(b)}）。${b.coupon.scope}` });
  const chart = (b.speedtests ?? []).find((t) => t.kind === 'latency_chart' && !t.pending && t.summary);
  if (chart?.summary) {
    const s = chart.summary;
    faqs.push({
      q: `${b.name}节点延迟怎么样？适合什么时段用？`,
      a: `站长提供的测试图（${chart.dateText ?? ''}，北京时间 ${chart.window}，${chart.period ?? ''}）中，${s.total} 个节点响应率 ${s.rate}%，平均延迟 ${s.avg} ms，最低 ${s.min} ms、最高 ${s.max} ms。${chart.recommend ? `资料建议的主力时段：${chart.recommend}。` : ''}这是客户端延迟，不等于下载速度或长期在线率。`,
    });
  }
  const cycles = b.billingCycles.map((x) => CYCLE_LABEL[x]).filter(Boolean);
  if (cycles.length) {
    faqs.push({ q: `${b.name}有哪些付费周期？`, a: `资料记录的周期：${cycles.join('、')}${b.oneTimePlans.length ? `；另有不限时流量包：${b.oneTimePlans.join('、')}` : ''}。完整价格见本页套餐表。` });
  }
  if (b.service?.refund || b.service?.trial) {
    faqs.push({ q: `${b.name}可以退款或试用吗？`, a: [b.service.refund && `退款：${b.service.refund}`, b.service.trial && `试用：${b.service.trial}`].filter(Boolean).join('；') + '。以品牌条款与客服答复为准。' });
  }
  if (b.affiliate.status === 'paused') {
    faqs.push({ q: `为什么${b.name}的注册按钮暂停了？`, a: `${b.affiliate.note}。本站在问题核实前暂停该入口，避免把访客带到错误或无法访问的页面。` });
  }
  return faqs;
}

export const allBrandFaqs = () => brands.map((b) => ({ brand: b, faqs: brandFaqs(b) }));

// 品牌专属 FAQ：每家 10 条，答案全部取自 brands.json 对应字段，不做推断。
import { brands, STATUS_META, EVIDENCE_LABEL, yuan, couponLabel, type Brand, type CompatItem } from './site';
import type { Faq } from './content';

const st = (c: CompatItem) => `【${STATUS_META[c.status].label}】${c.note}`;

function clientList(b: Brand) {
  const map: [string, string | null][] = [['Windows', b.clients.windows], ['macOS', b.clients.macos], ['Android', b.clients.android], ['iOS', b.clients.ios]];
  const known = map.filter(([, v]) => v).map(([k, v]) => `${k}：${v}`);
  return known.length ? known.join('；') + '。' : '资料未列出各平台客户端，需在账户中心或向客服确认。';
}

export function brandFaqs(b: Brand): Faq[] {
  const c = b.compat;
  const ev = (x: CompatItem) => (x.evidence && x.evidence !== 'none' ? `（证据类型：${EVIDENCE_LABEL[x.evidence] ?? x.evidence}）` : '');
  return [
    { q: `${b.name}是否提供第三方订阅？`, a: `${st(c.thirdPartySub)} 第三方订阅是否可用与套餐、账户状态有关，以账户中心和客服答复为准。` },
    { q: `${b.name}有V2Ray兼容性资料吗？`, a: `${st(c.v2ray)} 本站不会仅凭品牌名称或其他客户端的支持情况推断V2Ray兼容性。` },
    { q: `${b.name}明确支持VMess吗？`, a: `${st(c.vmess)}${ev(c.vmess)} 目前资料不足以把${b.name}列为明确支持VMess的品牌。` },
    { q: `${b.name}明确支持VLESS吗？`, a: `${st(c.vless)}${ev(c.vless)} 历史样本或宣传不等于当前所有套餐均可使用VLESS。` },
    { q: `${b.name}可以使用v2rayN吗？`, a: `${st(c.v2rayN)} 能否在v2rayN中使用取决于账户能否取得兼容格式的订阅，购买前请先确认。` },
    { q: `${b.name}官方客户端支持哪些设备？`, a: `${clientList(b)} ${c.officialClient.note}` },
    { q: `${b.name}不同套餐的客户端政策有区别吗？`, a: c.planDiff ?? `现有资料未显示${b.name}不同套餐之间的客户端政策差异；如需第三方导入，请针对具体套餐向客服确认。` },
    {
      q: `${b.name}最低套餐价格和流量是多少？`,
      a: `历史公开档案中，最低记录月付为${b.minMonthly.text}；最低记录年付为${yuan(b.minYearly.price)}${b.minYearly.traffic ? `（${b.minYearly.plan}，${b.minYearly.traffic}）` : ''}，折合约${yuan(b.minYearly.perMonth)}/月，需一次付清，并非可按月购买。${b.historicalPriceFlags.join('')}以上为档案标价，不代表2027年实时售价。`,
    },
    { q: `${b.name}优惠码${b.coupon.code}的适用范围是什么？`, a: `优惠码 ${b.coupon.code}：${couponLabel(b)}。${b.coupon.scope}` },
    { q: `购买${b.name}之前需要确认哪些服务限制？`, a: `${b.limitations.join('；')}。设备规则：${b.devices}` },
  ];
}

export const allBrandFaqs = () => brands.map((b) => ({ brand: b, faqs: brandFaqs(b) }));

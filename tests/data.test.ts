import { describe, it, expect } from 'vitest';
import { brands, pricing, couponLabel, yuan, perMonth } from '../src/utils/site';
import { allBrandFaqs } from '../src/utils/faq';
import faqGeneral from '../src/data/faq-general.json';
import keywords from '../src/data/seo-keyword-map.json';
import { permissionsFor, compatFor, publishedCompat, releases } from '../src/utils/v2ray';
import md19 from '../sources/推荐机场资料库_19家_2026-12-03.md?raw';
import dalaoMd from '../sources/大佬云品牌资料_2026-12-03.md?raw';

// 19 家相对顺序来自 2026-12-03 站长资料；大佬云按站长指示插入第 5（2026-12-03 单独资料）
const ORDER = ['lingdongyun', 'twilight', 'breezenet', 'flycat', 'dalaoyun', 'invisible', 'laddercloud', 'flyv', 'wavenet', 'worryfree', 'firefly',
  'v2yun', 'civet', 'globalcloud', 'kuajie', 'flashleap', 'sogo', 'stardream', 'lightspeed', 'u1s1'];
const mdFor = (b: { slug: string }) => (b.slug === 'dalaoyun' ? dalaoMd : md19);

describe('品牌数据', () => {
  it('恰好 20 家，顺序固定，灵动云第一', () => {
    expect(brands).toHaveLength(20);
    expect(brands.map((b) => b.slug)).toEqual(ORDER);
    expect(brands[0].name).toBe('灵动云');
  });
  it('推广链接与优惠码与原始 MD 一致（不改大小写与格式）', () => {
    for (const b of brands) {
      expect(mdFor(b).includes(b.affiliate.url), b.slug).toBe(true);
      expect(mdFor(b).includes(b.coupon.code), b.slug).toBe(true);
    }
  });
  it('折扣以最新站长资料为准；资料未写折扣时沿用此前确认的 8 折；星岛梦不写 8 折', () => {
    const NINE = ['breezenet', 'v2yun', 'sogo', 'stardream'];
    for (const b of brands) {
      expect(b.coupon.discount, b.slug).toBe(b.slug === 'dalaoyun' ? 0.7 : NINE.includes(b.slug) ? 0.9 : 0.8);
      expect(b.coupon.discountStatus).toBe('user_confirmed');
    }
    const sd = brands.find((b) => b.slug === 'stardream')!;
    expect(sd.coupon.code).toBe('nmw888');
    expect(couponLabel(sd)).not.toMatch(/8\s*折/);
    expect(brands.find((b) => b.slug === 'worryfree')!.coupon.code).toBe('wuyou666');
  });
  it('灵动云优惠码 ld888', () => expect(brands[0].coupon.code).toBe('ld888'));
  it('历史限时价被标注', () => {
    const dl = brands.find((b) => b.slug === 'dalaoyun')!;
    const v2 = brands.find((b) => b.slug === 'v2yun')!;
    expect(dl.minMonthly.price).toBe(19.99); // 2026-12-03 资料：初云·福利版
    expect(dl.coupon.code).toBe('dly888');
    expect(v2.minMonthly.price).toBe(19.9); // 限时档 ¥14.9 不作为最低常规价
    expect((pricing.v2yun ?? []).some((p) => p.prices.monthly?.value === 14.9)).toBe(true);
    expect(v2.historicalPriceFlags.join('')).toMatch(/限时/);
  });
  it('2026-12-03 新链接可打开且标题与品牌一致，全部恢复；梯子云不再指向灵动云域名', () => {
    expect(brands.filter((b) => b.affiliate.status === 'paused')).toHaveLength(0);
    expect(brands.find((b) => b.slug === 'laddercloud')!.affiliate.url).not.toMatch(/lingdong/);
  });
  it('每家都有套餐价格表', () => {
    for (const b of brands) expect((pricing[b.slug] ?? []).length, b.slug).toBeGreaterThan(0);
  });
});

describe('格式化', () => {
  it('yuan 去除多余小数', () => {
    expect(yuan(20)).toContain('20');
    expect(yuan(14.9)).toContain('14.9');
    expect(yuan(142.5)).toContain('142.5');
  });
  it('年付折月', () => expect(perMonth(204)).toBe(17));
});

describe('FAQ 与关键词', () => {
  it('品牌 FAQ 只用品牌专属数据，且 20 家之间问题不重复', () => {
    const all = allBrandFaqs();
    expect(all).toHaveLength(20);
    const qs = all.flatMap((x) => x.faqs.map((f) => f.q));
    expect(new Set(qs).size).toBe(qs.length);
    for (const x of all) {
      expect(x.faqs.length, x.brand.slug).toBeGreaterThanOrEqual(3);
      for (const f of x.faqs) expect(f.q.includes(x.brand.name), f.q).toBe(true);
    }
  });
  it('通用 FAQ 60 条，6 类各 10 条', () => {
    expect(faqGeneral).toHaveLength(60);
    const c: Record<string, number> = {};
    for (const f of faqGeneral) c[f.category] = (c[f.category] ?? 0) + 1;
    expect(Object.values(c)).toEqual([10, 10, 10, 10, 10, 10]);
  });
  it('关键词归属不重复（一个关键词只对应一个 URL）', () => {
    const list = keywords as unknown as Record<string, string>[];
    const set = new Set(list.map((k) => k.Keyword.toLowerCase().replace(/\s+/g, '')));
    expect(set.size).toBe(list.length);
    expect(list.find((k) => k.Keyword === 'V2Ray机场推荐')?.['Target URL']).toBe('https://v2rayjichang.blog/');
    expect(list.find((k) => k.Keyword === 'V2Ray机场')?.['Target URL']).toBe('https://v2rayjichang.blog/airports/');
  });
  it('关键词不含搜索引擎指标数据（字段留空）', () => {
    for (const k of keywords as unknown as Record<string, unknown>[]) {
      for (const [key, v] of Object.entries(k)) if (/Bing|Google/i.test(key)) expect(v === '' || v == null, key).toBe(true);
    }
  });
});

describe('发布模型', () => {
  it('只有已发布记录进入前端；灵动云破晓、凌霄为条件第三方订阅，其余套餐官方客户端', () => {
    expect(publishedCompat.every((r) => r.publication_status === 'published')).toBe(true);
    const ld = permissionsFor('lingdongyun');
    const cond = ld.find((p) => p.import_permission === 'conditional')!;
    expect([...cond.package_scope].sort()).toEqual(['凌霄', '破晓']);
    expect(cond.requires_support).toBe(true);
    expect(ld.find((p) => p.import_permission === 'official_client_only')).toBeTruthy();
  });
  it('其余 18 家的订阅规则来自 2026-12-03 站长资料，逐字归类，不推断 v2rayN', () => {
    const want: Record<string, string> = { flycat: 'allowed', laddercloud: 'allowed', breezenet: 'official_client_only', flyv: 'official_client_only', wavenet: 'official_client_only', worryfree: 'official_client_only', firefly: 'official_client_only', v2yun: 'official_client_only', civet: 'official_client_only', sogo: 'official_client_only', twilight: 'discouraged', invisible: 'discouraged', globalcloud: 'discouraged', kuajie: 'discouraged', flashleap: 'discouraged', stardream: 'discouraged', lightspeed: 'discouraged', u1s1: 'discouraged' };
    for (const [slug, perm] of Object.entries(want)) {
      const p = permissionsFor(slug);
      expect(p, slug).toHaveLength(1);
      expect(p[0].import_permission, slug).toBe(perm);
      expect(p[0].verified_at).toBe('2026-12-03');
      expect(String(p[0].listed_clients ?? ''), slug).not.toMatch(/v2rayN/i);
    }
  });
  it('大佬云：订阅不推荐，资料只写“可导入 Clash”，不外推到 v2rayN', () => {
    const p = permissionsFor('dalaoyun');
    expect(p).toHaveLength(1);
    expect(p[0].import_permission).toBe('discouraged');
    expect(p[0].summary).toMatch(/Clash/);
    expect(p[0].summary).toMatch(/不代表 v2rayN/);
    expect(p[0].listed_clients ?? null).toBeNull();
    expect(compatFor('dalaoyun').filter((r) => r.protocol).map((r) => r.protocol)).toEqual(['vless']);
  });
  it('协议记录与品牌资料原文一致（灵动云 SS、隐形人 VLESS+REALITY）', () => {
    expect(compatFor('lingdongyun').filter((r) => r.protocol).map((r) => r.protocol)).toEqual(['shadowsocks']);
    const inv = compatFor('invisible').filter((r) => r.protocol);
    expect(inv.map((r) => r.protocol)).toEqual(['vless']);
    expect(inv[0].security_type).toMatch(/reality/);
  });
  it('测速记录带来源与日期，浪网缺图的记录不发布', () => {
    const wn = brands.find((b) => b.slug === 'wavenet')!;
    expect(wn.speedtests!.find((t) => t.kind === 'latency_chart')!.pending).toBe(true);
    const ld = brands[0].speedtests!.find((t) => t.kind === 'latency_chart')!;
    expect(ld.summary!.avg).toBe(41.8);
    expect(ld.dateText).toBe('2026-11-29');
  });
  it('已发布记录不声称实际连接测试', () => {
    for (const r of publishedCompat) expect(r.test_result).not.toBe('passed');
  });
  it('客户端版本来自官方接口，不把预发布当稳定版', () => {
    for (const r of releases.filter((x) => x.ok && x.source === 'github')) {
      expect(r.prerelease, r.id).toBe(false);
      expect(r.version, r.id).toBeTruthy();
    }
  });
});
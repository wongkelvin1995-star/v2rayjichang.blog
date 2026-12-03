import { describe, it, expect } from 'vitest';
import { brands, pricing, couponLabel, yuan, perMonth } from '../src/utils/site';
import { allBrandFaqs } from '../src/utils/faq';
import faqGeneral from '../src/data/faq-general.json';
import keywords from '../src/data/seo-keyword-map.json';
import md from '../sources/20家机场核心资料_推广链接完整版.md?raw';

const ORDER = ['lingdongyun', 'twilight', 'breezenet', 'flycat', 'dalaoyun', 'flyv', 'wavenet', 'invisible', 'laddercloud', 'worryfree',
  'firefly', 'globalcloud', 'civet', 'flashleap', 'kuajie', 'sogo', 'v2yun', 'u1s1', 'lightspeed', 'stardream'];

describe('品牌数据', () => {
  it('恰好 20 家，顺序固定，灵动云第一', () => {
    expect(brands).toHaveLength(20);
    expect(brands.map((b) => b.slug)).toEqual(ORDER);
    expect(brands[0].name).toBe('灵动云');
  });
  it('推广链接与优惠码与原始 MD 一致（不改大小写与格式）', () => {
    for (const b of brands) {
      expect(md.includes(b.affiliate.url), b.slug).toBe(true);
      expect(md.includes(b.coupon.code), b.slug).toBe(true);
    }
  });
  it('前 19 家为用户确认 8 折；星岛梦折扣未确认，不写 8 折', () => {
    for (const b of brands.slice(0, 19)) {
      expect(b.coupon.discount, b.slug).toBe(0.8);
      expect(b.coupon.discountStatus).toBe('user_confirmed');
    }
    const sd = brands[19];
    expect(sd.coupon.code).toBe('nmw888');
    expect(sd.coupon.discount).toBeNull();
    expect(couponLabel(sd)).not.toMatch(/8\s*折/);
  });
  it('灵动云优惠码 ld888', () => expect(brands[0].coupon.code).toBe('ld888'));
  it('历史限时价被标注', () => {
    const dl = brands.find((b) => b.slug === 'dalaoyun')!;
    const v2 = brands.find((b) => b.slug === 'v2yun')!;
    expect(dl.minMonthly.price).toBe(15);
    expect(dl.historicalPriceFlags.join('')).toMatch(/限时/);
    expect(v2.minMonthly.price).toBe(14.9);
    expect(v2.historicalPriceFlags.join('')).toMatch(/限时/);
  });
  it('失效或错指的推广链接已暂停（梯子云、Sogo云）', () => {
    const paused = brands.filter((b) => b.affiliate.status === 'paused').map((b) => b.slug).sort();
    expect(paused).toEqual(['laddercloud', 'sogo']);
  });
  it('没有品牌被标为 confirmed_supported（无确认证据）', () => {
    for (const b of brands) expect(b.compat.v2ray.status).not.toBe('confirmed_supported');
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
  it('品牌 FAQ 共 200 条，每家 10 条', () => {
    const all = allBrandFaqs();
    expect(all).toHaveLength(20);
    for (const x of all) expect(x.faqs).toHaveLength(10);
  });
  it('通用 FAQ 40 条', () => expect(faqGeneral).toHaveLength(40));
  it('关键词 400 条且不重复', () => {
    expect(keywords).toHaveLength(400);
    const set = new Set((keywords as unknown as Record<string, string>[]).map((k) => k.Keyword));
    expect(set.size).toBe(400);
  });
  it('关键词不含 Bing 指标数据（字段留空）', () => {
    for (const k of keywords as unknown as Record<string, unknown>[]) {
      for (const [key, v] of Object.entries(k)) if (/Bing/i.test(key)) expect(v === '' || v == null, key).toBe(true);
    }
  });
});

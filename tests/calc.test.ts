import { describe, it, expect } from 'vitest';
import { monthlyEquivalent, totalCost, monthlyTraffic, suggestTier } from '../src/scripts/calc';
import { searchDocs } from '../src/scripts/search';

describe('预算计算', () => {
  it('折合月成本', () => {
    expect(monthlyEquivalent(204, 'y')).toBe(17);
    expect(monthlyEquivalent(20, 'm', 0.8)).toBe(16);
    expect(monthlyEquivalent(57, 'q')).toBe(19);
  });
  it('未确认折扣时按原价', () => expect(monthlyEquivalent(96, 'y', null)).toBe(8));
  it('总额按整周期向上取整', () => {
    expect(totalCost(204, 'y', 13)).toBe(408);
    expect(totalCost(20, 'm', 3, 0.8)).toBe(48);
    expect(totalCost(57, 'q', 1)).toBe(57);
  });
});

describe('流量估算', () => {
  const zero = { video4k: 0, video1080: 0, video720: 0, call: 0, browse: 0, music: 0, game: 0, downloadsGb: 0, days: 30, buffer: 0 };
  it('零使用为 0', () => expect(monthlyTraffic(zero)).toBe(0));
  it('含冗余比例', () => expect(monthlyTraffic({ ...zero, video1080: 1, buffer: 0.2 })).toBe(90));
  it('档位建议', () => {
    expect(suggestTier(50)).toMatch(/轻量/);
    expect(suggestTier(120)).toMatch(/入门/);
    expect(suggestTier(2000)).toMatch(/1TB以上/);
  });
});

describe('站内搜索', () => {
  const docs = [
    { t: 'VMess 协议', u: '/protocols/vmess/', k: 'vmess aead', c: '协议' },
    { t: '灵动云', u: '/brands/lingdongyun/', k: 'ld888 v2rayn', c: '品牌' },
    { t: 'v2rayN 客户端', u: '/clients/v2rayn/', k: 'windows', c: '客户端' },
  ];
  it('空查询返回空', () => expect(searchDocs(docs, '  ')).toEqual([]));
  it('标题命中优先', () => expect(searchDocs(docs, 'v2rayn')[0].u).toBe('/clients/v2rayn/'));
  it('多词需全部命中', () => expect(searchDocs(docs, 'vmess windows')).toEqual([]));
  it('不区分大小写', () => expect(searchDocs(docs, 'LD888')[0].u).toBe('/brands/lingdongyun/'));
});

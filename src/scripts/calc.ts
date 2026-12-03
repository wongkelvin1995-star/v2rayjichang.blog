// 预算与流量计算的纯函数，供工具页面与单元测试共用。
export type Cycle = 'm' | 'q' | 'h' | 'y';
export const CYCLE_MONTHS: Record<Cycle, number> = { m: 1, q: 3, h: 6, y: 12 };
export const CYCLE_NAME: Record<Cycle, string> = { m: '月付', q: '季付', h: '半年付', y: '年付' };

export interface PlanLike { m: number | null; q: number | null; h: number | null; y: number | null; gb: number | null; kind: string }

/** 某周期的折合月成本；discount 仅在折扣已确认时传入（如 0.8）。 */
export function monthlyEquivalent(price: number, cycle: Cycle, discount: number | null = null): number {
  const v = (price * (discount ?? 1)) / CYCLE_MONTHS[cycle];
  return Math.round(v * 100) / 100;
}

/** 使用 months 个月所需支付总额：按周期整周期购买，不足一个周期按一个周期计。 */
export function totalCost(price: number, cycle: Cycle, months: number, discount: number | null = null): number {
  const periods = Math.ceil(months / CYCLE_MONTHS[cycle]);
  return Math.round(periods * price * (discount ?? 1) * 100) / 100;
}

export interface Usage {
  video4k: number; video1080: number; video720: number; call: number; browse: number; music: number; game: number; // 每天小时数
  downloadsGb: number; // 每月额外下载 GB
  days: number; // 每月使用天数
  buffer: number; // 冗余比例，如 0.2
}
/** 估算单价（GB/小时），可在页面修改；均为常见码率的粗略估计，不是测量值。 */
export const RATE = { video4k: 7, video1080: 2.5, video720: 1.2, call: 0.8, browse: 0.15, music: 0.07, game: 0.05 };

export function monthlyTraffic(u: Usage, rate = RATE): number {
  const daily = u.video4k * rate.video4k + u.video1080 * rate.video1080 + u.video720 * rate.video720 + u.call * rate.call + u.browse * rate.browse + u.music * rate.music + u.game * rate.game;
  const total = (daily * u.days + u.downloadsGb) * (1 + u.buffer);
  return Math.round(total * 10) / 10;
}

export function suggestTier(gb: number): string {
  if (gb <= 60) return '轻量档（约60GB/月以内，可考虑年付轻量包）';
  if (gb <= 150) return '入门档（100–150GB/月）';
  if (gb <= 400) return '进阶档（200–400GB/月）';
  if (gb <= 1024) return '高流量档（500GB–1TB/月）';
  return '商业/超大流量档（1TB以上/月）';
}

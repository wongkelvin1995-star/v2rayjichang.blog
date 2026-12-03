import { brands, pricing, type Brand, type Plan } from './site';

export interface FlatPlan { brand: Brand; plan: Plan }
export const allPlans: FlatPlan[] = brands.flatMap((b) => (pricing[b.slug] ?? []).map((plan) => ({ brand: b, plan })));

export const monthlyPlans = allPlans.filter((x) => x.plan.prices.monthly && x.plan.traffic.kind === 'monthly');
export const yearlyPlans = allPlans.filter((x) => x.plan.prices.yearly);
export const oneTimePlans = allPlans.filter((x) => x.plan.prices.oneTime);

export const perGb = (price: number, gb: number | null) => (gb ? Math.round((price / gb) * 1000) / 1000 : null);
export const isLimited = (x: FlatPlan) => /限时/.test(x.plan.name);

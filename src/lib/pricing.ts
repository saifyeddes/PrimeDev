import type { Complexity } from "./academic";

export interface PricingSettingsLike {
  defaultPerPage: number;
  minimumPrice: number;
  complexityLow: number;
  complexityMedium: number;
  complexityHigh: number;
  urgentDays: number;
  urgentMultiplier: number;
  fastDays: number;
  fastMultiplier: number;
}

export interface ServiceLike {
  pricingUnit: string;
  price: number | null;
}

export interface PromotionLike {
  type: string;
  value: number;
}

export function complexityMultiplier(c: Complexity, s: PricingSettingsLike): number {
  if (c === "LOW") return s.complexityLow;
  if (c === "HIGH") return s.complexityHigh;
  return s.complexityMedium;
}

export function daysUntil(deadline: Date, now = new Date()): number {
  return Math.ceil((deadline.getTime() - now.getTime()) / 86_400_000);
}

export function urgencyMultiplier(deadline: Date | null, s: PricingSettingsLike, now = new Date()): number {
  if (!deadline) return 1;
  const days = daysUntil(deadline, now);
  if (days < s.urgentDays) return s.urgentMultiplier;
  if (days < s.fastDays) return s.fastMultiplier;
  return 1;
}

/** Base price before multipliers, from the service type and page count. */
export function basePriceFor(
  service: ServiceLike | null | undefined,
  pages: number | null | undefined,
  s: PricingSettingsLike,
): number {
  const p = pages && pages > 0 ? pages : 0;
  if (service?.pricingUnit === "FIXED" && service.price != null) return service.price;
  const perPage = service?.pricingUnit === "PER_PAGE" && service.price != null ? service.price : s.defaultPerPage;
  return perPage * p;
}

export function discountFor(subtotal: number, promo: PromotionLike | null | undefined): number {
  if (!promo) return 0;
  const d = promo.type === "FIXED" ? promo.value : (subtotal * promo.value) / 100;
  return Math.min(Math.max(d, 0), subtotal);
}

export interface QuoteCalculation {
  basePrice: number;
  complexityMul: number;
  urgencyMul: number;
  subtotal: number;
  discount: number;
  total: number;
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Suggested price = max(minimum, base × complexity × urgency) − promotion − extra discount.
 * Admins can always override the final total.
 */
export function calculateQuote(input: {
  basePrice: number;
  complexityMul: number;
  urgencyMul: number;
  minimumPrice: number;
  promotion?: PromotionLike | null;
  extraDiscount?: number;
}): QuoteCalculation {
  const raw = input.basePrice * input.complexityMul * input.urgencyMul;
  const subtotal = round2(Math.max(raw, input.minimumPrice));
  const promo = discountFor(subtotal, input.promotion);
  const discount = round2(Math.min(subtotal, promo + Math.max(input.extraDiscount ?? 0, 0)));
  return {
    basePrice: round2(input.basePrice),
    complexityMul: input.complexityMul,
    urgencyMul: input.urgencyMul,
    subtotal,
    discount,
    total: round2(subtotal - discount),
  };
}

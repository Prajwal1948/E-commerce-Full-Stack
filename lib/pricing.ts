import {
  SHIPPING_METHODS,
  ShippingMethodKey,
  TAX_RATE,
} from "./constants";

export interface CouponInput {
  code: string;
  discountType: "PERCENT" | "FIXED" | string;
  discountValue: number;
  minOrderAmount: number;
  maxDiscount?: number | null;
  usageLimit?: number | null;
  usedCount?: number;
  isActive: boolean;
  expiresAt?: Date | string | null;
}

export interface PriceLineItem {
  unitPrice: number; // minor units
  quantity: number;
}

export interface OrderPricingBreakdown {
  subtotal: number;
  discount: number;
  tax: number;
  shippingCost: number;
  total: number;
}

export function validateCouponEligibility(
  coupon: CouponInput,
  subtotalMinor: number,
  now: Date = new Date()
): { valid: true } | { valid: false; reason: string } {
  if (!coupon.isActive) {
    return { valid: false, reason: "This coupon code is no longer active." };
  }
  if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < now.getTime()) {
    return { valid: false, reason: "This coupon code has expired." };
  }
  if (
    coupon.usageLimit !== null &&
    coupon.usageLimit !== undefined &&
    (coupon.usedCount ?? 0) >= coupon.usageLimit
  ) {
    return { valid: false, reason: "This coupon has reached its usage limit." };
  }
  if (subtotalMinor < coupon.minOrderAmount) {
    return {
      valid: false,
      reason: `Minimum order amount of ${(coupon.minOrderAmount / 100).toFixed(0)} is required for this coupon.`,
    };
  }
  return { valid: true };
}

export function calculateCouponDiscount(
  coupon: CouponInput | null | undefined,
  subtotalMinor: number,
  now: Date = new Date()
): number {
  if (!coupon || subtotalMinor <= 0) return 0;
  const check = validateCouponEligibility(coupon, subtotalMinor, now);
  if (!check.valid) return 0;

  let discount = 0;
  if (coupon.discountType === "PERCENT") {
    discount = Math.round((subtotalMinor * coupon.discountValue) / 100);
    if (coupon.maxDiscount && coupon.maxDiscount > 0) {
      discount = Math.min(discount, coupon.maxDiscount);
    }
  } else {
    discount = coupon.discountValue;
  }

  return Math.max(0, Math.min(discount, subtotalMinor));
}

export function calculateShippingCost(
  subtotalAfterDiscountMinor: number,
  shippingMethod: ShippingMethodKey = "STANDARD"
): number {
  if (subtotalAfterDiscountMinor <= 0) return 0;
  const config = SHIPPING_METHODS[shippingMethod] ?? SHIPPING_METHODS.STANDARD;
  if (
    config.freeThresholdMinor !== null &&
    subtotalAfterDiscountMinor >= config.freeThresholdMinor
  ) {
    return 0;
  }
  return config.costMinor;
}

export function calculateOrderTotals(params: {
  items: PriceLineItem[];
  coupon?: CouponInput | null;
  shippingMethod?: ShippingMethodKey;
  now?: Date;
}): OrderPricingBreakdown {
  const subtotal = params.items.reduce(
    (sum, item) => sum + Math.max(0, item.unitPrice) * Math.max(0, item.quantity),
    0
  );

  const discount = calculateCouponDiscount(params.coupon, subtotal, params.now);
  const taxableAmount = Math.max(0, subtotal - discount);
  const tax = Math.round(taxableAmount * TAX_RATE);
  const shippingCost = calculateShippingCost(
    taxableAmount,
    params.shippingMethod ?? "STANDARD"
  );
  const total = taxableAmount + tax + shippingCost;

  return {
    subtotal,
    discount,
    tax,
    shippingCost,
    total,
  };
}

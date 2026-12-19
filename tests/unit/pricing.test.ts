import { describe, expect, it } from "vitest";
import {
  calculateCouponDiscount,
  calculateOrderTotals,
  calculateShippingCost,
  validateCouponEligibility,
} from "@/lib/pricing";
import { calculateDiscountPercent, formatMoney } from "@/lib/currency";

describe("Pricing & Coupon Engine", () => {
  const welcomeCoupon = {
    code: "WELCOME10",
    discountType: "PERCENT",
    discountValue: 10,
    minOrderAmount: 50000, // ₹500
    maxDiscount: 150000, // ₹1,500
    isActive: true,
    expiresAt: new Date(Date.now() + 86_400_000),
  };

  it("validates coupon eligibility based on active flag, expiry, and minimum spend", () => {
    expect(validateCouponEligibility(welcomeCoupon, 100000)).toEqual({ valid: true });
    expect(validateCouponEligibility(welcomeCoupon, 20000).valid).toBe(false);
    expect(
      validateCouponEligibility({ ...welcomeCoupon, isActive: false }, 100000).valid
    ).toBe(false);
    expect(
      validateCouponEligibility(
        { ...welcomeCoupon, expiresAt: new Date(Date.now() - 86_400_000) },
        100000
      ).valid
    ).toBe(false);
  });

  it("caps percentage coupon discount at maxDiscount", () => {
    // 10% of ₹20,000 (2,000,000 paise) = ₹2,000, capped at ₹1,500 (150,000 paise)
    expect(calculateCouponDiscount(welcomeCoupon, 2000000)).toBe(150000);
    // 10% of ₹1,000 (100,000 paise) = ₹100 (10,000 paise)
    expect(calculateCouponDiscount(welcomeCoupon, 100000)).toBe(10000);
  });

  it("calculates fixed coupon discounts without exceeding subtotal", () => {
    const flatCoupon = {
      code: "FLAT500",
      discountType: "FIXED",
      discountValue: 50000,
      minOrderAmount: 0,
      isActive: true,
    };
    expect(calculateCouponDiscount(flatCoupon, 120000)).toBe(50000);
    expect(calculateCouponDiscount(flatCoupon, 30000)).toBe(30000);
  });

  it("computes free standard shipping above ₹1,999 and paid express shipping", () => {
    expect(calculateShippingCost(150000, "STANDARD")).toBe(9900);
    expect(calculateShippingCost(199900, "STANDARD")).toBe(0);
    expect(calculateShippingCost(500000, "EXPRESS")).toBe(24900);
  });

  it("computes full order breakdown (subtotal, discount, 18% tax, shipping, total)", () => {
    const totals = calculateOrderTotals({
      items: [
        { unitPrice: 100000, quantity: 2 }, // ₹2,000
      ],
      coupon: welcomeCoupon, // 10% -> ₹200 off -> ₹1,800 taxable
      shippingMethod: "STANDARD",
    });

    expect(totals.subtotal).toBe(200000);
    expect(totals.discount).toBe(20000);
    expect(totals.tax).toBe(32400); // 18% of 180,000
    expect(totals.shippingCost).toBe(9900); // 180,000 < 199,900
    expect(totals.total).toBe(180000 + 32400 + 9900);
  });
});

describe("Currency Formatting", () => {
  it("formats INR and USD minor units cleanly", () => {
    const inr = formatMoney(149900, "INR", { convertFromInr: false });
    expect(inr).toContain("1,499");

    const usd = formatMoney(2500, "USD", { convertFromInr: false });
    expect(usd).toBe("$25.00");
  });

  it("calculates discount percentages accurately", () => {
    expect(calculateDiscountPercent(150000, 200000)).toBe(25);
    expect(calculateDiscountPercent(200000, 200000)).toBe(0);
    expect(calculateDiscountPercent(200000, null)).toBe(0);
  });
});


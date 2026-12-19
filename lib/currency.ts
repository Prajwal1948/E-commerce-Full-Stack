export type SupportedCurrency = "INR" | "USD";

// Fixed display conversion rate when switching INR base minor units -> USD minor units
const INR_PER_USD = 84;

export function getActiveCurrency(): SupportedCurrency {
  const configured = process.env.NEXT_PUBLIC_DEFAULT_CURRENCY?.toUpperCase();
  return configured === "USD" ? "USD" : "INR";
}

export function convertFromBaseMinorUnits(
  amountMinorInr: number,
  targetCurrency: SupportedCurrency = getActiveCurrency()
): number {
  if (targetCurrency === "USD") {
    return Math.round(amountMinorInr / INR_PER_USD);
  }
  return Math.round(amountMinorInr);
}

export function formatMoney(
  amountMinor: number,
  currency: SupportedCurrency = getActiveCurrency(),
  options?: { convertFromInr?: boolean }
): string {
  const effectiveMinor =
    options?.convertFromInr === false
      ? amountMinor
      : convertFromBaseMinorUnits(amountMinor, currency);

  const major = effectiveMinor / 100;
  const locale = currency === "INR" ? "en-IN" : "en-US";

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: currency === "INR" && effectiveMinor % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(major);
}

export function calculateDiscountPercent(
  priceMinor: number,
  compareAtPriceMinor?: number | null
): number {
  if (!compareAtPriceMinor || compareAtPriceMinor <= priceMinor) return 0;
  return Math.round(((compareAtPriceMinor - priceMinor) / compareAtPriceMinor) * 100);
}

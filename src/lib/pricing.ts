// The ONLY place price math lives (docs/FOUNDATION.md section 7). Pure functions, unit-tested in Step 8.

/** Base + selected options + accessories. All integer EGP. */
export function totalPriceEgp(
  baseEgp: number,
  optionPrices: number[],
  accessoryPrices: number[],
): number {
  const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
  return baseEgp + sum(optionPrices) + sum(accessoryPrices);
}

/**
 * Monthly payment for a financed amount over `months` at an annual percentage rate.
 * Amortising loan; 0% rate divides evenly. Returns an integer EGP amount, rounded to the nearest pound.
 */
export function monthlyPaymentEgp(
  priceEgp: number,
  downPaymentEgp: number,
  months: number,
  annualRatePct: number,
): number {
  const principal = Math.max(0, priceEgp - downPaymentEgp);
  if (months <= 0) return principal;
  const r = annualRatePct / 100 / 12;
  if (r === 0) return Math.round(principal / months);
  const payment = (principal * r) / (1 - Math.pow(1 + r, -months));
  return Math.round(payment);
}

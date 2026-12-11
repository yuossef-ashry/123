export type RateType = "flat" | "reducing";
export const TERMS = [12, 24, 36, 48, 60] as const;

export type Estimate = {
  loan: number;
  monthly: number;
  interest: number;
  total: number;
};

/** Flat: interest on the whole loan for the whole term. Reducing: standard amortised payment. */
export function estimate(
  loan: number,
  annualPct: number,
  months: number,
  type: RateType,
): Estimate {
  if (!Number.isFinite(loan) || loan <= 0 || !Number.isFinite(annualPct) || annualPct < 0 || !Number.isInteger(months) || months < 1) {
    return { loan: 0, monthly: 0, interest: 0, total: 0 };
  }
  const r = annualPct / 100;
  if (type === "flat") {
    const interest = loan * r * (months / 12);
    const total = loan + interest;
    return { loan, monthly: total / months, interest, total };
  }
  const m = r / 12;
  const monthly = m === 0 ? loan / months : (loan * m) / -Math.expm1(-months * Math.log1p(m));
  const total = monthly * months;
  return { loan, monthly, interest: total - loan, total };
}

/** Accepts Arabic-Indic digits and separators typed by the user. */
export function parseNumber(raw: string): number {
  const latin = raw
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06f0-\u06f9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[\u066c,\s]/g, "")
    .replace(/\u066b/g, ".");
  const n = Number(latin);
  return Number.isFinite(n) ? n : NaN;
}

import { DEMO_EGP_PER_USD, type Currency } from "./config";

// Latin digits in both languages (docs/FOUNDATION.md section 6).
const numberingLocale = (locale: string) => (locale === "ar" ? "ar-EG-u-nu-latn" : "en-EG");

export function formatMoney(
  amountEgp: number,
  currency: Currency,
  locale: string,
  egpPerUsd: number = DEMO_EGP_PER_USD,
): string {
  const value = currency === "USD" ? amountEgp / egpPerUsd : amountEgp;
  return (
    new Intl.NumberFormat(numberingLocale(locale), {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    })
      .format(value)
      /* Intl separates the code with a no-break space; the frames use a plain space. */
      .replace(/\u00a0/g, " ")
  );
}

/** An add-on price: "+ EGP 45,000" in English; in Arabic Intl places the sign next to the digits so it reads correctly right to left. */
export function formatAddon(
  amountEgp: number,
  locale: string,
  gap = " ",
  currency: Currency = "EGP",
  egpPerUsd: number = DEMO_EGP_PER_USD,
): string {
  const value = currency === "USD" ? amountEgp / egpPerUsd : amountEgp;
  if (locale !== "ar") return `+${gap}${formatMoney(amountEgp, currency, locale, egpPerUsd)}`;
  return new Intl.NumberFormat(numberingLocale(locale), {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
    signDisplay: "exceptZero",
  })
    .format(value)
    .replace(/\u00a0/g, " ");
}

export function formatNumber(value: number, locale: string): string {
  return new Intl.NumberFormat(numberingLocale(locale)).format(value);
}

/** Specs can be null (no official source found). Returns null so the UI shows a dash, never a guess. */
/** Plain numbers with a capped number of decimals. Latin digits in both languages. */
export function formatDecimal(value: number, locale: string, maximumFractionDigits = 0): string {
  return new Intl.NumberFormat(numberingLocale(locale), { maximumFractionDigits }).format(value);
}

export function formatPower(hp: number | null, kw: number | null, locale: string): string | null {
  if (hp === null && kw === null) return null;
  if (hp === null) return `${formatNumber(kw as number, locale)} kW`;
  if (kw === null) return `${formatNumber(hp, locale)} hp`;
  return `${formatNumber(hp, locale)} hp / ${formatNumber(kw, locale)} kW`;
}

/** "5 December 2026" / "٥ ديسمبر" style, but always Latin digits. Takes a YYYY-MM-DD string. */
export function formatDateLong(iso: string, locale: string): string {
  return new Intl.DateTimeFormat(numberingLocale(locale), {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T12:00:00Z`));
}

export function formatWeekdayDate(iso: string, locale: string): string {
  return new Intl.DateTimeFormat(numberingLocale(locale), {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(`${iso}T12:00:00Z`));
}

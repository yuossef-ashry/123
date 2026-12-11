import { COMPARE_MAX } from "./config";

export function uniqueModelIds(ids: readonly string[], available?: ReadonlySet<string>): string[] {
  return [...new Set(ids)].filter((id) => id && (!available || available.has(id))).slice(0, COMPARE_MAX);
}

export function modelComparisonHref(locale: string, ids: readonly string[]): string {
  return `/${locale}/compare?${new URLSearchParams({ models: ids.join(",") })}`;
}

/** Missing measurements cannot establish a difference between otherwise equal cars. */
export function hasKnownDifferences(values: readonly (string | number | null)[]): boolean {
  return new Set(values.filter((value) => value !== null)).size > 1;
}

export function optionComparisonKey(options: readonly { key: string; priceEgp: number }[]): string {
  return JSON.stringify(options.map((option) => `${option.key}:${option.priceEgp}`).sort());
}

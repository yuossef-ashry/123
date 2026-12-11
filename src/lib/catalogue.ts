// Catalogue query model: filtering, sorting and URL parsing.
// All state is symbolic ASCII keys so a filtered URL is shareable across
// languages and currencies (see PAGE-RULES rule 3). Prices stay in EGP here;
// formatting happens in the view.

import type { Body, BrandId, Model, Variant } from "@/types/contract";

export type SortKey = "showroom" | "price-asc" | "price-desc";
export type BodyBucket = "suv" | "saloon" | "hatch" | "coupe";
export type PriceBand = "under-3m" | "3-6m" | "6-10m" | "10m-plus";
export type Powertrain = "petrol" | "electric";

export const MARQUE_ORDER: BrandId[] = ["bmw", "mini", "rolls-royce"];

export const BODY_BUCKETS: { key: BodyBucket; bodies: Body[] }[] = [
  { key: "suv", bodies: ["suv"] },
  { key: "saloon", bodies: ["saloon", "gran-coupe"] },
  { key: "hatch", bodies: ["hatch"] },
  { key: "coupe", bodies: ["coupe", "convertible"] },
];

/** Bands, not a slider: the spread runs from 1.7M to 42M EGP. */
export const PRICE_BANDS: { key: PriceBand; min: number; max: number | null }[] = [
  { key: "under-3m", min: 0, max: 3_000_000 },
  { key: "3-6m", min: 3_000_000, max: 6_000_000 },
  { key: "6-10m", min: 6_000_000, max: 10_000_000 },
  { key: "10m-plus", min: 10_000_000, max: null },
];

export const SORT_KEYS: SortKey[] = ["showroom", "price-asc", "price-desc"];
export const BODY_KEYS = BODY_BUCKETS.map((b) => b.key);
export const PRICE_KEYS = PRICE_BANDS.map((b) => b.key);
export const POWERTRAIN_KEYS: Powertrain[] = ["petrol", "electric"];

export type Filters = {
  marque: BrandId[];
  body: BodyBucket[];
  price: PriceBand[];
  powertrain: Powertrain[];
  q: string;
  sort: SortKey;
};

export const EMPTY_FILTERS: Filters = {
  marque: [],
  body: [],
  price: [],
  powertrain: [],
  q: "",
  sort: "showroom",
};

type RawParams = Record<string, string | string[] | undefined>;

function list(value: string | string[] | undefined): string[] {
  if (!value) return [];
  const raw = Array.isArray(value) ? value.join(",") : value;
  return raw
    .split(",")
    .map((v) => v.trim().toLowerCase())
    .filter(Boolean);
}

function pick<T extends string>(values: string[], allowed: readonly T[]): T[] {
  return [...new Set(values)].filter((v): v is T => (allowed as readonly string[]).includes(v));
}

/** Unknown or malformed values are dropped rather than throwing: a stale link still renders. */
export function parseFilters(params: RawParams): Filters {
  const sort = list(params.sort)[0];
  return {
    marque: pick(list(params.marque), MARQUE_ORDER),
    body: pick(list(params.body), BODY_KEYS),
    price: pick(list(params.price), PRICE_KEYS),
    powertrain: pick(list(params.powertrain), POWERTRAIN_KEYS),
    q: (Array.isArray(params.q) ? params.q[0] ?? "" : params.q ?? "").trim(),
    sort: SORT_KEYS.includes(sort as SortKey) ? (sort as SortKey) : "showroom",
  };
}

export function toSearchParams(filters: Filters): string {
  const params = new URLSearchParams();
  if (filters.marque.length) params.set("marque", filters.marque.join(","));
  if (filters.body.length) params.set("body", filters.body.join(","));
  if (filters.price.length) params.set("price", filters.price.join(","));
  if (filters.powertrain.length) params.set("powertrain", filters.powertrain.join(","));
  if (filters.q) params.set("q", filters.q);
  if (filters.sort !== "showroom") params.set("sort", filters.sort);
  return params.toString();
}

export function activeFilterCount(filters: Filters): number {
  return (
    filters.marque.length +
    filters.body.length +
    filters.price.length +
    filters.powertrain.length +
    (filters.q ? 1 : 0)
  );
}

export type CatalogueRow = {
  model: Model;
  /** Cheapest priced variant: what "From" means on the card. */
  entry: Variant;
  priceEgp: number;
  powertrains: Powertrain[];
  /** Buckets the model belongs to, so a filter never disagrees with the badge. */
  buckets: BodyBucket[];
  searchText: string;
};

export type CatalogueSearchTerms = (model: Model) => string[];

export function normalizeCatalogueQuery(value: string): string {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/\p{M}|ـ/gu, "")
    .replace(/ى/g, "ي")
    .replace(/[٠-٩۰-۹]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹".indexOf(digit) % 10))
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

function powertrainOf(variant: Variant): Powertrain | null {
  if (variant.drivetrain === "electric") return "electric";
  if (
    variant.drivetrain === "petrol" ||
    variant.drivetrain === "mild-hybrid" ||
    variant.drivetrain === "plug-in-hybrid"
  ) {
    return "petrol";
  }
  return null;
}

export function buildRows(
  models: Model[],
  variants: Variant[],
  searchTerms?: CatalogueSearchTerms,
): CatalogueRow[] {
  const byModel = new Map<string, Variant[]>();
  for (const variant of variants) {
    const list = byModel.get(variant.modelId) ?? [];
    list.push(variant);
    byModel.set(variant.modelId, list);
  }

  const rows: CatalogueRow[] = [];
  for (const model of models) {
    const own = byModel.get(model.id) ?? [];
    const priced = own.filter((variant) => Number.isFinite(variant.priceEgp));
    if (!priced.length) continue;
    const entry = priced.reduce((a, b) => (a.priceEgp <= b.priceEgp ? a : b));
    const powertrains = Array.from(
      new Set(priced.map(powertrainOf).filter((p): p is Powertrain => p !== null)),
    );
    const buckets = BODY_BUCKETS.filter((bucket) => bucket.bodies.includes(model.body)).map(
      (bucket) => bucket.key,
    );
    const searchText = normalizeCatalogueQuery(
      [
        model.name,
        model.series,
        model.id,
        model.slug,
        model.brandId,
        model.body,
        ...buckets,
        ...own.map((variant) => variant.name),
        ...(searchTerms?.(model) ?? []),
      ].join(" "),
    );
    rows.push({ model, entry, priceEgp: entry.priceEgp, powertrains, buckets, searchText });
  }
  return rows;
}

export function matches(row: CatalogueRow, filters: Filters): boolean {
  if (filters.marque.length && !filters.marque.includes(row.model.brandId)) return false;
  if (filters.body.length && !row.buckets.some((b) => filters.body.includes(b))) return false;
  if (filters.powertrain.length && !row.powertrains.some((p) => filters.powertrain.includes(p))) {
    return false;
  }
  if (filters.price.length) {
    const inBand = filters.price.some((key) => {
      const band = PRICE_BANDS.find((b) => b.key === key);
      if (!band) return false;
      return row.priceEgp >= band.min && (band.max === null || row.priceEgp < band.max);
    });
    if (!inBand) return false;
  }
  if (filters.q) {
    const query = normalizeCatalogueQuery(filters.q);
    if (!query || !query.split(" ").every((word) => row.searchText.includes(word))) return false;
  }
  return true;
}

/** Showroom order: marque blocks in nav order, models in the order the showroom lists them. */
export function sortRows(rows: CatalogueRow[], sort: SortKey): CatalogueRow[] {
  const copy = [...rows];
  if (sort === "price-asc") return copy.sort((a, b) => a.priceEgp - b.priceEgp);
  if (sort === "price-desc") return copy.sort((a, b) => b.priceEgp - a.priceEgp);
  return copy.sort((a, b) => {
    const marque = MARQUE_ORDER.indexOf(a.model.brandId) - MARQUE_ORDER.indexOf(b.model.brandId);
    return marque;
  });
}

export function queryCatalogue(
  models: Model[],
  variants: Variant[],
  filters: Filters,
  searchTerms?: CatalogueSearchTerms,
): CatalogueRow[] {
  return sortRows(
    buildRows(models, variants, searchTerms).filter((row) => matches(row, filters)),
    filters.sort,
  );
}

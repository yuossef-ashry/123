// PHAROS MOTORS data contract (frozen at Step 1, see docs/FOUNDATION.md section 4).
// Money is always an integer EGP. Missing specs are null, never guessed.
// Every user-facing text is LocalText: English AND Arabic from the first seed record.

export type BrandId = "bmw" | "mini" | "rolls-royce";

export type Body =
  "suv" | "saloon" | "touring" | "coupe" | "gran-coupe" | "convertible" | "hatch" | "roadster";

export type Drivetrain = "petrol" | "diesel" | "plug-in-hybrid" | "mild-hybrid" | "electric";

export type LocalText = { en: string; ar: string };

export interface Brand {
  id: BrandId;
  name: string;
  slug: string;
  theme: BrandId;
  tagline: LocalText;
  logoText: string;
}

/** Egypt availability is unverified for every model until someone checks it. Never assume. */
export type EgyptAvailability = "unknown" | "available" | "not-offered";

/** Press photograph credit. Kept in the data layer so every image carries its source. */
export interface PhotoCredit {
  caption: string;
  source: string;
  page: string;
  original: string;
  licence: string;
  licenceUrl: string;
  /** width / height of the delivered file, so the frame can match it exactly. */
  aspect?: number;
}

export interface Model {
  id: string;
  brandId: BrandId;
  slug: string;
  name: string;
  series: string;
  body: Body;
  /** M, JCW, Black Badge */
  isPerformance: boolean;
  tagline: LocalText;
  hero: string;
  /** Smaller crop-free copy for the catalogue grid. */
  card?: string;
  gallery: string[];
  photo?: PhotoCredit;
  /** Official page this was collected from */
  sourceUrl: string;
  /** Market of the official page (e.g. "UK", "SG", "INTL"). Lineups differ per market. */
  sourceMarket: string;
  egyptAvailability: EgyptAvailability;
  variantIds: string[];
}

/** Historical reference entry supplied separately from the showroom catalogue. */
export interface ModelGeneration {
  id: string;
  brand: BrandId;
  model: string;
  chassisCodes: string[];
  yearStart: number;
  /** Null means the reference does not supply an end year. */
  yearEnd: number | null;
  yearPrecision: string;
  reviewStatus: string;
  sources: string[];
}

export interface Variant {
  id: string;
  modelId: string;
  name: string;
  /** Spec fields are null when no official source was found. Never guessed. */
  drivetrain: Drivetrain | null;
  year: number | null;
  /** Integer EGP. Demo price, not a real quote (priceBasis says so). */
  priceEgp: number;
  priceBasis: "demo";
  /** Legacy field name. Interpret the number using powerUnit. */
  powerHp: number | null;
  powerUnit?: "PS" | "hp" | "bhp";
  powerKw: number | null;
  torqueNm: number | null;
  zeroTo100: number | null;
  topSpeedKmh: number | null;
  rangeKm: number | null;
  consumption: number | null;
  /** WLTP combined range as published ("6.3–6.1"), when the marque gives a range rather than one figure. */
  consumptionText?: string | null;
  /** What the consumption figure counts: litres of fuel, or kilowatt-hours of electricity. */
  consumptionUnit?: "l" | "kwh";
  /** The test cycle the consumption figure was measured on. Printed with the row. */
  consumptionCycle?: "WLTP";
  /** Boot volume with the roof down, where a convertible publishes two figures. */
  bootOpenL?: number | null;
  co2: number | null;
  transmission: string | null;
  drive: "rwd" | "fwd" | "awd" | null;
  seats: number | null;
  lengthMm: number | null;
  widthMm: number | null;
  heightMm: number | null;
  trunkL: number | null;
  weightKg: number | null;
  /** Market the numbers come from (specs differ between markets). */
  specMarket: string;
  /** Official pages the numbers were read from. */
  specSources: string[];
  /** A localized explanation of source scope, measurement, or missing data. */
  specContext?: LocalText;
  /** Plain-language caveats: derived values, inferred labels, old brochures, preliminary data. */
  notes: string[];
}

export interface Option {
  id: string;
  variantId: string;
  type: "colour" | "wheels" | "interior" | "package";
  name: LocalText;
  priceEgp: number;
  image?: string;
  swatch?: string;
  /** Options are demo content, not the manufacturer's real configurator data. */
  source: "demo";
}

export interface Accessory {
  id: string;
  name: LocalText;
  priceEgp: number;
  image?: string;
  modelIds: string[];
}

export interface CartLine {
  variantId: string;
  optionIds: string[];
  accessoryIds: string[];
  qty: number;
}

/** Reservation only: no deposit, no payment fields. Confirmed by order number (id). */
export interface Order {
  id: string;
  lines: CartLine[];
  totalEgp: number;
  status: "reserved" | "confirmed" | "ready";
  createdAt: string;
}

/** Fictional showroom. */
export interface Dealer {
  id: string;
  name: LocalText;
  city: LocalText;
  address: LocalText;
  phone: string;
  lat: number;
  lng: number;
}

/**
 * V2, NOT BUILT in V1. A Variant is a catalogue entry; an InventoryUnit is one physical car
 * in stock. Kept as a type only so adding stock later never changes Variant or Model.
 */
export interface InventoryUnit {
  id: string;
  variantId: string;
  dealerId: string;
  colourOptionId: string | null;
  status: "in-stock" | "reserved" | "sold";
}

/** My Collection stores a model plus the trim the visitor was looking at. */
export interface CollectionItem {
  modelId: string;
  trimId: string;
}

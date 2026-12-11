import { totalPriceEgp } from "@/lib/pricing";
import type { Accessory, CartLine, LocalText, Option } from "@/types/contract";

import {
  applyChoice,
  normaliseSelection,
  optionKey,
  OPTION_TYPES,
  SINGLE_TYPES,
  slugify,
  typeOfKey,
  type OptionType,
  type Rule,
} from "./engine";

type Choice = { type: OptionType; name: LocalText; priceEgp: number; key?: string };

export type BuildChoice = Choice & { id: string; key: string; swatch?: string };

const PARAM_BY_TYPE = {
  colour: "paint",
  wheels: "wheels",
  interior: "interior",
  package: "packages",
  accessory: "accessories",
} satisfies Record<OptionType, string>;

const CONFIGURATION_PARAMS = [
  "variant",
  "trim",
  "colour",
  "from",
  "adjusted",
  ...Object.values(PARAM_BY_TYPE),
];

type ConfigurationQuery = Record<string, string | string[] | undefined> | URLSearchParams;

const keyOf = (choice: Choice) => choice.key ?? `${choice.type}:${slugify(choice.name.en)}`;

export function optionsByKey<T extends Choice>(options: T[]): Map<string, T> {
  return new Map(options.map((option) => [keyOf(option), option]));
}

export function buildChoices(options: Option[], accessories: Accessory[]): BuildChoice[] {
  return [
    ...options.map(({ id, type, name, priceEgp, swatch }) => ({
      id,
      key: optionKey({ type, name }),
      type,
      name,
      priceEgp,
      swatch,
    })),
    ...accessories.map(({ id, name, priceEgp }) => ({
      id,
      key: `accessory:${id}`,
      type: "accessory" as const,
      name,
      priceEgp,
    })),
  ];
}

/** Replay explicit selections first, then fill missing single-choice groups with included options. */
export function resolveSelection(
  choices: string[],
  options: Choice[],
  rules: Rule[],
  preferred: string[] = [],
): { selection: string[]; rejected: string[] } {
  const available = new Set(options.map(keyOf));
  const resolved = normaliseSelection(choices, rules, available);
  let { selection } = resolved;

  for (const type of SINGLE_TYPES) {
    if (selection.some((key) => typeOfKey(key) === type)) continue;

    const included = options.filter((option) => option.type === type && option.priceEgp === 0);
    included.sort(
      (a, b) => Number(preferred.includes(keyOf(b))) - Number(preferred.includes(keyOf(a))),
    );

    for (const option of included) {
      const result = applyChoice(selection, keyOf(option), rules, available);
      if (!result.conflict) {
        selection = result.selection;
        break;
      }
    }
  }

  return { selection, rejected: resolved.rejected };
}

export function defaultSelection(
  options: Choice[],
  preferred: string[] = [],
  rules: Rule[] = [],
): string[] {
  return resolveSelection([], options, rules, preferred).selection;
}

export function queryValue(query: ConfigurationQuery, key: string): string | undefined {
  if (query instanceof URLSearchParams) return query.get(key) ?? undefined;
  const value = query[key];
  return Array.isArray(value) ? value[0] : value;
}

export function requestedVariant(query: ConfigurationQuery): string | undefined {
  return queryValue(query, "variant") ?? queryValue(query, "trim");
}

export function selectionFromQuery(
  query: ConfigurationQuery,
  options: Choice[],
  rules: Rule[],
  preferred: string[] = [],
): { selection: string[]; rejected: string[] } {
  const choices = OPTION_TYPES.flatMap((type) => {
    const value =
      queryValue(query, PARAM_BY_TYPE[type]) ??
      (type === "colour" ? queryValue(query, "colour") : undefined);
    return (value?.split(",") ?? [])
      .map((slug) => slug.trim())
      .filter(Boolean)
      .map((slug) => `${type}:${slug}`);
  });
  return resolveSelection(choices, options, rules, preferred);
}

/** Resolve existing cart IDs within the saved trim, repairing only unavailable or incompatible choices. */
export function selectionFromSaved(
  line: CartLine,
  options: BuildChoice[],
  rules: Rule[],
  preferred: string[] = [],
) {
  const byId = new Map(options.map((option) => [option.id, option.key]));
  const prefix = `${line.variantId}--`;
  const choices = [...line.optionIds, ...(line.accessoryIds ?? [])].map((id) => {
    const exact = byId.get(id);
    if (exact) return exact;
    if (!id.startsWith(prefix)) return id;

    // Some earlier IDs used the option's full name after the trim prefix.
    const slug = slugify(id.slice(prefix.length));
    const matching = options.filter((option) => option.key.split(":")[1] === slug);
    return matching.length === 1 ? matching[0].key : id;
  });
  return resolveSelection(choices, options, rules, preferred);
}

/** The shareable query for a build, in display order. */
export function queryFromSelection<T extends { type: OptionType }>(
  selection: string[],
  byKey: Map<string, T>,
): Record<string, string> {
  const query: Record<string, string> = {};
  for (const type of OPTION_TYPES) {
    const slugs = selection
      .filter((key) => byKey.get(key)?.type === type)
      .map((key) => key.slice(key.indexOf(":") + 1));
    if (slugs.length) query[PARAM_BY_TYPE[type]] = slugs.join(",");
  }
  return query;
}

/** Keep unrelated query parameters and hashes on in-page changes. */
export function writeBuildQuery<T extends { type: OptionType }>(
  params: URLSearchParams,
  variant: string,
  selection: string[],
  byKey: Map<string, T>,
): void {
  for (const name of CONFIGURATION_PARAMS) params.delete(name);
  params.set("variant", variant);
  for (const [name, value] of Object.entries(queryFromSelection(selection, byKey))) {
    params.set(name, value);
  }
}

export function buildPriceEgp<T extends { priceEgp: number; type?: OptionType }>(
  baseEgp: number,
  selection: string[],
  byKey: Map<string, T>,
): number {
  const prices: number[] = [];
  const accessories: number[] = [];
  for (const key of new Set(selection)) {
    const option = byKey.get(key);
    if (!option || !Number.isSafeInteger(option.priceEgp) || option.priceEgp < 0) continue;
    (option.type === "accessory" ? accessories : prices).push(option.priceEgp);
  }
  return totalPriceEgp(baseEgp, prices, accessories);
}

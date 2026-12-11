// Proves the configurator rules engine with real seed data.
// Run: npx tsx scripts/test-configurator.ts

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import type { Accessory, Model, Option, Variant } from "../src/types/contract";
import {
  applyChoice,
  findConflict,
  normaliseSelection,
  SINGLE_TYPES,
  type ConfiguratorData,
} from "../src/lib/configurator/engine";
import {
  buildChoices,
  buildPriceEgp,
  defaultSelection,
  optionsByKey,
  requestedVariant,
  selectionFromQuery,
  selectionFromSaved,
  writeBuildQuery,
} from "../src/lib/configurator/build";

const root = join(import.meta.dirname, "..");
const read = <T>(file: string): T => JSON.parse(readFileSync(join(root, file), "utf8")) as T;

const data = read<ConfiguratorData>("data/seed/configurator.json");
const allOptions = read<Option[]>("data/seed/options.json");
const variants = read<Variant[]>("data/seed/variants.json");
const allAccessories = read<Accessory[]>("data/seed/accessories.json");
const models = read<Model[]>("data/seed/models.json");

let failures = 0;
function check(name: string, condition: boolean, detail: string) {
  if (!condition) failures += 1;
  console.log(`${condition ? "PASS" : "FAIL"}  ${name}  ${detail}`);
}

const money = (n: number) => `EGP ${n.toLocaleString("en-US")}`;

for (const variant of variants) {
  const entry = data.models.find((model) => model.modelId === variant.modelId);
  const model = models.find((model) => model.id === variant.modelId);
  if (!model) throw new Error(`missing model ${variant.modelId}`);
  const preferred = entry?.defaultSelection ?? (entry?.defaultPaint ? [entry.defaultPaint] : []);
  const options = buildChoices(
    allOptions.filter((option) => option.variantId === variant.id),
    allAccessories.filter((item) => item.modelIds.includes(variant.modelId)),
  );
  const byKey = optionsByKey(options);
  const base = variant.priceEgp;
  const price = (selection: string[]) => buildPriceEgp(base, selection, byKey);

  console.log(`\n--- ${variant.id} (${variant.name}, base ${money(base)})`);

  const start = defaultSelection(options, preferred, data.rules);
  check(
    "default build is valid",
    findConflict(start, data.rules) === null && price(start) === base,
    `price ${money(price(start))}`,
  );
  check(
    "default build has one of each single type",
    SINGLE_TYPES.every((type) => start.filter((key) => key.startsWith(`${type}:`)).length === 1),
    start.join(" + "),
  );

  const query = new URLSearchParams({ campaign: "test", trim: "legacy", colour: "old" });
  writeBuildQuery(query, variant.id, start, byKey);
  const back = selectionFromQuery(query, options, data.rules, preferred);
  check(
    "link round trip keeps the trim, build and unrelated parameters",
    requestedVariant(query) === variant.id &&
      query.get("campaign") === "test" &&
      !query.has("colour") &&
      !query.has("trim") &&
      back.selection.length === start.length &&
      back.selection.every((key) => start.includes(key)),
    query.toString(),
  );
  check(
    "options have unique keys and valid prices",
    byKey.size === options.length &&
      options.every((option) => Number.isSafeInteger(option.priceEgp) && option.priceEgp >= 0),
    `${options.length} options`,
  );
  check(
    "each offered choice has a valid state with offered and priced dependencies",
    options.every((option) => {
      const available = new Set(byKey.keys());
      const selected = applyChoice(start, option.key, data.rules, available);
      const existing = selected.conflict?.becauseKey;
      if (existing && available.has(existing)) {
        const retry = applyChoice(
          start.filter((key) => key !== existing),
          option.key,
          data.rules,
          available,
        );
        return retry.conflict === null && retry.selection.every((key) => available.has(key));
      }
      return !selected.conflict && selected.selection.every((key) => available.has(key));
    }),
    "valid for the active trim",
  );
  check(
    "stage photograph and prepared renders exist",
    [entry?.stage.photo ?? model.hero, ...Object.values(entry?.renders ?? {})].every((src) =>
      existsSync(join(root, `public${src}`)),
    ),
    "local image paths",
  );
}

// --- Rolls-Royce: two light finishes are refused --------------------------------
{
  const entry = data.models.find((m) => m.modelId === "rr-phantom")!;
  const variant = variants.find((v) => v.id === entry.variantId)!;
  const options = allOptions.filter((o) => o.variantId === entry.variantId);
  const byKey = optionsByKey(options);
  const base = variant.priceEgp as number;

  const start = ["colour:salamanca-blue", "interior:seashell-leather", "wheels:21-inch-wheels"];
  const before = buildPriceEgp(base, start, byKey);
  const white = applyChoice(start, "colour:english-white", data.rules);
  check(
    "Phantom refuses English White with Seashell leather",
    white.conflict?.rule.id === "rr-light-finishes" && white.selection === start,
    `because ${white.conflict?.becauseKey}`,
  );
  check(
    "a refused paint is never counted",
    buildPriceEgp(base, white.selection, byKey) === before,
    `${money(before)} unchanged`,
  );

  const blackInterior = applyChoice(start, "interior:black-leather", data.rules);
  const whiteThen = applyChoice(blackInterior.selection, "colour:english-white", data.rules);
  check(
    "with Black leather the same paint is allowed",
    whiteThen.conflict === null && whiteThen.selection.includes("colour:english-white"),
    `price ${money(buildPriceEgp(base, whiteThen.selection, byKey))}`,
  );
  const loaded = normaliseSelection(
    [
      "colour:salamanca-blue",
      "wheels:22-inch-wheels",
      "interior:black-leather",
      "package:starlight-headliner",
    ],
    data.rules,
  ).selection;
  check(
    "a loaded Phantom adds up",
    buildPriceEgp(base, loaded, byKey) === base + 400000 + 500000 + 900000,
    `${money(buildPriceEgp(base, loaded, byKey))} = base + 400,000 + 500,000 + 900,000`,
  );
}

// --- BMW: M Sport pulls in the M wheel, and the packages exclude ----------------
{
  const entry = data.models.find((m) => m.modelId === "bmw-3-series")!;
  const variant = variants.find((v) => v.id === entry.variantId)!;
  const options = allOptions.filter((o) => o.variantId === entry.variantId);
  const byKey = optionsByKey(options);
  const base = variant.priceEgp as number;

  const start = defaultSelection(options);
  const withSport = applyChoice(start, "package:m-sport-package", data.rules);
  check(
    "M Sport adds the 19-inch M wheel on its own",
    withSport.conflict === null &&
      withSport.selection.includes("wheels:19-inch-m-light-alloy") &&
      withSport.added.includes("wheels:19-inch-m-light-alloy"),
    `price ${money(buildPriceEgp(base, withSport.selection, byKey))}`,
  );
  check(
    "and the total carries both",
    buildPriceEgp(base, withSport.selection, byKey) === base + 120000 + 70000,
    `${money(buildPriceEgp(base, withSport.selection, byKey))} = base + 120,000 + 70,000`,
  );

  check(
    "the required wheel replaces the one already in the build",
    withSport.selection.filter((key) => key.startsWith("wheels:")).length === 1,
    withSport.selection.filter((key) => key.startsWith("wheels:")).join(", "),
  );

  const to18 = applyChoice(withSport.selection, "wheels:18-inch-light-alloy", data.rules);
  check(
    "the M wheel cannot be swapped out under M Sport",
    to18.conflict?.rule.id === "bmw-m-sport-wheels" && to18.selection === withSport.selection,
    `because ${to18.conflict?.becauseKey}`,
  );

  const comfort = applyChoice(withSport.selection, "package:comfort-package", data.rules);
  check(
    "M Sport and Comfort are refused together",
    comfort.conflict?.rule.id === "bmw-packages",
    `because ${comfort.conflict?.becauseKey}`,
  );
  check(
    "the refused package is not in the total",
    buildPriceEgp(base, comfort.selection, byKey) === base + 190000,
    `${money(buildPriceEgp(base, comfort.selection, byKey))}`,
  );

  // A link that no longer fits: two conflicting packages and an option this trim does not offer.
  const edited = selectionFromQuery(
    {
      packages: "m-sport-package,comfort-package",
      paint: "tempest-grey",
      interior: "cognac-leather",
    },
    options,
    data.rules,
  );
  check(
    "an edited link falls back to a build the rules allow",
    findConflict(edited.selection, data.rules) === null && edited.rejected.length > 0,
    `kept ${edited.selection.join(" + ")}; dropped ${edited.rejected.join(", ")}`,
  );
}

// --- MINI: Sport requires the 18s, Sport and Comfort exclude -------------------
{
  const entry = data.models.find((m) => m.modelId === "mini-cooper-3-door")!;
  const variant = variants.find((v) => v.id === entry.variantId)!;
  const options = allOptions.filter((o) => o.variantId === entry.variantId);
  const byKey = optionsByKey(options);
  const base = variant.priceEgp as number;

  const withSport = applyChoice(defaultSelection(options), "package:sport-package", data.rules);
  check(
    "MINI Sport adds the 18-inch wheels",
    withSport.selection.includes("wheels:18-inch-alloy"),
    `price ${money(buildPriceEgp(base, withSport.selection, byKey))}`,
  );
  const comfort = applyChoice(withSport.selection, "package:comfort-package", data.rules);
  check("MINI refuses Sport with Comfort", comfort.conflict?.rule.id === "mini-packages", "");

  const replayed = normaliseSelection(
    [
      "colour:racing-green",
      "package:sport-package",
      "package:comfort-package",
      "interior:leather-lounge",
    ],
    data.rules,
  );
  check(
    "replaying a mixed list keeps the allowed choices",
    replayed.selection.includes("package:sport-package") &&
      !replayed.selection.includes("package:comfort-package") &&
      replayed.rejected.includes("package:comfort-package"),
    replayed.selection.join(" + "),
  );
}

// A partial link preserves the requested paint, while repairing unavailable choices.
{
  const options = allOptions.filter((option) => option.variantId === "rr-phantom-phantom");
  const result = selectionFromQuery(
    { colour: "english-white", packages: "retired" },
    options,
    data.rules,
  );
  check(
    "a legacy partial link keeps valid choices and picks compatible included defaults",
    result.selection.includes("colour:english-white") &&
      result.selection.includes("interior:black-leather") &&
      result.rejected.includes("package:retired"),
    result.selection.join(" + "),
  );
}

{
  const id = "bmw-3-series-m340i-xdrive";
  const options = buildChoices(
    allOptions.filter((option) => option.variantId === id),
    allAccessories.filter((item) => item.modelIds.includes("bmw-3-series")),
  );
  const byKey = optionsByKey(options);
  const base = variants.find((variant) => variant.id === id)!.priceEgp;
  const saved = selectionFromSaved(
    {
      variantId: id,
      optionIds: [
        `${id}--black-sapphire`,
        `${id}--cognac-leather`,
        `${id}--pkg-m-sport`,
        "retired",
      ],
      accessoryIds: ["acc-floor-mats", "acc-floor-mats", "acc-charging-cable"],
      qty: 1,
    },
    options,
    data.rules,
  );
  const url = new URLSearchParams();
  writeBuildQuery(url, id, saved.selection, byKey);
  const resumed = selectionFromQuery(url, options, data.rules);
  check(
    "saved non-default trim restores its options, package dependency and accessory exactly once",
    requestedVariant(url) === id &&
      resumed.rejected.length === 0 &&
      saved.rejected.includes("retired") &&
      saved.rejected.includes("acc-charging-cable") &&
      resumed.selection.includes("wheels:19-inch-m-light-alloy") &&
      buildPriceEgp(base, resumed.selection, byKey) ===
        base + 45_000 + 55_000 + 120_000 + 70_000 + 18_000,
    url.toString(),
  );
  const reset = defaultSelection(options, [], data.rules);
  writeBuildQuery(url, id, reset, byKey);
  check(
    "reset retains the active variant and drops paid choices, packages and accessories",
    requestedVariant(url) === id &&
      !url.has("packages") &&
      !url.has("accessories") &&
      buildPriceEgp(base, selectionFromQuery(url, options, data.rules).selection, byKey) === base,
    url.toString(),
  );
}

console.log(`\n${failures === 0 ? "ALL PASS" : `${failures} FAILURES`}`);
process.exit(failures === 0 ? 0 : 1);

/**
 * Validates every record in data/seed against the contract (zod), checks references, language
 * coverage and counts, and checks that nothing outside src/lib/data/client.ts reads the seed.
 * Run: npm run validate. Exits non-zero on any failure.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve, sep } from "node:path";

import { z } from "zod";

import { applyChoice, findConflict, optionKey, SINGLE_TYPES, typeOfKey } from "../src/lib/configurator/engine";
import { getSpecificationPublication } from "../src/lib/specification-sources";

const SEED = join(process.cwd(), "data", "seed");
const read = (f: string): unknown => JSON.parse(readFileSync(join(SEED, f), "utf8"));
const errors: string[] = [];
const fail = (msg: string) => errors.push(msg);

const HAS_ARABIC = /[\u0600-\u06FF]/;
const localText = z.object({ en: z.string().min(1), ar: z.string().min(1) });
const int = z.number().int();
const positive = z.number().positive().nullable();
const nonNegative = z.number().nonnegative().nullable();
const brandId = z.enum(["bmw", "mini", "rolls-royce"]);
const url = z.string().url().startsWith("https://");
const image = z.string().regex(/^\/images\//);
const photoCredit = {
  source: z.string().min(1),
  page: url,
  licence: z.string().min(1),
  licenceUrl: url,
};

const brandSchema = z
  .object({
    id: brandId,
    name: z.string().min(1),
    slug: z.string().min(1),
    theme: brandId,
    tagline: localText,
    logoText: z.string().min(1),
  })
  .strict();

const modelSchema = z
  .object({
    id: z.string().min(1),
    brandId,
    slug: z.string().min(1),
    name: z.string().min(1),
    series: z.string().min(1),
    body: z.enum([
      "suv",
      "saloon",
      "touring",
      "coupe",
      "gran-coupe",
      "convertible",
      "hatch",
      "roadster",
    ]),
    isPerformance: z.boolean(),
    tagline: localText,
    hero: image,
    card: image.optional(),
    gallery: z.array(image),
    photo: z.object({
      ...photoCredit,
      caption: z.string().min(1),
      original: url,
      aspect: z.number().positive().optional(),
    }).strict().optional(),
    sourceUrl: url,
    sourceMarket: z.string().min(1),
    egyptAvailability: z.enum(["unknown", "available", "not-offered"]),
    variantIds: z.array(z.string()).min(1),
  })
  .strict();

const generationSchema = z
  .object({
    id: z.string().min(1),
    brand: brandId,
    model: z.string().min(1),
    chassisCodes: z.array(z.string().min(1)),
    yearStart: int.positive(),
    yearEnd: int.positive().nullable(),
    yearPrecision: z.string().min(1),
    reviewStatus: z.string().min(1),
    sources: z.array(url).min(1),
  })
  .strict();

const variantSchema = z
  .object({
    id: z.string().min(1),
    modelId: z.string().min(1),
    name: z.string().min(1),
    drivetrain: z
      .enum(["petrol", "diesel", "plug-in-hybrid", "mild-hybrid", "electric"])
      .nullable(),
    year: int.positive().nullable(),
    priceEgp: int.positive(),
    priceBasis: z.literal("demo"),
    powerHp: positive,
    powerUnit: z.enum(["PS", "hp", "bhp"]).optional(),
    powerKw: positive,
    torqueNm: positive,
    zeroTo100: positive,
    topSpeedKmh: positive,
    rangeKm: positive,
    consumption: positive,
    consumptionText: z.string().regex(/^\d+(?:\.\d+)?–\d+(?:\.\d+)?$/).nullish(),
    consumptionUnit: z.enum(["l", "kwh"]).optional(),
    consumptionCycle: z.literal("WLTP").optional(),
    co2: nonNegative,
    transmission: z.string().nullable(),
    drive: z.enum(["rwd", "fwd", "awd"]).nullable(),
    seats: int.positive().nullable(),
    lengthMm: positive,
    widthMm: positive,
    heightMm: positive,
    trunkL: nonNegative,
    bootOpenL: nonNegative.optional(),
    weightKg: positive,
    specMarket: z.string().min(1),
    specSources: z.array(url).min(1),
    specContext: localText.optional(),
    notes: z.array(z.string()),
  })
  .strict();

const optionSchema = z
  .object({
    id: z.string().min(1),
    variantId: z.string().min(1),
    type: z.enum(["colour", "wheels", "interior", "package"]),
    name: localText,
    priceEgp: int.nonnegative(),
    image: image.optional(),
    swatch: z.string().optional(),
    source: z.literal("demo"),
  })
  .strict();

const accessorySchema = z
  .object({
    id: z.string().min(1),
    name: localText,
    priceEgp: int.positive(),
    image: image.optional(),
    modelIds: z.array(z.string()).min(1),
  })
  .strict();

const configModelSchema = z.object({
  modelId: z.string().min(1),
  variantId: z.string().min(1),
  stage: z.object({
    kind: z.enum(["photo", "render"]),
    aspect: z.number().positive(),
    photo: image.optional(),
    credit: z.object(photoCredit).strict(),
  }).strict(),
  renders: z.record(z.string(), image),
  defaultPaint: z.string().optional(),
  defaultSelection: z.array(z.string()).optional(),
  note: localText.optional(),
}).strict();

const ruleSchema = z.object({
  id: z.string().min(1),
  type: z.enum(["excludes", "requires"]),
  a: z.string().min(1),
  b: z.string().min(1),
  reason: localText,
  added: localText.optional(),
}).strict();

const dealerSchema = z
  .object({
    id: z.string().min(1),
    name: localText,
    city: localText,
    address: localText,
    phone: z.string().min(1),
    lat: z.number(),
    lng: z.number(),
  })
  .strict();

function parseAll<T>(file: string, schema: z.ZodType<T>): T[] {
  const raw = read(file);
  if (!Array.isArray(raw)) {
    fail(`${file}: not an array`);
    return [];
  }
  const out: T[] = [];
  raw.forEach((rec, i) => {
    const r = schema.safeParse(rec);
    if (r.success) out.push(r.data);
    else
      fail(
        `${file}[${i}] ${JSON.stringify((rec as { id?: string }).id)}: ${r.error.issues.map((x) => `${x.path.join(".")} ${x.message}`).join("; ")}`,
      );
  });
  return out;
}

const brands = parseAll("brands.json", brandSchema);
const models = parseAll("models.json", modelSchema);
const generations = parseAll("generations.json", generationSchema);
const variants = parseAll("variants.json", variantSchema);
const options = parseAll("options.json", optionSchema);
const accessories = parseAll("accessories.json", accessorySchema);
const dealers = parseAll("dealers.json", dealerSchema);
const configuration = z.object({
  models: z.array(configModelSchema),
  rules: z.array(ruleSchema),
}).strict().safeParse(read("configurator.json"));
if (!configuration.success) fail(`configurator.json: ${configuration.error.message}`);

function checkUnique(where: string, keys: string[]) {
  const seen = new Set<string>();
  keys.forEach((key) => {
    if (seen.has(key)) fail(`${where}: duplicate ${key}`);
    seen.add(key);
  });
}

for (const [name, list] of [
  ["brands", brands],
  ["models", models],
  ["generations", generations],
  ["variants", variants],
  ["options", options],
  ["accessories", accessories],
  ["dealers", dealers],
] as const) {
  checkUnique(name, list.map((x) => x.id));
}
checkUnique("brand slugs", brands.map((brand) => brand.slug));
checkUnique("model paths", models.map((model) => `${model.brandId}/${model.slug}`));

const publicRoot = resolve("public");
function checkImage(where: string, src: string | undefined) {
  if (!src) return;
  const asset = resolve(publicRoot, src.slice(1));
  if (!asset.startsWith(publicRoot + sep) || !existsSync(asset) || !statSync(asset).isFile()) {
    fail(`${where}: missing local image ${src}`);
  }
}

// References
const brandIds = new Set(brands.map((b) => b.id as string));
const modelIds = new Set(models.map((m) => m.id));
const variantIds = new Set(variants.map((v) => v.id));
generations.forEach((generation) => {
  const label = `generation ${generation.id}`;
  if (!brandIds.has(generation.brand)) fail(`${label}: unknown brand ${generation.brand}`);
  if (generation.yearEnd !== null && generation.yearEnd < generation.yearStart) {
    fail(`${label}: end year precedes start year`);
  }
  checkUnique(`${label} chassis codes`, generation.chassisCodes);
  checkUnique(`${label} sources`, generation.sources);
});
models.forEach((m) => {
  if (!brandIds.has(m.brandId)) fail(`model ${m.id}: unknown brand ${m.brandId}`);
  checkUnique(`model ${m.id} variants`, m.variantIds);
  [m.hero, m.card, ...m.gallery].forEach((src) => checkImage(`model ${m.id}`, src));
  m.variantIds.forEach((id) => {
    const v = variants.find((x) => x.id === id);
    if (!v) fail(`model ${m.id}: unknown variant ${id}`);
    else if (v.modelId !== m.id) fail(`model ${m.id}: variant ${id} belongs to ${v.modelId}`);
  });
});
variants.forEach((v) => {
  if (!modelIds.has(v.modelId)) fail(`variant ${v.id}: unknown model ${v.modelId}`);
  const m = models.find((x) => x.id === v.modelId);
  if (m && !m.variantIds.includes(v.id)) fail(`variant ${v.id}: not listed in model ${v.modelId}`);
  checkUnique(`variant ${v.id} source links`, v.specSources);
  v.specSources.forEach((source) => {
    if (!getSpecificationPublication(source)) fail(`variant ${v.id}: add publication details for ${source}`);
  });
  if (v.powerHp !== null && !v.powerUnit) fail(`variant ${v.id}: horsepower value is missing its unit`);
  if (v.powerHp !== null && v.powerKw !== null && v.powerUnit) {
    const kw = v.powerHp * (v.powerUnit === "PS" ? 0.73549875 : 0.74569987);
    if (Math.abs(kw - v.powerKw) > 1)
      fail(`variant ${v.id}: ${v.powerHp} ${v.powerUnit} and ${v.powerKw} kW do not agree`);
  }
  const hasConsumption = v.consumption !== null || v.consumptionText != null;
  if (hasConsumption) {
    if (!v.consumptionUnit || !v.consumptionCycle) fail(`variant ${v.id}: consumption needs a unit and test cycle`);
    const expectedUnit = v.drivetrain === "electric" ? "kwh" : "l";
    if (v.consumptionUnit && v.consumptionUnit !== expectedUnit) {
      fail(`variant ${v.id}: ${v.consumptionUnit} is inconsistent with ${v.drivetrain} consumption`);
    }
    if (v.consumptionText) {
      const [low, high] = v.consumptionText.split("–").map(Number);
      if (low <= 0 || low > high || v.consumption !== null) {
        fail(`variant ${v.id}: consumption range must be positive, ascending and the only consumption value`);
      }
    }
  }
});
options.forEach((o) => {
  if (!variantIds.has(o.variantId)) fail(`option ${o.id}: unknown variant ${o.variantId}`);
  checkImage(`option ${o.id}`, o.image);
});
accessories.forEach((a) => {
  checkUnique(`accessory ${a.id} models`, a.modelIds);
  checkImage(`accessory ${a.id}`, a.image);
  a.modelIds.forEach((id) => {
    if (!modelIds.has(id)) fail(`accessory ${a.id}: unknown model ${id}`);
  });
});

// Arabic coverage: every LocalText must contain Arabic script
const checkAr = (where: string, t: { ar: string }) =>
  !HAS_ARABIC.test(t.ar) && fail(`${where}: Arabic text has no Arabic letters`);
brands.forEach((b) => checkAr(`brand ${b.id} tagline`, b.tagline));
models.forEach((m) => checkAr(`model ${m.id} tagline`, m.tagline));
options.forEach((o) => checkAr(`option ${o.id}`, o.name));
accessories.forEach((a) => checkAr(`accessory ${a.id}`, a.name));
variants.forEach((v) => {
  if (v.specContext) checkAr(`variant ${v.id} source context`, v.specContext);
});
dealers.forEach((d) => {
  checkAr(`dealer ${d.id} name`, d.name);
  checkAr(`dealer ${d.id} city`, d.city);
  checkAr(`dealer ${d.id} address`, d.address);
});

// Counts: 15 models, 5 per brand (the full lineup is ~73 families but that count is unconfirmed)
const EXPECTED = { bmw: 5, mini: 5, "rolls-royce": 5 } as const;
for (const [b, n] of Object.entries(EXPECTED)) {
  const got = models.filter((m) => m.brandId === b).length;
  if (got !== n) fail(`count: ${b} has ${got} models, expected ${n}`);
}
if (models.length !== 15) fail(`count: ${models.length} models, expected 15`);
const optionsByVariant = new Map(variants.map((variant) => [
  variant.id,
  options.filter((option) => option.variantId === variant.id).map(optionKey),
]));
if (configuration.success) {
  const { models: stages, rules } = configuration.data;
  checkUnique("configurator models", stages.map((stage) => stage.modelId));
  checkUnique("configurator rules", rules.map((rule) => rule.id));
  stages.forEach((entry) => {
    const model = models.find((candidate) => candidate.id === entry.modelId);
    const keys = optionsByVariant.get(entry.variantId) ?? [];
    if (!model?.variantIds.includes(entry.variantId)) {
      fail(`configurator ${entry.modelId}: invalid stage variant ${entry.variantId}`);
    }
    if (entry.stage.kind === "photo" && !entry.stage.photo) {
      fail(`configurator ${entry.modelId}: photo stage has no image`);
    }
    if (entry.stage.kind === "render" && !Object.keys(entry.renders).length) {
      fail(`configurator ${entry.modelId}: render stage has no renders`);
    }
    checkImage(`configurator ${entry.modelId}`, entry.stage.photo);
    for (const [key, src] of Object.entries(entry.renders)) {
      if (!keys.includes(key) || typeOfKey(key) !== "colour") {
        fail(`configurator ${entry.modelId}: unknown paint render ${key}`);
      }
      checkImage(`configurator ${entry.modelId}`, src);
    }
    if (entry.defaultPaint && (!keys.includes(entry.defaultPaint) || typeOfKey(entry.defaultPaint) !== "colour")) {
      fail(`configurator ${entry.modelId}: invalid preferred paint ${entry.defaultPaint}`);
    }
    if (entry.defaultSelection) {
      checkUnique(`configurator ${entry.modelId} defaults`, entry.defaultSelection);
      entry.defaultSelection.forEach((key) => {
        if (!keys.includes(key)) fail(`configurator ${entry.modelId}: invalid default ${key}`);
      });
      SINGLE_TYPES.forEach((type) => {
        if (entry.defaultSelection?.filter((key) => typeOfKey(key) === type).length !== 1) {
          fail(`configurator ${entry.modelId}: expected one ${type} stage default`);
        }
      });
      if (findConflict(entry.defaultSelection, rules)) {
        fail(`configurator ${entry.modelId}: incompatible stage defaults`);
      }
    }
    if (entry.note) checkAr(`configurator ${entry.modelId} note`, entry.note);
  });
  rules.forEach((rule) => {
    if (rule.a === rule.b || ![...optionsByVariant.values()].some((keys) => keys.includes(rule.a) && keys.includes(rule.b))) {
      fail(`configurator rule ${rule.id}: no variant offers both distinct options`);
    }
    checkAr(`configurator rule ${rule.id} explanation`, rule.reason);
    if (rule.added) checkAr(`configurator rule ${rule.id} added explanation`, rule.added);
  });
  for (const [variantId, keys] of optionsByVariant) {
    checkUnique(`variant ${variantId} option keys`, keys);
    SINGLE_TYPES.forEach((type) => {
      if (!keys.some((key) => typeOfKey(key) === type)) fail(`variant ${variantId}: no ${type} options`);
    });
    for (const rule of rules.filter((entry) => entry.type === "requires" && keys.includes(entry.a))) {
      const choice = applyChoice([], rule.a, rules, new Set(keys));
      if (choice.conflict || !choice.selection.includes(rule.b)) {
        fail(`variant ${variantId}: invalid dependency ${rule.id}`);
      }
    }
  }
}

function messageKeys(value: unknown, locale: string, prefix = ""): string[] {
  if (typeof value === "string") {
    if (!value.trim()) fail(`messages/${locale}.json: empty value ${prefix}`);
    return [prefix];
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    fail(`messages/${locale}.json: invalid value ${prefix}`);
    return [];
  }
  return Object.entries(value).flatMap(([key, child]) =>
    messageKeys(child, locale, prefix ? `${prefix}.${key}` : key),
  );
}

const messageLocales = ["en", "ar"] as const;
const [englishKeys, arabicKeys] = messageLocales.map((locale) => new Set(messageKeys(
  JSON.parse(readFileSync(join("messages", `${locale}.json`), "utf8")), locale,
)));
englishKeys.forEach((key) => {
  if (!arabicKeys.has(key)) fail(`messages/ar.json: missing ${key}`);
});
arabicKeys.forEach((key) => {
  if (!englishKeys.has(key)) fail(`messages/en.json: missing ${key}`);
});

// UI never reads the seed JSON directly: only src/lib/data/client.ts may import it
function walk(dir: string, acc: string[] = []): string[] {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, acc);
    else if (/\.(ts|tsx)$/.test(f)) acc.push(p);
  }
  return acc;
}
walk(join(process.cwd(), "src")).forEach((file) => {
  if (file.endsWith(join("lib", "data", "client.ts"))) return;
  if (/(?:\bfrom\s+|\bimport\s*(?:\(\s*)?|\brequire\(\s*)["'][^"']*data\/seed\//.test(readFileSync(file, "utf8")))
    fail(`${file}: reads data/seed directly (only lib/data/client.ts may)`);
});

const nullSpecs = variants.filter((v) => v.powerHp === null && v.powerKw === null).map((v) => v.id);
console.log(
  `records: ${brands.length} brands, ${models.length} models, ${generations.length} generations, ${variants.length} variants, ${options.length} options, ${accessories.length} accessories, ${dealers.length} dealers`,
);
console.log(
  `variants with no power figure (specs pending): ${nullSpecs.length ? nullSpecs.join(", ") : "none"}`,
);
if (errors.length) {
  console.error(`\nVALIDATION FAILED (${errors.length}):`);
  errors.forEach((e) => console.error(` - ${e}`));
  process.exit(1);
}
console.log("validation passed");

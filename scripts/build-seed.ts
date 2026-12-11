/**
 * Rebuilds the fictional option catalogue from the checked-in models and variants.
 * Vehicle metadata, official sources, photographs and accessory records are curated seed data.
 * Run: npm run seed. Then npm run validate.
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";

import type { BrandId, LocalText, Option } from "../src/types/contract";
import models from "../data/seed/models.json";
import variants from "../data/seed/variants.json";

const OUT = join(process.cwd(), "data", "seed");

interface Tpl {
  key: string;
  type: Option["type"];
  name: LocalText;
  price: number;
  swatch?: string;
}

const t = (
  key: string,
  type: Option["type"],
  en: string,
  ar: string,
  price: number,
  swatch?: string,
): Tpl => ({
  key,
  type,
  name: { en, ar },
  price,
  swatch,
});

// Demo content: names and prices are fictional and not the manufacturer's real configurator data.
const TEMPLATES: Record<BrandId, Tpl[]> = {
  bmw: [
    t("alpine-white", "colour", "Alpine White", "أبيض ألبين", 0, "#f4f4f2"),
    t("black-sapphire", "colour", "Black Sapphire", "أسود سافاير", 45000, "#0e1014"),
    t("mineral-grey", "colour", "Mineral Grey", "رمادي معدني", 45000, "#6b6f75"),
    t("portimao-blue", "colour", "Portimao Blue", "أزرق بورتيماو", 60000, "#1f4e9e"),
    t("wheels-18", "wheels", "18-inch light alloy", "جنوط ألمنيوم 18 بوصة", 0),
    t("wheels-19-m", "wheels", "19-inch M light alloy", "جنوط M ألمنيوم 19 بوصة", 70000),
    t("interior-black", "interior", "Black leather", "جلد أسود", 0),
    t("interior-cognac", "interior", "Cognac leather", "جلد كونياك", 55000),
    t("pkg-m-sport", "package", "M Sport package", "باقة M Sport", 120000),
    t("pkg-comfort", "package", "Comfort package", "باقة الراحة", 80000),
  ],
  mini: [
    t("chili-red", "colour", "Chili Red", "أحمر تشيلي", 0, "#b3202a"),
    t("pepper-white", "colour", "Pepper White", "أبيض بيبر", 0, "#f2f2ee"),
    t("racing-green", "colour", "British Racing Green", "أخضر السباق البريطاني", 30000, "#0f3d2e"),
    t("moonwalk-grey", "colour", "Moonwalk Grey", "رمادي مون ووك", 30000, "#8a8f96"),
    t("wheels-17", "wheels", "17-inch alloy", "جنوط 17 بوصة", 0),
    t("wheels-18", "wheels", "18-inch alloy", "جنوط 18 بوصة", 40000),
    t("interior-cloth", "interior", "Cloth trim", "تنجيد قماش", 0),
    t("interior-lounge", "interior", "Leather lounge", "جلد لاونج", 35000),
    t("pkg-sport", "package", "Sport package", "باقة سبورت", 60000),
    t("pkg-comfort", "package", "Comfort package", "باقة الراحة", 45000),
  ],
  "rolls-royce": [
    t("diamond-black", "colour", "Diamond Black", "أسود الماس", 0, "#0b0b0d"),
    t("english-white", "colour", "English White", "أبيض إنجليش", 0, "#f3f1ea"),
    t("salamanca-blue", "colour", "Salamanca Blue", "أزرق سالامانكا", 400000, "#1b2f55"),
    t("tempest-grey", "colour", "Tempest Grey", "رمادي تيمبست", 400000, "#5b6168"),
    t("wheels-21", "wheels", "21-inch wheels", "جنوط 21 بوصة", 0),
    t("wheels-22", "wheels", "22-inch wheels", "جنوط 22 بوصة", 500000),
    t("interior-seashell", "interior", "Seashell leather", "جلد سيشيل", 0),
    t("interior-black", "interior", "Black leather", "جلد أسود", 0),
    t("pkg-starlight", "package", "Starlight headliner", "سقف النجوم", 900000),
    t("pkg-audio", "package", "Bespoke audio", "نظام صوت مخصص", 700000),
  ],
};

const brandOfModel = new Map(models.map((m) => [m.id, m.brandId]));
const optionOut: Option[] = variants.flatMap((v) => {
  const brand = brandOfModel.get(v.modelId);
  if (brand !== "bmw" && brand !== "mini" && brand !== "rolls-royce") {
    throw new Error(`Cannot seed options for ${v.id}: invalid model or marque ${v.modelId}`);
  }
  return TEMPLATES[brand].map((tpl) => ({
    id: `${v.id}--${tpl.key}`,
    variantId: v.id,
    type: tpl.type,
    name: tpl.name,
    priceEgp: tpl.price,
    ...(tpl.swatch ? { swatch: tpl.swatch } : {}),
    source: "demo" as const,
  }));
});

writeFileSync(join(OUT, "options.json"), JSON.stringify(optionOut, null, 2) + "\n");
console.log(`Seeded ${optionOut.length} fictional options for ${variants.length} catalogue variants.`);

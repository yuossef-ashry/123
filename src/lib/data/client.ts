// The ONLY place that fetches data (docs/FOUNDATION.md section 2).
// Today it reads the validated seed JSON; tomorrow it can point at a database or
// outside API and nothing else in the app changes.

import type { ConfiguratorData } from "@/lib/configurator/engine";
import type { Accessory, Brand, Dealer, Model, ModelGeneration, Option, Variant } from "@/types/contract";

import brandsJson from "../../../data/seed/brands.json";
import modelsJson from "../../../data/seed/models.json";
import generationsJson from "../../../data/seed/generations.json";
import variantsJson from "../../../data/seed/variants.json";
import optionsJson from "../../../data/seed/options.json";
import accessoriesJson from "../../../data/seed/accessories.json";
import dealersJson from "../../../data/seed/dealers.json";
import configuratorJson from "../../../data/seed/configurator.json";

const brands = brandsJson as Brand[];
const models = modelsJson as Model[];
const generations = generationsJson as ModelGeneration[];
const variants = variantsJson as Variant[];
const options = optionsJson as Option[];
const accessories = accessoriesJson as Accessory[];
const dealers = dealersJson as Dealer[];
const configurator = configuratorJson as ConfiguratorData;

export async function getBrands(): Promise<Brand[]> {
  return brands;
}

export async function getModels(): Promise<Model[]> {
  return models;
}

export async function getGenerations(): Promise<ModelGeneration[]> {
  return generations;
}

export async function getModelBySlug(brandSlug: string, modelSlug: string): Promise<Model | null> {
  const brand = brands.find((b) => b.slug === brandSlug);
  if (!brand) return null;
  return models.find((m) => m.brandId === brand.id && m.slug === modelSlug) ?? null;
}

export async function getVariants(): Promise<Variant[]> {
  return variants;
}

export async function getVariantById(id: string): Promise<Variant | null> {
  return variants.find((v) => v.id === id) ?? null;
}

export async function getOptions(): Promise<Option[]> {
  return options;
}

export async function getAccessories(): Promise<Accessory[]> {
  return accessories;
}

export async function getDealers(): Promise<Dealer[]> {
  return dealers;
}

/** Which models can be configured, their stage image and prepared renders, and the rules. */
export async function getConfigurator(): Promise<ConfiguratorData> {
  return configurator;
}

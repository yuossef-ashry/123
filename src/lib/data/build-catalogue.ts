import {
  getAccessories,
  getBrands,
  getConfigurator,
  getModels,
  getOptions,
  getVariants,
} from "@/lib/data/client";
import type { BuildCatalogue } from "@/components/builds/builds";

/** Everything a saved build needs to be shown: model photo, variant, option prices, configurator link. */
export async function getBuildCatalogue(locale: string): Promise<BuildCatalogue> {
  const [models, variants, options, brands, configurator, accessories] = await Promise.all([
    getModels(),
    getVariants(),
    getOptions(),
    getBrands(),
    getConfigurator(),
    getAccessories(),
  ]);
  const brandSlug = new Map(brands.map((b) => [b.id, b.slug ?? b.id]));
  const configByModel = new Map(configurator.models.map((entry) => [entry.modelId, entry]));
  return {
    models: models.map((m) => {
      const config = configByModel.get(m.id);
      return {
        id: m.id,
        name: m.name,
        hero: m.hero,
        href: `/${locale}/configure/${brandSlug.get(m.brandId) ?? m.brandId}/${m.slug}`,
        preferred: config?.defaultSelection ?? (config?.defaultPaint ? [config.defaultPaint] : []),
      };
    }),
    variants: variants.map((v) => ({
      id: v.id,
      modelId: v.modelId,
      name: v.name,
      priceEgp: v.priceEgp ?? 0,
    })),
    options,
    accessories,
    rules: configurator.rules,
  };
}

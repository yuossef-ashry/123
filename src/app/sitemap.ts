import type { MetadataRoute } from "next";

import { getBrands, getModels } from "@/lib/data/client";
import { routing } from "@/i18n/routing";
import { alternates } from "@/lib/seo";

const PAGES = ["", "/cars", "/brands", "/dealers", "/finance", "/compare", "/legal", "/test-drive"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [models, brands] = await Promise.all([getModels(), getBrands()]);
  const slugs = new Map(brands.map((brand) => [brand.id, brand.slug]));
  const modelPaths = models.flatMap((model) => [
    `/cars/${slugs.get(model.brandId) ?? model.brandId}/${model.slug}`,
    `/configure/${slugs.get(model.brandId) ?? model.brandId}/${model.slug}`,
  ]);
  const paths = [...PAGES, ...brands.map((brand) => `/brands/${brand.slug}`), ...modelPaths];

  return routing.locales.flatMap((locale) =>
    paths.map((path) => {
      const { canonical, languages } = alternates(locale, path);
      return {
        url: canonical,
        changeFrequency: "monthly" as const,
        priority: path === "" ? 1 : 0.7,
        alternates: { languages },
      };
    }),
  );
}

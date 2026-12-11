import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";

import { Shell } from "@/components/site/chrome";
import { getBuildCatalogue } from "@/lib/data/build-catalogue";
import { getModels } from "@/lib/data/client";

import CollectionView from "./collection-view";
import { alternates } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations("meta");
  return {
    title: t("collection.title"),
    description: t("collection.description"),
    alternates: alternates(locale, "/wishlist"),
    robots: { index: false, follow: true },
  };
}

export default async function CollectionPage() {
  const locale = await getLocale();
  const [catalogue, models] = await Promise.all([getBuildCatalogue(locale), getModels()]);
  return (
    <Shell locale={locale} active="collection" switchPath="/wishlist">
      <CollectionView
        locale={locale}
        catalogue={catalogue}
        models={models.map((model) => ({
          id: model.id,
          name: model.name,
          hero: model.card ?? model.hero,
          href: `/${locale}/cars/${model.brandId}/${model.slug}`,
        }))}
      />
    </Shell>
  );
}

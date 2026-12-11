import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";

import type { ComparedModel } from "@/components/compare/model-table";
import ModelSelection from "@/components/compare/model-selection";
import { Shell } from "@/components/site/chrome";
import { uniqueModelIds } from "@/lib/comparison";
import { getBuildCatalogue } from "@/lib/data/build-catalogue";
import { getModels, getVariants } from "@/lib/data/client";
import { alternates } from "@/lib/seo";

import CompareView from "./compare-view";

type PageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations("meta");
  return {
    title: t("compare.title"),
    description: t("compare.description"),
    alternates: alternates(locale, "/compare"),
  };
}

export default async function ComparePage({ searchParams }: PageProps) {
  const locale = await getLocale();
  const raw = await searchParams;

  if (raw.models !== undefined) {
    const [models, variants, t] = await Promise.all([
      getModels(),
      getVariants(),
      getTranslations("compareRail"),
    ]);
    const requested = (Array.isArray(raw.models) ? raw.models : [raw.models]).join(",").split(",");
    const selectedIds = uniqueModelIds(requested, new Set(models.map((model) => model.id)));

    const bases = new Map<string, (typeof variants)[number]>();
    for (const variant of variants) {
      const base = bases.get(variant.modelId);
      if (!base || variant.priceEgp < base.priceEgp) bases.set(variant.modelId, variant);
    }
    const catalogue = models.map<ComparedModel>((model) => {
      const base = bases.get(model.id);
      return {
        id: model.id,
        name: model.name,
        hero: model.card ?? model.hero,
        priceEgp: base?.priceEgp ?? null,
        drivetrain: base?.drivetrain ?? null,
        powerKw: base?.powerKw ?? null,
        zeroTo100: base?.zeroTo100 ?? null,
        seats: base?.seats ?? null,
        trunkL: base?.trunkL ?? null,
      };
    });

    return (
      <Shell locale={locale} active="models" switchPath={`/compare?${new URLSearchParams({ models: selectedIds.join(",") })}`}>
        <div className="pghead">
          <div>
            <span className="lbl">{t("modelKicker")}</span>
            <h1 className="dsp">{t("modelTitle")}</h1>
          </div>
          <div className="side">
            <b>{t("modelSideTitle")}</b>
            {t("modelSideBody")}
          </div>
        </div>
        <ModelSelection catalogue={catalogue} selectedIds={selectedIds} locale={locale} />
      </Shell>
    );
  }

  return (
    <Shell locale={locale} active="collection" switchPath="/compare">
      <CompareView locale={locale} catalogue={await getBuildCatalogue(locale)} />
    </Shell>
  );
}

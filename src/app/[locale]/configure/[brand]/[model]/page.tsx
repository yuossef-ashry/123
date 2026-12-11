import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { Shell } from "@/components/site/chrome";
import { buildChoices } from "@/lib/configurator/build";
import { alternates } from "@/lib/seo";
import {
  getAccessories,
  getConfigurator,
  getModelBySlug,
  getOptions,
  getVariants,
} from "@/lib/data/client";

import Configurator, { type ConfigLabels } from "./configurator";

type PageProps = {
  params: Promise<{ locale: string; brand: string; model: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** Seed names carry editorial notes like "(specs pending)"; that is not a trim name. */
function displayTrimName(name: string): string {
  return name.replace(/\s*\([^)]*\)\s*$/, "").trim();
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, brand, model } = await params;
  const found = await getModelBySlug(brand, model);
  if (!found) return {};
  const t = await getTranslations({ locale, namespace: "configurator" });
  const rail = await getTranslations({ locale, namespace: "configureRail" });
  return {
    title: `${found.name} — ${t("titleSuffix")}`,
    description: `${found.name}. ${rail("sideBody")}`,
    alternates: alternates(locale, `/configure/${brand}/${model}`),
  };
}

export default async function ConfigurePage({ params }: PageProps) {
  const { locale, brand: brandSlug, model: modelSlug } = await params;

  const model = await getModelBySlug(brandSlug, modelSlug);
  if (!model) notFound();

  const [data, allOptions, allVariants, allAccessories] = await Promise.all([
    getConfigurator(),
    getOptions(),
    getVariants(),
    getAccessories(),
  ]);

  const entry = data.models.find((item) => item.modelId === model.id);
  const renders = entry?.renders ?? {};
  const accessories = allAccessories.filter((item) => item.modelIds.includes(model.id));
  const variants = model.variantIds
    .map((id) => allVariants.find((item) => item.id === id && Number.isSafeInteger(item.priceEgp)))
    .filter((item) => item !== undefined);
  const defaultVariant = variants.find((item) => item.id === entry?.variantId) ?? variants[0];
  if (!defaultVariant) notFound();

  const trims = variants.map((variant) => ({
    id: variant.id,
    name: displayTrimName(variant.name),
    priceEgp: variant.priceEgp,
    options: buildChoices(
      allOptions.filter((option) => option.variantId === variant.id),
      accessories,
    ),
  }));

  const t = await getTranslations("configureRail");
  const tc = await getTranslations("configurator");
  const tr = (value: { en: string; ar: string }) => (locale === "ar" ? value.ar : value.en);

  const labels: ConfigLabels = {
    groupTitles: {
      colour: tc("group.colour"),
      wheels: tc("group.wheels"),
      interior: tc("group.interior"),
      package: tc("group.package"),
      accessory: tc("group.accessory"),
    },
    included: tc("included"),
    addedWith: tc("addedWith"),
    removed: t("removed"),
    base: t("base"),
    options: t("options"),
    addToCollection: t("addToCollection"),
    trims: t("trims"),
    photoNote: t("photoNote"),
    renderNote: tc("stageRenderNote"),
    trimTitle: t("trimTitle"),
    note: t("note"),
    reset: t("reset"),
    resetNote: t("resetNote"),
    optionsDemoNote: t("optionsDemoNote"),
    rejectedNote: tc("rejectedNote"),
  };

  return (
    <Shell locale={locale} active="models" switchPath={`/configure/${brandSlug}/${modelSlug}`}>
      <div className="pghead">
        <div>
          <span className="lbl">{t("kicker")}</span>
          <h1 className="dsp">
            {t("titleA")}
            <br />
            {t("titleB")}
          </h1>
        </div>
        <div className="side">
          <b>{t("sideTitle")}</b>
          {t("sideBody")}
        </div>
      </div>

      <Suspense>
        <Configurator
          locale={locale}
          modelName={model.name}
          defaultVariantId={defaultVariant.id}
          preferred={entry?.defaultSelection ?? (entry?.defaultPaint ? [entry.defaultPaint] : [])}
          stage={{
            kind: entry?.stage.kind ?? "photo",
            aspect: entry?.stage.aspect ?? model.photo?.aspect ?? 1.5,
            photo: entry?.stage.photo ?? model.hero,
          }}
          renders={renders}
          rules={data.rules}
          modelNote={entry?.note ? tr(entry.note) : undefined}
          cartHref={`/${locale}/wishlist`}
          trims={trims}
          labels={labels}
        />
      </Suspense>
    </Shell>
  );
}

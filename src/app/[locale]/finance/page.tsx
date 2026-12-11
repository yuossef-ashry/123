import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { Shell } from "@/components/site/chrome";
import { getModels, getVariants } from "@/lib/data/client";
import { alternates } from "@/lib/seo";

import FinanceCalculator from "./finance-calculator";

/** The page opens on the 318i, but any model and any trim can be chosen. */
const DEMO_VARIANT = "bmw-3-series-318i";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations("meta");
  return {
    title: t("finance.title"),
    description: t("finance.description"),
    alternates: alternates(locale, "/finance"),
  };
}

export default async function FinancePage() {
  const locale = await getLocale();
  const t = await getTranslations("financeRail");
  const [models, variants] = await Promise.all([getModels(), getVariants()]);

  const priced = variants
    .filter((v) => typeof v.priceEgp === "number")
    .map((v) => ({ id: v.id, modelId: v.modelId, name: v.name, priceEgp: v.priceEgp as number }));
  const initial = priced.find((v) => v.id === DEMO_VARIANT) ?? priced[0];

  return (
    <Shell locale={locale} active="finance">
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
        <FinanceCalculator
          models={models.map((m) => ({ id: m.id, name: m.name, variantIds: m.variantIds }))}
          variants={priced}
          initialVariantId={initial?.id ?? ""}
        />
      </Suspense>
    </Shell>
  );
}

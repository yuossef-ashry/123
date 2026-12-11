import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";

import { Shell } from "@/components/site/chrome";
import { getBuildCatalogue } from "@/lib/data/build-catalogue";
import { getDealers } from "@/lib/data/client";
import { formatWeekdayDate } from "@/lib/format";
import { nextOpenDays } from "@/lib/requests";
import { alternates } from "@/lib/seo";

import CheckoutView, { type CheckoutCatalogue } from "./checkout-view";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations("checkoutRail");
  return {
    title: `${t("kicker")} · Pharos Motors`,
    description: t("sideBody"),
    alternates: alternates(locale, "/checkout"),
    robots: { index: false, follow: true },
  };
}

export default async function CheckoutPage() {
  const locale = await getLocale();
  const t = await getTranslations("checkoutRail");
  const lang = locale === "ar" ? "ar" : "en";
  const [builds, dealers] = await Promise.all([getBuildCatalogue(locale), getDealers()]);

  const catalogue: CheckoutCatalogue = {
    builds,
    showrooms: dealers.map((d) => ({ id: d.id, label: d.name[lang] ?? d.name.en })),
    days: nextOpenDays(14).map((d) => ({
      value: d.value,
      label: formatWeekdayDate(d.value, locale),
    })),
  };

  return (
    <Shell locale={locale} active="collection" switchPath="/checkout">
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
      <CheckoutView locale={locale} catalogue={catalogue} />
    </Shell>
  );
}

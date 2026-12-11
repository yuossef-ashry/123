import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";

import { Shell } from "@/components/site/chrome";
import { alternates } from "@/lib/seo";


export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations("newsletterRail");
  return {
    title: `${t("kicker")} · Pharos Motors`,
    description: t("closedBody"),
    alternates: alternates(locale, "/newsletter"),
    robots: { index: false, follow: true },
  };
}

export default async function NewsletterPage() {
  const locale = await getLocale();
  const t = await getTranslations("newsletterRail");

  return (
    <Shell locale={locale} active="none" switchPath="/newsletter">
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
      <div className="nlwrap">
        <b>{t("closedTitle")}</b>
        <p>{t("closedBody")}</p>
      </div>
    </Shell>
  );
}

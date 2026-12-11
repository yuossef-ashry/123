import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";

import { Shell } from "@/components/site/chrome";
import { alternates } from "@/lib/seo";

/** One page, three anchors: the footer links straight to each section. */
export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations("meta");
  return {
    title: t("legal.title"),
    description: t("legal.description"),
    alternates: alternates(locale, "/legal"),
  };
}

export default async function LegalPage() {
  const locale = await getLocale();
  const t = await getTranslations("legalRail");
  const sections = [
    { id: "privacy", keys: ["p1", "p2", "p3", "p4"] },
    { id: "terms", keys: ["p1", "p2", "p3"] },
    { id: "cookies", keys: ["p1", "p2", "p3"] },
  ] as const;

  return (
    <Shell locale={locale} active="none" switchPath="/legal">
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

      <div className="legal">
        {sections.map((section) => (
          <section id={section.id} key={section.id} className="lgl">
            <h2>{t(`${section.id}.title`)}</h2>
            {section.keys.map((k) => (
              <p key={k}>{t(`${section.id}.${k}`)}</p>
            ))}
          </section>
        ))}
      </div>

      <div className="mfoot">{t("updated")}</div>
    </Shell>
  );
}

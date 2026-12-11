import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";

import { Shell } from "@/components/site/chrome";
import { buildRows, MARQUE_ORDER } from "@/lib/catalogue";
import { getBrands, getModels, getVariants } from "@/lib/data/client";
import { getMoneyContext } from "@/lib/money";
import { formatMoney } from "@/lib/format";
import { Arrow } from "@/components/site/arrow";
import { alternates } from "@/lib/seo";

/** The marque photograph the frames place above each band. */
const BRAND_PHOTO: Record<string, string> = {
  bmw: "/images/home/card-bmw.jpg",
  mini: "/images/models/cooper-3-door.jpg",
  "rolls-royce": "/images/home/card-rr.jpg",
};

const BLOCK: Record<string, string> = {
  bmw: "var(--blue)",
  mini: "var(--red)",
  "rolls-royce": "var(--green)",
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations("meta");
  return {
    title: t("brands.title"),
    description: t("brands.description"),
    alternates: alternates(locale, "/brands"),
  };
}

export default async function BrandsPage() {
  const locale = await getLocale();
  const t = await getTranslations("brandsRail");
  const [brands, models, variants] = await Promise.all([getBrands(), getModels(), getVariants()]);
  const rows = buildRows(models, variants);
  const { currency, rate } = await getMoneyContext();
  const money = (egp: number) => formatMoney(egp, currency, locale, rate.egpPerUsd);
  return (
    <Shell locale={locale} active="brands">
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

      {MARQUE_ORDER.map((brandId, i) => {
        const brand = brands.find((b) => b.id === brandId);
        if (!brand) return null;
        const group = rows.filter((row) => row.model.brandId === brandId);
        if (!group.length) return null;
        const from = Math.min(...group.map((row) => row.priceEgp));
        return (
          <div key={brandId}>
            <div className="bphoto" data-reveal>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={BRAND_PHOTO[brandId]} alt={brand.name} />
            </div>
            <section className="bband">
              <div className="l" style={{ background: BLOCK[brandId] }}>
                <span className="cnt">
                  {t("marqueCount", { n: String(i + 1).padStart(2, "0"), count: group.length })}
                </span>
                <h2 className="dsp"><bdi dir="ltr">{brand.name}</bdi></h2>
              </div>
              <div className="r">
                <div className="tl">{brand.tagline[locale as "en" | "ar"]}.</div>
                <div className="names">
                  {group.map((row) => (
                    <div key={row.model.id}>
                      <span><bdi dir="ltr">{row.model.name.replace(`${brand.name} `, "")}</bdi></span>
                      <b>
                        <bdi dir="ltr">{money(row.priceEgp)}</bdi>
                      </b>
                    </div>
                  ))}
                </div>
                <div className="ft">
                  <div className="frm">
                    {t("from")}
                    <b>
                      <bdi dir="ltr">{money(from)}</bdi>
                    </b>
                  </div>
                  <Link className="sq" href={`/${locale}/cars?marque=${brandId}`}>
                    <span>{t("seeRange")}</span>
                    <span>
                      <Arrow />
                    </span>
                  </Link>
                </div>
              </div>
            </section>
          </div>
        );
      })}

      <div className="mfoot">{t("note", { models: models.length, variants: variants.length })}</div>
    </Shell>
  );
}

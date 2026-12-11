import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import Link from "next/link";

import { Shell } from "@/components/site/chrome";
import { Arrow } from "@/components/site/arrow";
import { CompareTick } from "@/components/compare/model-compare";
import { buildRows } from "@/lib/catalogue";
import { getBrands, getModels, getVariants } from "@/lib/data/client";
import { getMoneyContext } from "@/lib/money";
import { formatMoney } from "@/lib/format";
import { alternates } from "@/lib/seo";

type PageProps = { params: Promise<{ locale: string; brand: string }> };

const BLOCK: Record<string, string> = {
  bmw: "var(--blue)",
  mini: "var(--red)",
  "rolls-royce": "var(--green)",
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, brand } = await params;
  const found = (await getBrands()).find((b) => b.slug === brand || b.id === brand);
  if (!found) return {};
  return {
    title: `${found.name} · Pharos Motors`,
    description: found.tagline[locale === "ar" ? "ar" : "en"],
    alternates: alternates(locale, `/brands/${found.slug}`),
  };
}

/** One house: its five models, the price each starts at, and the way into each one. */
export default async function BrandPage({ params }: PageProps) {
  const { locale, brand } = await params;
  const t = await getTranslations("catalogue.range");
  const tc = await getTranslations("catalogue");
  const [brands, models, variants] = await Promise.all([getBrands(), getModels(), getVariants()]);
  const found = brands.find((b) => b.slug === brand || b.id === brand);
  if (!found) notFound();

  const rows = buildRows(models, variants).filter((row) => row.model.brandId === found.id);
  const variantCount = rows.reduce((count, row) => count + row.model.variantIds.length, 0);
  const { currency, rate } = await getMoneyContext();
  const money = (egp: number) => formatMoney(egp, currency, locale, rate.egpPerUsd);
  return (
    <Shell locale={locale} active="brands" switchPath={`/brands/${found.slug}`}>
      <div className="pghead">
        <div>
          <span className="lbl">{t("kicker", { models: rows.length, variants: variantCount })}</span>
          <h1 className="dsp"><bdi dir="ltr">{found.name}</bdi></h1>
        </div>
        <div className="side">
          <b>{t("sideTitle")}</b>
          {found.tagline[locale === "ar" ? "ar" : "en"]}
        </div>
      </div>

      <div className="mgrid">
        {rows.map((row, index) => (
          <div className="mcard" key={row.model.id} data-reveal style={{ ["--i" as string]: String(index + 1) }}>
            <Link className="mcardlink" href={`/${locale}/cars/${row.model.brandId}/${row.model.slug}`}>
              <div className="im">
                {row.model.card ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={row.model.card} alt={row.model.name} loading="lazy" />
                ) : null}
              </div>
              <div className="bd" style={{ background: BLOCK[row.model.brandId], color: "#fff", padding: "8px 18px" }}>
                {tc(`bodyDetail.${row.model.body}`)}
              </div>
              <div className="nm"><bdi dir="ltr">{row.model.name}</bdi></div>
              <div className="pr">
                <bdi dir="ltr">{money(row.priceEgp)}</bdi>
              </div>
            </Link>
            <CompareTick modelId={row.model.id} name={row.model.name} />
          </div>
        ))}
      </div>

      <div className="rstrip">
        <b>{t("capRight")}</b>
        <Link className="sq" href={`/${locale}/cars?marque=${found.id}`}>
          <span>{t("all")}</span>
          <span>
            <Arrow />
          </span>
        </Link>
      </div>
    </Shell>
  );
}

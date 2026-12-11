import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";

import { Shell } from "@/components/site/chrome";
import FavoriteButton from "@/components/builds/favorite-button";
import { getBrands, getModels, getVariants } from "@/lib/data/client";
import { getMoneyContext } from "@/lib/money";
import { formatMoney } from "@/lib/format";
import {
  MARQUE_ORDER,
  buildRows,
  matches,
  parseFilters,
  sortRows,
  toSearchParams,
  type CatalogueRow,
} from "@/lib/catalogue";
import { catalogueSearchTerms } from "@/lib/catalogue-search";

import Filters from "./filters";
import { CompareBar, CompareTick } from "@/components/compare/model-compare";
import { Arrow } from "@/components/site/arrow";
import { alternates } from "@/lib/seo";
import styles from "./rows.module.css";

const BLOCK: Record<string, string> = {
  bmw: "var(--blue)",
  mini: "var(--red)",
  "rolls-royce": "var(--green)",
};

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations("meta");
  return {
    title: t("cars.title"),
    description: t("cars.description"),
    alternates: alternates(locale, "/cars"),
  };
}

export default async function CataloguePage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  const raw = await searchParams;
  const t = await getTranslations("catalogue");
  const tr = await getTranslations("catalogue.range");

  const [models, variants, brands] = await Promise.all([getModels(), getVariants(), getBrands()]);
  const filters = parseFilters(raw);
  const view: "rail" | "grid" = raw.view === "grid" ? "grid" : "rail";
  const catalogueRows = buildRows(models, variants, catalogueSearchTerms);
  const rows = sortRows(catalogueRows.filter((row) => matches(row, filters)), filters.sort);
  const total = models.length;
  const brandName = Object.fromEntries(brands.map((b) => [b.id, b.name]));
  const languageQuery = new URLSearchParams(toSearchParams(filters));
  if (view === "grid") languageQuery.set("view", "grid");
  const { currency, rate } = await getMoneyContext();
  const money = (egp: number) => formatMoney(egp, currency, locale, rate.egpPerUsd);
  const labels = {
    all: tr("all"),
    search: t("toolbar.search"),
    searchLabel: t("toolbar.searchLabel"),
    sortLabel: t("toolbar.sortLabel"),
    sorts: {
      showroom: t("toolbar.sortShowroom"),
      "price-asc": t("toolbar.sortPriceAsc"),
      "price-desc": t("toolbar.sortPriceDesc"),
    },
    reset: t("toolbar.reset"),
    viewLabel: t("toolbar.viewLabel"),
    viewRail: t("toolbar.viewRail"),
    viewGrid: t("toolbar.viewGrid"),
    marques: {
      bmw: brandName.bmw ?? "BMW",
      mini: brandName.mini ?? "MINI",
      "rolls-royce": brandName["rolls-royce"] ?? "Rolls-Royce",
    },
    bodies: { saloon: t("body.saloon"), suv: t("body.suv"), hatch: t("body.hatch"), coupe: t("body.coupe") },
    powertrains: { petrol: t("powertrain.petrol"), electric: t("powertrain.electric") },
  };

  /**
   * Chip numbers are catalogue totals, never the current result: under ?marque=bmw a chip
   * reading MINI 10 would be the count of BMW plus MINI, which every reader took for a bug.
   */
  const countBy = (test: (row: CatalogueRow) => boolean) => catalogueRows.filter(test).length;
  const counts = {
    total: catalogueRows.length,
    bmw: countBy((row) => row.model.brandId === "bmw"),
    mini: countBy((row) => row.model.brandId === "mini"),
    "rolls-royce": countBy((row) => row.model.brandId === "rolls-royce"),
    saloon: countBy((row) => row.buckets.includes("saloon")),
    suv: countBy((row) => row.buckets.includes("suv")),
    hatch: countBy((row) => row.buckets.includes("hatch")),
    coupe: countBy((row) => row.buckets.includes("coupe")),
    petrol: countBy((row) => row.powertrains.includes("petrol")),
    electric: countBy((row) => row.powertrains.includes("electric")),
  };
  const byBrand = MARQUE_ORDER.map((brandId) => ({
    id: brandId,
    name: labels.marques[brandId],
    rows: rows.filter((row) => row.model.brandId === brandId),
  })).filter((group) => group.rows.length > 0);

  const variantCount = models.reduce((sum, m) => sum + m.variantIds.length, 0);

  function railRow(row: CatalogueRow, index: number) {
    const n = index + 1;
    return (
      <div
        className={`mrow ${styles.row}`}
        data-reveal
        style={{ ["--i" as string]: String(Math.min(n, 6)) }}
        key={row.model.id}
      >
        <Link className={styles.rowLink} href={`/${locale}/cars/${row.model.brandId}/${row.model.slug}`}>
          <div className="no" aria-hidden="true">{String(n).padStart(2, "0")}</div>
          <div className="nm"><bdi dir="ltr">{row.model.name}</bdi></div>
          <div className="bd">{t(`bodyDetail.${row.model.body}`)}</div>
          <div className="vr">{tr("variants", { count: row.model.variantIds.length })}</div>
          <div className="pr"><bdi dir="ltr">{money(row.priceEgp)}</bdi></div>
          <div className="ar" aria-hidden="true"><Arrow /></div>
        </Link>
        <CompareTick modelId={row.model.id} name={row.model.name} />
      </div>
    );
  }

  return (
    <Shell locale={locale} active="models" switchPath={`/cars${languageQuery.size ? `?${languageQuery}` : ""}`}>
      <div className="pghead">
        <div>
          <span className="lbl">{tr("kicker", { models: total, variants: variantCount })}</span>
          <h1 className="dsp">
            {tr("titleA")}
            <br />
            {tr("titleB")}
          </h1>
        </div>
        <div className="side">
          <b>{labels.sorts[filters.sort]}</b>
          {tr("sideBody")}
        </div>
      </div>

      <div className="pband" data-reveal>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/home/hero-room-16x10.jpg" alt={tr("photoAlt")} />
        <div className="pcap">
          <span>{tr("capLeft", { count: total })}</span>
          <span>{tr("capRight")}</span>
        </div>
      </div>

      <Filters filters={filters} labels={labels} counts={counts} view={view} />

      <CompareBar
        locale={locale}
        names={Object.fromEntries(models.map((model) => [model.id, model.name]))}
      />

      {rows.length === 0 ? (
        <div className="pghead" style={{ borderBottom: "4px solid var(--ink)" }}>
          <div>
            <h2 className="dsp">{t("empty.title")}</h2>
            <p className="side" style={{ marginTop: 16 }}>
              {t("empty.body")}
            </p>
            <Link className="sq" href={`/${locale}/cars`} style={{ marginTop: 24 }}>
              <span>{t("filter.clear")}</span>
              <span>
                <Arrow />
              </span>
            </Link>
          </div>
        </div>
      ) : view === "grid" ? (
        <div className="mgrid">
          {rows.map((row: CatalogueRow, index: number) => (
            <div
              className={`mcard ${styles.card}`}
              data-reveal
              style={{ ["--i" as string]: String(Math.min(index + 1, 6)) }}
              key={row.model.id}
            >
              <Link
                className="mcardlink"
                href={`/${locale}/cars/${row.model.brandId}/${row.model.slug}`}
              >
                <div className="im">
                  {row.model.card ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={row.model.card} alt={row.model.name} loading="lazy" />
                  ) : null}
                </div>
                <div className="bd">{t(`bodyDetail.${row.model.body}`)}</div>
                <div className="nm"><bdi dir="ltr">{row.model.name}</bdi></div>
                <div className="pr">
                  <bdi dir="ltr">{money(row.priceEgp)}</bdi>
                </div>
              </Link>
              <div className={styles.cardActions}>
                <FavoriteButton modelId={row.model.id} trimId={row.entry.id} name={row.model.name} />
                <CompareTick modelId={row.model.id} name={row.model.name} />
              </div>
            </div>
          ))}
        </div>
      ) : filters.sort !== "showroom" ? (
        <section className="mband" aria-label={labels.sorts[filters.sort]}>
          {rows.map(railRow)}
        </section>
      ) : (
        byBrand.map((group) => (
          <section className="mband" key={group.id} data-reveal>
            <div className={`hd ${styles.marqueBand}`} data-marque={group.id} style={{ background: BLOCK[group.id] }}>
              <h2 className="dsp"><bdi dir="ltr">{group.name}</bdi></h2>
              <div className="m">
                {tr("models", { count: group.rows.length })}
                <br />
                {tr("from", { price: money(Math.min(...group.rows.map((r) => r.priceEgp))) })}
              </div>
            </div>
            {group.rows.map((row) => railRow(row, rows.indexOf(row)))}
          </section>
        ))
      )}

      <div className="mfoot">{tr("note")}</div>
    </Shell>
  );
}

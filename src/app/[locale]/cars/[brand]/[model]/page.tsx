import type { Metadata } from "next";
import { Fragment, type ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Shell } from "@/components/site/chrome";
import { BODY_BUCKETS } from "@/lib/catalogue";
import {
  getBrands,
  getConfigurator,
  getModelBySlug,
  getModels,
  getVariants,
} from "@/lib/data/client";
import { CONCEPT_WHATSAPP, PRICE_AS_OF } from "@/lib/config";
import { alternates } from "@/lib/seo";
import { formatDateLong, formatDecimal, formatMoney, formatNumber } from "@/lib/format";
import { getMoneyContext } from "@/lib/money";
import { getSpecificationPublication } from "@/lib/specification-sources";
import type { Variant } from "@/types/contract";
import { Arrow } from "@/components/site/arrow";
import FavoriteButton from "@/components/builds/favorite-button";
import { CompareTick } from "@/components/compare/model-compare";
import { whatsappHref } from "@/components/site/whatsapp";
import styles from "./vehicle-detail.module.css";

/** Body words a model name can end with; the short name drops them ("5 Series Sedan" → "5 Series"). */
const BODY_WORDS = [
  "Gran Coupé",
  "Coupé",
  "Convertible",
  "Sedan",
  "Touring",
  "Roadster",
  "Hatch",
  "SUV",
];

const SOURCE_MARKET_LABELS: Readonly<Record<string, string | undefined>> = {
  SG: "marketSG",
  MY: "marketMY",
  IL: "marketIL",
  UK: "marketUK",
  DE: "marketDE",
  APAC: "marketAPAC",
  INTL: "marketINTL",
};

function publishedPower(variant: Variant) {
  if (variant.powerHp !== null && variant.powerUnit) {
    const unit = variant.powerUnit === "PS" ? "ps" : variant.powerUnit;
    return { amount: variant.powerHp, unit };
  }
  return { amount: variant.powerKw, unit: "kw" };
}

/** Known transmissions get a translated label; anything else prints as the source wrote it. */
const TRANSMISSION_KEY: Record<string, string> = {
  "1-speed automatic": "oneSpeedAutomatic",
  "6-speed manual": "sixSpeedManual",
  "7-speed automatic": "sevenSpeedAutomatic",
  "7-speed dual clutch": "sevenSpeedDualClutch",
  "dual-clutch automatic": "dualClutchAutomatic",
  "8-speed M Steptronic": "eightSpeedMSteptronic",
  "8-speed automatic": "eightSpeedAutomatic",
};

/** Variant names print on two lines at the first space, as the frames set them ("M340i" / "xDrive"). */
/** Seed names carry editorial notes like "(specs pending)"; a heading never shows them. */
function cleanName(name: string) {
  return name.replace(/\s*\([^)]*\)\s*$/, "").trim();
}

function splitName(name: string) {
  const clean = cleanName(name);
  const at = clean.indexOf(" ");
  return at === -1 ? [clean] : [clean.slice(0, at), clean.slice(at + 1)];
}

function shortName(name: string, brand: string) {
  const short = name.startsWith(brand) ? name.slice(brand.length).trim() : name;
  for (const word of BODY_WORDS) {
    if (short.endsWith(` ${word}`)) return short.slice(0, -(word.length + 1));
  }
  return short;
}

/** Summarizes the fields the manufacturer published for the trim. */
function variantSummary(variant: Variant, locale: string, t: (key: string) => string) {
  const separator = locale === "ar" ? "، " : ", ";
  const lead = [
    variant.drivetrain ? t(`power.${variant.drivetrain}`) : null,
    variant.drive ? t(`drive.${variant.drive}`) : null,
  ]
    .filter(Boolean)
    .join(separator);
  // Each figure is its own bidi isolate, so an Arabic sentence cannot reorder
  // "300 Nm" or leave "hp" dangling away from its number.
  const figures: ReactNode[] = [];
  const power = publishedPower(variant);
  if (power.amount !== null)
    figures.push(<bdi key="power">{`${formatNumber(power.amount, locale)} ${t(`unit.${power.unit}`)}`}</bdi>);
  if (variant.torqueNm !== null)
    figures.push(<bdi key="nm">{`${formatNumber(variant.torqueNm, locale)} ${t("unit.Nm")}`}</bdi>);
  if (variant.zeroTo100 !== null)
    figures.push(
      <bdi key="s">{`${formatDecimal(variant.zeroTo100, locale, 1)} ${t("unit.s")} ${t("unit.to100")}`}</bdi>,
    );
  if (variant.topSpeedKmh !== null)
    figures.push(
      <bdi key="kmh">{`${formatNumber(variant.topSpeedKmh, locale)} ${t("unit.kmh")}`}</bdi>,
    );
  if (!lead && figures.length === 0) {
    // No powertrain figures, but the source did publish a dimension: say what is
    // known instead of claiming nothing is published.
    if (variant.lengthMm !== null) {
      return (
        <bdi>{`${t("spec.length")} ${formatNumber(variant.lengthMm, locale)} ${t("unit.mm")}`}</bdi>
      );
    }
    return t("specsPending");
  }
  return (
    <>
      {lead}
      {lead && figures.length ? ". " : null}
      {figures.map((figure, index) => (
        <Fragment key={index}>
          {index > 0 ? separator : null}
          {figure}
        </Fragment>
      ))}
      .
    </>
  );
}

type PageProps = {
  params: Promise<{ locale: string; brand: string; model: string }>;
  searchParams: Promise<{ trim?: string | string[] }>;
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; brand: string; model: string }>;
}): Promise<Metadata> {
  const { locale, brand, model } = await params;
  const found = await getModelBySlug(brand, model);
  if (!found) return {};
  return {
    title: `${found.name} — Pharos Motors`,
    description: found.tagline[locale as "en" | "ar"],
    alternates: alternates(locale, `/cars/${brand}/${model}`),
  };
}

export default async function ModelPage({ params, searchParams }: PageProps) {
  const [{ locale, brand, model: slug }, { trim }] = await Promise.all([params, searchParams]);
  const language = locale === "ar" ? "ar" : "en";
  const t = await getTranslations("modelRail");

  const model = await getModelBySlug(brand, slug);
  if (!model) notFound();

  const [brands, models, variants, configurator] = await Promise.all([
    getBrands(),
    getModels(),
    getVariants(),
    getConfigurator(),
  ]);

  const brandRecord = brands.find((b) => b.id === model.brandId);
  const brandName = brandRecord?.name ?? model.brandId;
  const mine = variants
    .filter((v) => v.modelId === model.id && typeof v.priceEgp === "number")
    .sort((a, b) => (a.priceEgp as number) - (b.priceEgp as number));
  if (!mine.length) notFound();

  const entry = mine[0];
  const selected = mine.find((variant) => variant.id === trim) ?? entry;
  const power = publishedPower(selected);
  const market = SOURCE_MARKET_LABELS[selected.specMarket] ?? "specsMarketFallback";
  const { currency, rate } = await getMoneyContext();
  const money = (egp: number) => formatMoney(egp, currency, locale, rate.egpPerUsd);
  const stage = configurator.models.find((m) => m.modelId === model.id)?.stage;
  // A model whose stage photo is its hero photo shows one frame, not the same frame twice.
  const plates = [
    ...new Set(
      [model.hero, stage && "photo" in stage ? stage.photo : null].filter((p): p is string =>
        Boolean(p),
      ),
    ),
  ];

  const bodyWord = model.name.startsWith(brandName)
    ? model.name.slice(brandName.length).trim()
    : model.name;
  // The series is only a headline when the model name actually starts with it ("Black Badge Cullinan").
  const headA =
    model.series.length > 1 && bodyWord.startsWith(model.series) ? model.series : bodyWord;
  const headB = bodyWord.startsWith(headA) ? bodyWord.slice(headA.length).trim() : "";

  /* The frame's three siblings share the model's body style, so an SUV is not offered beside a saloon. */
  const myBuckets = BODY_BUCKETS.filter((b) => b.bodies.includes(model.body)).map((b) => b.key);
  const also = models
    .filter(
      (m) =>
        m.brandId === model.brandId &&
        m.id !== model.id &&
        BODY_BUCKETS.some((b) => myBuckets.includes(b.key) && b.bodies.includes(m.body)),
    )
    .slice(0, 3)
    .map((m) => ({
      model: m,
      price: variants
        .filter((v) => v.modelId === m.id && typeof v.priceEgp === "number")
        .reduce<number | null>(
          (min, v) => (min === null || (v.priceEgp as number) < min ? (v.priceEgp as number) : min),
          null,
        ),
    }));

  type SpecRow = {
    key: string;
    /** Where the plain field name would be ambiguous, the row names what the figure measures. */
    labelKey?: string;
    value: string | null;
    unit?: string;
    text?: boolean;
  };
  const specs: SpecRow[] = [
    {
      key: "power",
      value: power.amount !== null ? formatNumber(power.amount, locale) : null,
      unit: power.unit,
    },
    {
      key: "torque",
      value: selected.torqueNm !== null ? formatNumber(selected.torqueNm, locale) : null,
      unit: "Nm",
    },
    {
      key: "zeroTo100",
      value: selected.zeroTo100 !== null ? formatDecimal(selected.zeroTo100, locale, 1) : null,
      unit: "s",
    },
    {
      key: "topSpeed",
      value: selected.topSpeedKmh !== null ? formatNumber(selected.topSpeedKmh, locale) : null,
      unit: "kmh",
    },
    {
      key: "drive",
      value: selected.drive ? t(`driveName.${selected.drive}`) : null,
      text: true,
    },
    {
      key: "transmission",
      value: selected.transmission
        ? t(`transmission.${TRANSMISSION_KEY[selected.transmission] ?? "other"}`)
        : null,
      text: true,
    },
    { key: "seats", value: selected.seats !== null ? formatNumber(selected.seats, locale) : null },
    {
      key: "boot",
      // A convertible publishes two boot volumes; the plain name would not say which is which.
      labelKey: selected.bootOpenL != null ? "spec.bootClosed" : undefined,
      value: selected.trunkL !== null ? formatNumber(selected.trunkL, locale) : null,
      unit: "l",
    },
    ...(selected.bootOpenL != null
      ? [
          {
            key: "bootOpen",
            labelKey: "spec.bootOpen",
            value: formatNumber(selected.bootOpenL, locale),
            unit: "l",
          },
        ]
      : []),
    {
      key: "length",
      value: selected.lengthMm !== null ? formatNumber(selected.lengthMm, locale) : null,
      unit: "mm",
    },
    {
      key: "width",
      value: selected.widthMm !== null ? formatNumber(selected.widthMm, locale) : null,
      unit: "mm",
    },
    {
      key: "height",
      value: selected.heightMm !== null ? formatNumber(selected.heightMm, locale) : null,
      unit: "mm",
    },
    {
      key: "consumption",
      // A figure is only comparable if the row says which test cycle produced it.
      labelKey: selected.consumptionCycle === "WLTP" ? "spec.consumptionWltp" : undefined,
      value: selected.consumptionText ??
        (selected.consumption !== null ? formatDecimal(selected.consumption, locale, 1) : null),
      unit: selected.consumptionUnit === "kwh" ? "consumptionKwh" : "consumption",
    },
  ];

  const published = specs.filter((spec) => spec.value !== null);
  const priceDate = formatDateLong(PRICE_AS_OF, locale);

  // Structured data: only the fields the catalogue actually holds.
  const vehicleLd = {
    "@context": "https://schema.org",
    "@type": "Vehicle",
    name: model.name,
    brand: { "@type": "Brand", name: brandRecord?.name ?? model.brandId },
    model: cleanName(selected.name),
    vehicleConfiguration: cleanName(selected.name),
    description: model.tagline[locale as "en" | "ar"],
    offers: {
      "@type": "Offer",
      price: selected.priceEgp,
      priceCurrency: "EGP",
      description: `${t("fromDemo")}. ${t("priceNote", { date: priceDate })}`,
    },
  };

  return (
    <Shell locale={locale} active="models">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(vehicleLd).replace(/</g, "\\u003c") }}
      />
      <section className="head">
        <div className="crumb">
          <Link href={`/${locale}/cars`}>{t("crumbModels")}</Link>
          <span>/</span>
          <Link href={`/${locale}/cars?marque=${model.brandId}`}>{brandName}</Link>
          <span>/</span>
          <span>{bodyWord}</span>
        </div>
        <div className="row">
          <h1 className="dsp">
            <bdi dir="ltr">{headA}</bdi>
            {headB ? (
              <>
                <br />
                <bdi dir="ltr">{headB}</bdi>
              </>
            ) : null}
          </h1>
          <div className="right">
            <div className="tg">{model.tagline[locale as "en" | "ar"]}</div>
            <div className="amt">
              <bdi dir="ltr">{money(entry.priceEgp)}</bdi>
            </div>
            <div className="pr" style={{ marginTop: 8 }}>
              {t("priceNote", { date: priceDate })}
            </div>
          </div>
        </div>
      </section>

      <div className={plates.length === 1 ? "plates one" : "plates"}>
        {plates.map((src, index) => (
          <div className="plate" key={src}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              loading={index ? "lazy" : "eager"}
              fetchPriority={index ? "auto" : "high"}
              alt={t("photoAlt", {
                model: model.name,
                frame: String(index + 1),
                total: String(plates.length),
              })}
            />
          </div>
        ))}
      </div>
      <div className="caprow">
        <span className="lbl">{t("frames", { name: bodyWord, count: plates.length })}</span>
        <span className="lbl">{model.photo?.source}</span>
      </div>

      <div className="vars">
        {mine.map((variant) => (
          <div className="v" key={variant.id} data-reveal>
            {variant.id === selected.id ? <span className="tag">{t("selected")}</span> : null}
            <h2 className="nm dsp">
              {splitName(variant.name).map((line, i) => (
                <Fragment key={line}>
                  {i > 0 ? <br /> : null}
                  <bdi dir="ltr">{line}</bdi>
                </Fragment>
              ))}
            </h2>
            <div className="sp">{variantSummary(variant, locale, (key) => t(key))}</div>
            <div className="pr">
              <div>
                <div className="lbl">{t("from")}</div>
                <b>
                  <bdi dir="ltr">{money(variant.priceEgp as number)}</bdi>
                </b>
              </div>
              <Link
                className="sq2"
                href={`/${locale}/configure/${brandRecord?.slug ?? model.brandId}/${model.slug}?variant=${variant.id}`}
                aria-label={t("configureThis")}
              >
                <Arrow />
              </Link>
            </div>
          </div>
        ))}
      </div>

      <section id="specifications" aria-labelledby="specifications-title">
          <div className="shead small">
            <h2 id="specifications-title" className="dsp">
              {t.rich("specsTitle", { name: cleanName(selected.name), bdi: (chunks) => <bdi dir="ltr">{chunks}</bdi> })}
            </h2>
            <div className="meta">
              {t("specsNote")}
              <br />
              {selected.year !== null ? (
                <>
                  {t("specsYear", { year: formatNumber(selected.year, locale) })}
                  <br />
                </>
              ) : null}
              {t(market)}
              <br />
              {t("marketEgypt")}
            </div>
          </div>

          {mine.length > 1 ? (
            <nav className={styles.trimNav} aria-label={t("specsTrimLabel")}>
              {mine.map((variant) => (
                <Link
                  key={variant.id}
                  aria-current={variant.id === selected.id ? "true" : undefined}
                  href={`/${locale}/cars/${brand}/${slug}?trim=${encodeURIComponent(variant.id)}#specifications`}
                >
                  <bdi dir="ltr">{cleanName(variant.name)}</bdi>
                </Link>
              ))}
            </nav>
          ) : null}

          {published.length ? <dl className="specs">
            {published.map((spec) => {
              // A published range ("22.2–23.6") is a longer string than a single figure, so it
              // gets a size that keeps the value and its unit on one line at every width.
              const isRange = !spec.text && Boolean(spec.unit) && /[–-]/.test(String(spec.value));
              return (
                <div className={isRange ? "s rngcell" : "s"} key={spec.key}>
                  <dt><span>{t(spec.labelKey ?? `spec.${spec.key}`)}</span></dt>
                  <dd><b className={spec.text ? "txt" : isRange ? "rng" : undefined}>
                    <bdi>
                      {spec.value}
                      {spec.unit ? (
                        <small title={spec.unit === "ps" || spec.unit === "bhp" ? t(`unitFull.${spec.unit}`) : undefined}>
                          {t(`unit.${spec.unit}`)}
                        </small>
                      ) : null}
                    </bdi>
                  </b></dd>
                </div>
              );
            })}
          </dl> : <p className="specsnone">{t("specsPending")}</p>}

          <div className={`specsource ${styles.sources}`}>
            <h3>{t("specsDocuments")}</h3>
            <ul>
              {selected.specSources.map((href, index) => {
                const source = getSpecificationPublication(href);
                return (
                  <li key={href}>
                    <a href={href}>
                      {source ? <bdi dir="ltr">{source[0]} · {source[1]}</bdi> : t("specsSourceLink", { index: index + 1 })}
                    </a>
                  </li>
                );
              })}
            </ul>
            {selected.specContext ? <p>{selected.specContext[language]}</p> : null}
          </div>
      </section>

      <section className="buildband" data-reveal>
        <h2 className="dsp">
          {t("buildTitleA")}
          <br />
          {t("buildTitleB")}
        </h2>
        <div className="buildacts">
          <Link
            className="sq3"
            href={`/${locale}/configure/${brandRecord?.slug ?? model.brandId}/${model.slug}?variant=${selected.id}`}
          >
            <span>{t("buildCta")}</span>
            <span>
              <Arrow />
            </span>
          </Link>
          <Link className="sq2 line" href={`/${locale}/test-drive?model=${model.id}`}>
            <span>{t("testDrive")}</span>
            <span>
              <Arrow />
            </span>
          </Link>
          <CompareTick modelId={model.id} name={model.name} label={t("compareThis")} />
          <FavoriteButton modelId={model.id} trimId={selected.id} name={model.name} showLabel />
        </div>
      </section>

      {CONCEPT_WHATSAPP !== "200000000001" ? (
        <div className="mfoot">
          <a href={whatsappHref(t("whatsappCta"))} target="_blank" rel="noopener noreferrer">
            {t("whatsappCta")}
          </a>
        </div>
      ) : null}

      {also.length ? <section aria-label={t("relatedModels")} className="also">
        {also.map(({ model: other, price }) => (
          <Link
            className="acard"
            key={other.id}
            href={`/${locale}/cars/${other.brandId}/${other.slug}`}
          >
            <div className="m">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={other.card ?? other.hero} alt={other.name} loading="lazy" />
            </div>
            <div className="i">
              <h2 className={styles.relatedTitle}>{shortName(other.name, brandName)}</h2>
              {price !== null ? (
                <span className="p">
                  <bdi dir="ltr">{money(price)}</bdi>
                </span>
              ) : null}
            </div>
          </Link>
        ))}
      </section> : null}
    </Shell>
  );
}

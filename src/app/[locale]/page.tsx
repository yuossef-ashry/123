import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";

import { Shell } from "@/components/site/chrome";
import { optionKey } from "@/lib/configurator/engine";
import { buildRows, MARQUE_ORDER } from "@/lib/catalogue";
import { getBrands, getDealers, getModels, getOptions, getVariants } from "@/lib/data/client";
import { getMoneyContext } from "@/lib/money";
import { formatMoney } from "@/lib/format";
import { Arrow } from "@/components/site/arrow";
import { alternates } from "@/lib/seo";

/** The demo build shown beside the configurator band: a 318i with three options. */
const DEMO_BUILD = {
  variantId: "bmw-3-series-318i",
  optionIds: [
    "bmw-3-series-318i--portimao-blue",
    "bmw-3-series-318i--wheels-19-m",
    "bmw-3-series-318i--interior-black",
  ],
};

const BLOCK: Record<string, string> = {
  bmw: "var(--blue)",
  mini: "var(--red)",
  "rolls-royce": "var(--green)",
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { alternates: alternates(locale, "/") };
}

export default async function HomePage() {
  const locale = await getLocale();
  const t = await getTranslations("homeRail");

  const [models, variants, brands, dealers, options] = await Promise.all([
    getModels(),
    getVariants(),
    getBrands(),
    getDealers(),
    getOptions(),
  ]);

  const rows = buildRows(models, variants);
  const variantCount = variants.filter((v) => typeof v.priceEgp === "number").length;
  const { currency, rate } = await getMoneyContext();
  const money = (egp: number) => formatMoney(egp, currency, locale, rate.egpPerUsd);
  const brandName = Object.fromEntries(brands.map((b) => [b.id, b.name])) as Record<string, string>;
  const brandTagline = Object.fromEntries(
    brands.map((b) => [b.id, b.tagline[locale as "en" | "ar"]]),
  ) as Record<string, string>;

  const ticker = t("ticker", { models: rows.length, variants: variantCount, currency });
  /** The frames close each marque tagline with a full stop. */
  const withStop = (line: string) => (/[.!؟]$/.test(line) ? line : `${line}.`);

  const base = variants.find((v) => v.id === DEMO_BUILD.variantId);
  const picked = DEMO_BUILD.optionIds
    .map((id) => options.find((o) => o.id === id))
    .filter((o): o is NonNullable<typeof o> => Boolean(o));
  const buildTotal = (base?.priceEgp ?? 0) + picked.reduce((sum, o) => sum + o.priceEgp, 0);

  /* The featured build opens the configurator on exactly the car shown here, not on the default. */
  const PARAM: Record<string, string> = {
    colour: "paint",
    wheels: "wheels",
    interior: "interior",
    package: "packages",
  };
  const featuredQuery = picked.length
    ? `?${picked
        .map((option) => `${PARAM[option.type] ?? option.type}=${optionKey(option).split(":")[1]}`)
        .join("&")}`
    : "";

  return (
    <Shell locale={locale}>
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
        <div className="pgctaRow">
          <Link className="sq pgcta" href={`/${locale}/cars`}>
            <span>{t("heroCta")}</span>
            <span>
              <Arrow />
            </span>
          </Link>
        </div>
      </div>

      <div className="pband">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/home/hero-room-16x10.jpg"
          alt={locale === "ar"
            ? "بي إم دبليو الفئة الثالثة وميني كوبر ورولز رويس غوست جنباً إلى جنب في قاعة حجرية"
            : "A BMW 3 Series, a MINI Cooper and a Rolls-Royce Ghost side by side in a stone hall"}
          fetchPriority="high"
        />
        <div className="pcap">
          <span>{t("capLeft")}</span>
          <span>{t("capRight")}</span>
        </div>
      </div>

      <div className="ticker" aria-hidden="true">
        <div className="track">
          <span>
            {ticker}
            {ticker}
          </span>
        </div>
      </div>

      <div className="shead">
        <h2 className="dsp">{t("rangeTitle")}</h2>
        <div className="meta">
          {t("rangeMetaModels", { count: rows.length })}
          <br />
          {t("rangeMetaVariants", { count: variantCount })}
          <br />
          {t("rangeMetaScroll")}
        </div>
      </div>

      <div className="strip">
        {rows.slice(0, 6).map((row, i) => (
          <Link
            className="panel"
            key={row.model.id}
            href={`/${locale}/cars/${row.model.brandId}/${row.model.slug}`}
            data-reveal
            style={{ ["--i" as string]: String(i) }}
          >
            <div className="ph">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={row.model.card} alt={row.model.name} loading="lazy" decoding="async" />
              <span className="no">{String(i + 1).padStart(2, "0")}</span>
            </div>
            <div className="info">
              <span className="mq">{brandName[row.model.brandId]}</span>
              <h3><bdi dir="ltr">{row.model.name}</bdi></h3>
              <div className="pr">
                <b>
                  <bdi dir="ltr">{money(row.priceEgp)}</bdi>
                </b>
                <span>{t("from")}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="shead">
        <h2 className="dsp">{t("housesTitle")}</h2>
        <div className="meta">
          {t("housesMetaOne")}
          <br />
          {t("housesMetaFive")}
        </div>
      </div>

      <div className="hband">
        {MARQUE_ORDER.map((brandId, i) => {
          const group = rows.filter((row) => row.model.brandId === brandId);
          if (!group.length) return null;
          const from = Math.min(...group.map((row) => row.priceEgp));
          return (
            <div className="cell" key={brandId} data-marque={brandId} style={{ background: BLOCK[brandId] }} data-reveal>
              <span className="cnt">
                {t("marqueCount", { n: String(i + 1).padStart(2, "0"), count: group.length })}
              </span>
              <h3 className="dsp"><bdi dir="ltr">{brandName[brandId]}</bdi></h3>
              <p className="tg">{withStop(brandTagline[brandId])}</p>
              <div className="ft">
                <div className="frm">
                  {t("from")}
                  <b>
                    <bdi dir="ltr">{money(from)}</bdi>
                  </b>
                </div>
                <Link
                  className="sq2"
                  href={`/${locale}/cars?marque=${brandId}`}
                  aria-label={brandName[brandId]}
                >
                  <Arrow />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      <div className="cfgband" data-reveal>
        <div className="l">
          <div>
            <span className="lbl">
              {t("cfgKicker")}
            </span>
            <h2 className="dsp" style={{ marginTop: 16 }}>
              {t("cfgTitleA")}
              <br />
              {t("cfgTitleB")}
            </h2>
          </div>
          <p>{t("cfgBody")}</p>
        </div>
        <div className="r">
          <div>
            <span className="lbl">
              {t("cfgThisBuild")}
            </span>
            <div className="row">
              <span>
                {models.find((m) => m.id === "bmw-3-series")?.name} · {base?.name}
              </span>
              <b>
                <bdi dir="ltr">{money(base?.priceEgp ?? 0)}</bdi>
              </b>
            </div>
            {picked.map((option) => (
              <div className="row" key={option.id}>
                <span>
                  {option.type === "colour"
                    ? t("cfgPaint")
                    : option.type === "wheels"
                      ? t("cfgWheels")
                      : t("cfgInterior")}{" "}
                  · {option.name[locale as "en" | "ar"]}
                </span>
                <b>
                  {option.priceEgp === 0 ? (
                    t("included")
                  ) : (
                    <bdi dir="ltr">{`+ ${money(option.priceEgp)}`}</bdi>
                  )}
                </b>
              </div>
            ))}
          </div>
          <div className="tot">
            <span>{t("cfgTotal")}</span>
            <span>
              <bdi dir="ltr">{money(buildTotal)}</bdi>
            </span>
          </div>
          <Link
            className="sq"
            href={`/${locale}/configure/bmw/3-series${featuredQuery}`}
            style={{ alignSelf: "flex-start" }}
          >
            <span>{t("cfgOpen")}</span>
            <span>
              <Arrow />
            </span>
          </Link>
        </div>
      </div>

      <div className="shead">
        <h2 className="dsp">{t("roomsTitle")}</h2>
        <div className="meta">
          {t("roomsMetaOne")}
          <br />
          {t("roomsMetaTwo")}
        </div>
      </div>

      <div className="hrooms">
        {dealers.map((dealer, i) => (
          <div className="rc" key={dealer.id} data-reveal style={{ ["--i" as string]: String(i) }}>
            <span className="k">{t("roomK", { n: String(i + 1).padStart(2, "0") })}</span>
            <b>{dealer.city[locale as "en" | "ar"]}</b>
            <span className="ad">
              {dealer.address[locale as "en" | "ar"]}
              <br />
              <bdi dir="ltr">{dealer.phone}</bdi>
            </span>
            <Link className="go" href={`/${locale}/test-drive?dealer=${dealer.id}`}>
              {t("roomGo")}
            </Link>
          </div>
        ))}
      </div>

      <div className="mfoot">{t("note")}</div>
    </Shell>
  );
}

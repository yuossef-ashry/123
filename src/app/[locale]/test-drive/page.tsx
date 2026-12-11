import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";

import { Shell } from "@/components/site/chrome";
import { getBrands, getDealers, getModels, getVariants } from "@/lib/data/client";
import { formatWeekdayDate } from "@/lib/format";
import { nextOpenDays, REQUEST_TYPES, type RequestType } from "@/lib/requests";

import RequestForm from "./request-form";
import type { FormOptions } from "./request-summary";
import { alternates } from "@/lib/seo";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations("meta");
  return {
    title: t("testDrive.title"),
    description: t("testDrive.description"),
    alternates: alternates(locale, "/test-drive"),
  };
}

export default async function TestDrivePage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  const raw = await searchParams;
  const t = await getTranslations("testDriveRail");
  const lang = locale === "ar" ? "ar" : "en";

  const [models, brands, dealers, variants] = await Promise.all([
    getModels(),
    getBrands(),
    getDealers(),
    getVariants(),
  ]);
  const brandName = new Map(brands.map((b) => [b.id, b.name]));
  const prices = new Map<string, number>();
  for (const variant of variants) {
    if (variant.priceEgp != null) {
      prices.set(variant.modelId, Math.min(prices.get(variant.modelId) ?? Infinity, variant.priceEgp));
    }
  }

  const options: FormOptions = {
    models: models.map((m) => ({
      id: m.id,
      marque: String(brandName.get(m.brandId) ?? m.brandId),
      label: m.name,
      hero: m.hero,
      tagline: m.tagline[lang],
      priceEgp: prices.get(m.id) ?? null,
    })),
    showrooms: dealers.map((d) => ({
      id: d.id, label: d.name[lang], city: d.city[lang], address: d.address[lang], phone: d.phone,
    })),
    days: nextOpenDays(14).map((d) => ({
      value: d.value,
      label: formatWeekdayDate(d.value, locale),
    })),
  };

  const modelParam = first(raw.model);
  const typeParam = first(raw.type);
  const initialType: RequestType = (REQUEST_TYPES as readonly string[]).includes(typeParam ?? "")
    ? (typeParam as RequestType)
    : "drive";
  // The showrooms page links with ?dealer=; keep both spellings working.
  const roomParam = first(raw.showroom) ?? first(raw.dealer);
  const initialShowroom = dealers.some((d) => d.id === roomParam) ? (roomParam as string) : "";
  const initialModel = models.some((m) => m.id === modelParam) ? (modelParam as string) : "";

  const initialDate = options.days.find((day) => day.value === first(raw.date))?.value ?? "";

  return (
    <Shell locale={locale} active="testdrive" switchPath="/test-drive">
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

      <RequestForm
        locale={locale}
        options={options}
        initialType={initialType}
        initialModel={initialModel}
        initialShowroom={initialShowroom}
        initialDate={initialDate}
      >
          <div className="steps">
            <span className="lbl">{t("nextTitle")}</span>
            <ol>
              <li>
                <b>01</b>
                <span>{t("next1")}</span>
              </li>
              <li>
                <b>02</b>
                <span>{t("next2")}</span>
              </li>
              <li>
                <b>03</b>
                <span>{t("next3")}</span>
              </li>
            </ol>
          </div>
      </RequestForm>

      <div className="mfoot">{t("foot")}</div>
    </Shell>
  );
}

import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";

import { Shell } from "@/components/site/chrome";
import { getDealers } from "@/lib/data/client";
import { Arrow } from "@/components/site/arrow";
import { alternates } from "@/lib/seo";

/** Each room keeps the frame's own photograph and focal point. */
const ROOM_PHOTO: Record<string, { src: string; position: string }> = {
  "dealer-cairo": { src: "/images/home/hero.jpg", position: "25% 50%" },
  "dealer-alexandria": { src: "/images/models/countryman.jpg", position: "50% 35%" },
  "dealer-north-coast": { src: "/images/models/3-series.jpg", position: "50% 40%" },
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations("meta");
  return {
    title: t("dealers.title"),
    description: t("dealers.description"),
    alternates: alternates(locale, "/dealers"),
  };
}

export default async function ShowroomsPage() {
  const locale = await getLocale();
  const t = await getTranslations("showroomsRail");
  const dealers = await getDealers();
  const lang = locale as "en" | "ar";

  return (
    <Shell locale={locale} active="showrooms">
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
          <b>{dealers.map((d) => d.city[lang]).join(" · ")}</b>
          {t("sideBody")}
        </div>
      </div>

      <div className="rgrid">
        {dealers.map((dealer, i) => {
          const photo = ROOM_PHOTO[dealer.id];
          return (
            <div
              className="rcell"
              key={dealer.id}
              data-reveal
              style={{ ["--i" as string]: String(i) }}
            >
              <div className="rphoto">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.src}
                  alt={dealer.city[lang]}
                  style={{ objectPosition: photo.position }}
                />
              </div>
              <div className="hd">
                <span>{t("room", { n: String(i + 1).padStart(2, "0") })}</span>
                <span>{dealer.city[lang]}</span>
              </div>
              <div className="city dsp">{dealer.city[lang]}</div>
              <div className="info">
                <span>{dealer.address[lang]}</span>
                <span className="ph">
                  <bdi dir="ltr">{dealer.phone}</bdi>
                </span>
                <span className="hr">{t("hours")}</span>
                <span className="co" aria-label={t("mapIllustrative")}>
                  <bdi dir="ltr">
                    {dealer.lat.toFixed(4)}° N, {dealer.lng.toFixed(4)}° E
                  </bdi>
                  <span> · {t("mapIllustrative")}</span>
                </span>
              </div>
              <Link className="act" href={`/${locale}/test-drive?dealer=${dealer.id}`}>
                <span>{t("book")}</span>
                <span>
                  <Arrow />
                </span>
              </Link>
            </div>
          );
        })}
      </div>

      <div className="rstrip">
        <b>{t("strip")}</b>
        <Link className="sq" href={`/${locale}/test-drive`}>
          <span>{t("book")}</span>
          <span>
            <Arrow />
          </span>
        </Link>
      </div>

      <div className="mfoot">{t("note")}</div>
    </Shell>
  );
}

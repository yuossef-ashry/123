"use client";

import { useMoney } from "@/components/money-provider";

import Link from "next/link";
import { useRef } from "react";
import { useTranslations } from "next-intl";

import { Arrow } from "@/components/site/arrow";
import { BuildCard, useBuilds, type BuildCatalogue } from "@/components/builds/builds";
import FavoriteButton from "@/components/builds/favorite-button";
import { useAppSelector } from "@/stores/hooks";

import styles from "./collection.module.css";

type FavoriteModel = { id: string; name: string; hero: string; href: string };

export default function CollectionView({
  locale,
  catalogue,
  models,
}: {
  locale: string;
  catalogue: BuildCatalogue;
  models: FavoriteModel[];
}) {
  const { money } = useMoney();
  const t = useTranslations("collectionRail");
  const compare = useTranslations("compareRail");
  const favoriteHeading = useRef<HTMLHeadingElement>(null);
  const builds = useBuilds(catalogue);
  const savedItems = useAppSelector((state) => state.wishlist.items);
  const favorites = savedItems.flatMap((item) => {
    const model = models.find((entry) => entry.id === item.modelId);
    const trim = catalogue.variants.find((entry) => entry.id === item.trimId && entry.modelId === item.modelId);
    return model ? [{ model, trim, trimId: item.trimId }] : [];
  });
  const total = builds.reduce((sum, build) => sum + build.total, 0);

  return (
    <>
      <div className="pghead">
        <div>
          <span className="lbl">{t("kicker", { count: builds.length })}</span>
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

      <section className="cgrid" aria-label={t("savedBuildsSection")}>
        {builds.map((build, index) => (
          <BuildCard
            key={build.key}
            build={build}
            index={index}
            locale={locale}
            fallbackHref={`/${locale}/cars`}
          />
        ))}

        <Link className="ccard empty" href={`/${locale}/cars`}>
          <div className="plus" aria-hidden="true">
            +
          </div>
          <h2>{t("startTitle")}</h2>
          <p>{t("startBody", { count: catalogue.models.length })}</p>
        </Link>

        <div className="ccard empty">
          <div className="lbl">{t("noteTitle")}</div>
          <p>{t("noteBody")}</p>
        </div>
      </section>

      {builds.length ? (
        <div className={`rstrip ${styles.buildActions}`}>
          <b>
            <bdi dir="ltr" data-count>
              {money(total)}
            </bdi>
          </b>
          <div>
            {builds.length >= 2 && <Link className="link" href={`/${locale}/compare`}>{compare("savedTable")}</Link>}
            <Link className="sq" href={`/${locale}/checkout`}>
              <span>{t("sendAll")}</span>
              <span><Arrow /></span>
            </Link>
          </div>
        </div>
      ) : null}

      <section className={styles.favorites} aria-labelledby="favourites-title">
        <h2 id="favourites-title" ref={favoriteHeading} tabIndex={-1}>{t("favoritesTitle")}</h2>
        {favorites.length ? (
          <ul>
            {favorites.map(({ model, trim, trimId }) => (
              <li key={model.id}>
                <Link href={trim ? `${model.href}?${new URLSearchParams({ trim: trim.id })}` : model.href}>
                  <div className={styles.image}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={model.hero} alt="" loading="lazy" />
                  </div>
                  <div className={styles.model}>
                    <h3><bdi dir="ltr">{model.name}</bdi></h3>
                    {trim && <p><bdi dir="ltr">{trim.name}</bdi> · <bdi>{money(trim.priceEgp)}</bdi></p>}
                  </div>
                </Link>
                <FavoriteButton
                  modelId={model.id}
                  trimId={trimId}
                  name={model.name}
                  onRemove={() => favoriteHeading.current?.focus()}
                />
              </li>
            ))}
          </ul>
        ) : (
          <p>{t("favoritesEmpty")} <Link href={`/${locale}/cars?view=grid`}>{t("browseModels")}</Link></p>
        )}
      </section>
    </>
  );
}

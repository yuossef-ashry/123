"use client";

import { useMoney } from "@/components/money-provider";

import Link from "next/link";
import { useTranslations } from "next-intl";

import {
  groupKey,
  OptionValue,
  useBuilds,
  type Build,
  type BuildCatalogue,
} from "@/components/builds/builds";
import { Arrow } from "@/components/site/arrow";
import { hasKnownDifferences, modelComparisonHref, optionComparisonKey } from "@/lib/comparison";
import styles from "@/components/compare/comparison.module.css";

const GROUPS = ["paint", "wheels", "interior", "package", "accessories"] as const;

export default function CompareView({
  locale,
  catalogue,
}: {
  locale: string;
  catalogue: BuildCatalogue;
}) {
  const t = useTranslations("compareRail");
  const tc = useTranslations("collectionRail");
  const builds = useBuilds(catalogue).slice(0, 2);
  const back = builds[0]?.href ?? `/${locale}/cars`;
  const { money } = useMoney();
  const gap = builds.length === 2 ? Math.abs(builds[0].total - builds[1].total) : 0;
  const variantsDiffer = hasKnownDifferences(builds.map((build) => build.variantName ?? null));
  const totalsDiffer = hasKnownDifferences(builds.map((build) => build.total));
  const rows = GROUPS.flatMap((group) => {
    const options = builds.map((build) => build.chosen.filter((option) => groupKey(option.type) === group));
    return options.some((selection) => selection.length) ? [{ group, options }] : [];
  });

  return (
    <>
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

      {builds.length < 2 ? (
        <div className="cgrid">
          <Link className="ccard empty" href={`/${locale}/cars`}>
            <div className="plus" aria-hidden="true">
              +
            </div>
            <h2>{t("needTitle")}</h2>
            <p>{t("needBody", { count: builds.length })}</p>
          </Link>
          <div className="ccard empty" />
        </div>
      ) : (
        <>
          <p className={styles.scrollHint}>{t("scrollColumns")}</p>
          <div className={styles.scroll} role="region" aria-label={t("savedTable")} tabIndex={0}>
            <table className={styles.table}>
              <caption className="vh">{t("savedTable")}</caption>
              <colgroup><col className={styles.labelColumn} /><col /><col /></colgroup>
              <thead>
                <tr>
                  <th scope="col" className={styles.label}>{t("builds")}</th>
                  {builds.map((build, index) => (
                    <th scope="col" className={styles.heading} key={build.key}>
                      {build.hero && (
                        <div className={styles.figure}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={build.hero} alt="" />
                        </div>
                      )}
                      <bdi dir="ltr">{build.modelName}</bdi>
                      <bdi className="lbl">{tc("build", { n: String(index + 1).padStart(2, "0") })}</bdi>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr data-differs={variantsDiffer}>
                  <th scope="row" className={styles.label}>
                    {tc("rows.variant")}
                    {variantsDiffer && <span className="vh"> {t("differs")}</span>}
                  </th>
                  {builds.map((build) => <td key={build.key}><bdi dir="ltr">{build.variantName}</bdi></td>)}
                </tr>
                {rows.map(({ group, options }) => {
                  const differs = hasKnownDifferences(options.map(optionComparisonKey));
                  return (
                    <tr data-differs={differs} key={group}>
                      <th scope="row" className={styles.label}>
                        {tc(`groups.${group}`)}
                        {differs && <span className="vh"> {t("differs")}</span>}
                      </th>
                      {options.map((choices, index) => (
                        <td key={builds[index].key}>
                          <Choices locale={locale} choices={choices} empty={t("noOption")} />
                        </td>
                      ))}
                    </tr>
                  );
                })}
                <tr data-differs={totalsDiffer}>
                  <th scope="row" className={styles.label}>
                    {tc("total")}
                    {totalsDiffer && <span className="vh"> {t("differs")}</span>}
                  </th>
                  {builds.map((build) => (
                    <td key={build.key}><bdi>{money(build.total)}</bdi></td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          <div className="csum">
            <div>
              <div className="k">{t("difference")}</div>
              <div className="tot">
                <bdi dir="ltr" data-count>
                  {money(gap)}
                </bdi>
              </div>
            </div>
            <Link className="sq" href={back}>
              <span>{t("back")}</span>
              <span>
                <Arrow />
              </span>
            </Link>
          </div>
        </>
      )}
      <div className="mfoot">
        <Link href={modelComparisonHref(locale, [])}>{t("modelTable")}</Link>
      </div>
    </>
  );
}

function Choices({ choices, locale, empty }: { choices: Build["chosen"]; locale: string; empty: string }) {
  if (!choices.length) return <span className={styles.unknown}>{empty}</span>;
  return (
    <ul className={styles.pickList}>
      {choices.map((option) => <li key={option.id}><OptionValue locale={locale} option={option} /></li>)}
    </ul>
  );
}

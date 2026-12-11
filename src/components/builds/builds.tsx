"use client";

import { useMoney, useMoneyValue } from "@/components/money-provider";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { formatAddon } from "@/lib/format";
import {
  buildChoices,
  buildPriceEgp,
  optionsByKey,
  selectionFromSaved,
  writeBuildQuery,
  type BuildChoice,
} from "@/lib/configurator/build";
import { sortByType, type Rule } from "@/lib/configurator/engine";
import { useAppSelector } from "@/stores/hooks";
import type { Accessory, CartLine, Option } from "@/types/contract";
import { Arrow } from "@/components/site/arrow";

export type BuildCatalogue = {
  models: { id: string; name: string; hero: string; href: string; preferred: string[] }[];
  variants: { id: string; modelId: string; name: string; priceEgp: number }[];
  options: Option[];
  accessories: Accessory[];
  rules: Rule[];
};

export type Build = {
  key: string;
  modelName: string;
  hero?: string;
  href?: string;
  variantName?: string;
  chosen: BuildChoice[];
  total: number;
  stepsLeft: number;
  adjusted: boolean;
};

const GROUP: Record<string, string> = {
  colour: "paint",
  wheels: "wheels",
  interior: "interior",
  package: "package",
  accessory: "accessories",
};

export const groupKey = (type: string) => GROUP[type] ?? "package";

/** The cart lines, resolved against the catalogue into saved builds. */
export function useBuilds(catalogue: BuildCatalogue): Build[] {
  const lines = useAppSelector((s: { cart: { lines: CartLine[] } }) => s.cart.lines);
  return lines.map((line) => {
    const variant = catalogue.variants.find((v) => v.id === line.variantId);
    const model = variant ? catalogue.models.find((m) => m.id === variant.modelId) : undefined;
    const options = buildChoices(
      catalogue.options.filter((option) => option.variantId === variant?.id),
      catalogue.accessories.filter((item) => model && item.modelIds.includes(model.id)),
    );
    const { selection, rejected } = selectionFromSaved(
      line,
      options,
      catalogue.rules,
      model?.preferred,
    );
    const byKey = optionsByKey(options);
    const chosen = sortByType(options.filter((option) => selection.includes(option.key)));
    const stepsLeft = ["colour", "wheels", "interior"].filter(
      (type) =>
        options.some((option) => option.type === type) &&
        !chosen.some((option) => option.type === type),
    ).length;
    const params = new URLSearchParams();
    writeBuildQuery(params, line.variantId, selection, byKey);
    if (rejected.length) params.set("adjusted", "1");

    return {
      key: line.variantId,
      modelName: model?.name ?? variant?.name ?? "",
      hero: model?.hero,
      href: model ? `${model.href}?${params}` : undefined,
      variantName: variant?.name,
      chosen,
      total: buildPriceEgp(variant?.priceEgp ?? 0, selection, byKey),
      stepsLeft,
      adjusted: rejected.length > 0,
    };
  });
}

export function OptionValue({
  locale,
  option,
}: {
  locale: string;
  option: Build["chosen"][number];
}) {
  const t = useTranslations("collectionRail");
  const { currency, rate } = useMoneyValue();
  const lang = locale === "ar" ? "ar" : "en";
  return (
    <>
      {option.name[lang]} ·{" "}
      {option.priceEgp > 0 ? (
        <bdi>{formatAddon(option.priceEgp, locale, "", currency, rate.egpPerUsd)}</bdi>
      ) : (
        t("included")
      )}
    </>
  );
}

export function BuildCard({
  build,
  index,
  locale,
  fallbackHref,
}: {
  build: Build;
  index: number;
  locale: string;
  fallbackHref: string;
}) {
  const { money } = useMoney();
  const t = useTranslations("collectionRail");
  return (
    <div className="ccard" data-reveal style={{ ["--i" as string]: String(index) }}>
      <div className="hd">
        <span>{t("build", { n: String(index + 1).padStart(2, "0") })}</span>
        <span className="st">
          {build.stepsLeft === 0 ? t("ready") : t("draft", { count: build.stepsLeft })}
        </span>
      </div>
      {build.hero ? (
        <div className="im">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={build.hero} alt={build.modelName} />
        </div>
      ) : null}
      <div className="bd">
        <h2>{build.modelName || t("unavailableBuild")}</h2>
        <div className="sp">
          <span>{t("rows.variant")}</span>
          <b>{build.variantName}</b>
        </div>
        {build.chosen.map((option) => (
          <div className="sp" key={option.id}>
            <span>{t(`groups.${groupKey(option.type)}`)}</span>
            <b>
              <OptionValue locale={locale} option={option} />
            </b>
          </div>
        ))}
        {build.adjusted ? <p>{t("adjustedBuild")}</p> : null}
        <div className="ft">
          <div className="t">
            <span className="lbl">{t("total")}</span>
            <b>
              <bdi dir="ltr" data-count>
                {money(build.total)}
              </bdi>
            </b>
          </div>
          <Link className="sq" href={build.href ?? fallbackHref}>
            <span>{t("resume")}</span>
            <span>
              <Arrow />
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}

"use client";

import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { useMoneyValue } from "@/components/money-provider";
import { hasKnownDifferences } from "@/lib/comparison";
import { formatDecimal, formatMoney, formatNumber } from "@/lib/format";
import type { Drivetrain } from "@/types/contract";

import styles from "./comparison.module.css";

export type ComparedModel = {
  id: string;
  name: string;
  hero: string;
  priceEgp: number | null;
  drivetrain: Drivetrain | null;
  powerKw: number | null;
  zeroTo100: number | null;
  seats: number | null;
  trunkL: number | null;
};

type RowKey = "price" | "engine" | "power" | "zeroTo100" | "seats" | "boot";
type Row = {
  key: RowKey;
  value: (model: ComparedModel) => string | number | null;
  format: (model: ComparedModel) => string | null;
};

export default function ModelTable({ models, locale }: { models: ComparedModel[]; locale: string }) {
  const { currency, rate } = useMoneyValue();
  const t = useTranslations("compareRail");
  const rows: Row[] = [
    {
      key: "price",
      value: (model) => model.priceEgp,
      format: (model) => model.priceEgp === null ? null : formatMoney(model.priceEgp, currency, locale, rate.egpPerUsd),
    },
    {
      key: "engine",
      value: (model) => model.drivetrain,
      format: (model) => model.drivetrain === null ? null : t(`drivetrain.${model.drivetrain}`),
    },
    {
      key: "power",
      value: (model) => model.powerKw,
      format: (model) => model.powerKw === null ? null : `${formatNumber(model.powerKw, locale)} ${t("units.power")}`,
    },
    {
      key: "zeroTo100",
      value: (model) => model.zeroTo100,
      format: (model) => model.zeroTo100 === null ? null : `${formatDecimal(model.zeroTo100, locale, 1)} ${t("units.zeroTo100")}`,
    },
    {
      key: "seats",
      value: (model) => model.seats,
      format: (model) => model.seats === null ? null : formatNumber(model.seats, locale),
    },
    {
      key: "boot",
      value: (model) => model.trunkL,
      format: (model) => model.trunkL === null ? null : `${formatNumber(model.trunkL, locale)} ${t("units.boot")}`,
    },
  ];

  return (
    <div className={styles.scroll} role="region" aria-label={t("modelTable")} tabIndex={0}>
      <table className={styles.table} style={{ "--model-columns": models.length } as CSSProperties}>
        <caption className="vh">{t("modelTable")}</caption>
        <colgroup>
          <col className={styles.labelColumn} />
          {models.map((model) => <col key={model.id} />)}
        </colgroup>
        <thead>
          <tr>
            <th scope="col" className={styles.label}>{t("specification")}</th>
            {models.map((model) => (
              <th scope="col" className={styles.heading} key={model.id}>
                <div className={styles.figure}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={model.hero} alt="" />
                </div>
                <bdi dir="ltr">{model.name}</bdi>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const differs = hasKnownDifferences(models.map(row.value));
            return (
              <tr key={row.key} data-differs={differs}>
                <th className={styles.label} scope="row">
                  {t(`rows.${row.key}`)}
                  {differs && <span className="vh"> {t("differs")}</span>}
                </th>
                {models.map((model) => {
                  const value = row.format(model);
                  return (
                    <td key={model.id}>
                      {value === null ? (
                        <span className={styles.unknown}>{t("notPublished")}</span>
                      ) : (
                        <bdi>{value}</bdi>
                      )}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

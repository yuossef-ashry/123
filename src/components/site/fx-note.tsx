"use client";

import { useTranslations } from "next-intl";

import { useMoneyValue } from "@/components/money-provider";

/**
 * The fallback state, printed where the prices are. Shown only when USD is chosen
 * and the rate is not live, so a demo figure is never read as today's rate.
 */
export function FxNote() {
  const { currency, rate } = useMoneyValue();
  const t = useTranslations("site.nav");
  if (currency !== "USD" || rate.source === "live") return null;
  return (
    <div className="fxnote" role="status">
      <b>{t("currencyFallbackLong")}</b> {t("fxFallbackLine", { rate: rate.egpPerUsd.toFixed(0) })}
    </div>
  );
}

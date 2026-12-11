"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useLocale } from "next-intl";

import type { Currency } from "@/lib/config";
import { formatMoney } from "@/lib/format";
import type { FxRate } from "@/lib/fx";

export interface MoneyValue {
  currency: Currency;
  rate: FxRate;
}

const MoneyCtx = createContext<MoneyValue | null>(null);

export function MoneyProvider({ value, children }: { value: MoneyValue; children: ReactNode }) {
  return <MoneyCtx.Provider value={value}>{children}</MoneyCtx.Provider>;
}

export function useMoneyValue(): MoneyValue {
  const value = useContext(MoneyCtx);
  if (!value) throw new Error("MoneyProvider is missing");
  return value;
}

/** Client-side money formatting that follows the header's currency choice and the live rate. */
export function useMoney() {
  const { currency, rate } = useMoneyValue();
  const locale = useLocale();
  return { currency, rate, money: (egp: number) => formatMoney(egp, currency, locale, rate.egpPerUsd) };
}

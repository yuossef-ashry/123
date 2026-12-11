import { cookies } from "next/headers";
import { cache } from "react";

import { CURRENCIES, CURRENCY_COOKIE, type Currency } from "./config";
import { fallbackRate, getRate, type FxRate } from "./fx";

export interface MoneyContext {
  currency: Currency;
  rate: FxRate;
}

/** Server only. The chosen currency lives in a cookie so the server and the client agree on first paint. */
export const getMoneyContext = cache(async (): Promise<MoneyContext> => {
  const jar = await cookies();
  const raw = jar.get(CURRENCY_COOKIE)?.value;
  const currency = CURRENCIES.includes(raw as Currency) ? (raw as Currency) : "EGP";
  return { currency, rate: currency === "USD" ? await getRate() : fallbackRate(null) };
});

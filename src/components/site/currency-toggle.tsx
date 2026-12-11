"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useTranslations } from "next-intl";

import { CURRENCIES, CURRENCY_COOKIE, type Currency } from "@/lib/config";
import { useMoneyValue } from "@/components/money-provider";

function rememberCurrency(currency: Currency) {
  const secure = window.location.protocol === "https:" ? "; secure" : "";
  document.cookie = `${CURRENCY_COOKIE}=${currency}; path=/; max-age=31536000; samesite=lax${secure}`;
}

/** The EGP/USD switch. The cookie is the source of truth so the server and the client agree. */
export function CurrencyToggle() {
  const t = useTranslations("site.nav");
  const { currency, rate } = useMoneyValue();
  const router = useRouter();
  const [pending, start] = useTransition();

  const pick = (next: Currency) => {
    if (next === currency) return;
    rememberCurrency(next);
    start(() => router.refresh());
  };

  const live = rate.source === "live";
  const note = live ? `${rate.egpPerUsd.toFixed(2)}` : t("currencyFallback");
  const title = live
    ? t("currencyLive", { rate: rate.egpPerUsd.toFixed(2) })
    : t("currencyFallbackLong");

  return (
    <div className="sig-currency" role="group" aria-label={t("currency")} aria-busy={pending}>
      <div className="sig-currency-options" dir="ltr">
        {CURRENCIES.map((code) => (
          <button
            key={code}
            type="button"
            onClick={() => pick(code)}
            aria-pressed={code === currency}
          >
            {code}
          </button>
        ))}
      </div>
      {currency === "USD" ? (
        <span className="sig-fx" title={title} data-live={live ? "true" : "false"}>
          <span className="vh">{title}</span>
          <span aria-hidden="true">{note}</span>
        </span>
      ) : null}
    </div>
  );
}

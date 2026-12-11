"use client";

import { useMoney } from "@/components/money-provider";

import { useTranslations } from "next-intl";
import Link from "next/link";
import { useId, useMemo, useState } from "react";

import { estimate, parseNumber, TERMS, type RateType } from "@/lib/finance";
import { formatDecimal } from "@/lib/format";

import s from "./finance.module.css";

export type CarOption = { id: string; marque: string; label: string; price: number };

export default function Calculator({
  locale,
  cars,
  initialId,
  priceAsOf,
}: {
  locale: string;
  cars: CarOption[];
  initialId: string;
  priceAsOf: string;
}) {
  const t = useTranslations("financePage");
  const uid = useId();
  const start = cars.find((c) => c.id === initialId);
  const [carId, setCarId] = useState(initialId);
  const [priceText, setPriceText] = useState(String(start?.price ?? ""));
  const [downPct, setDownPct] = useState(20);
  const [downText, setDownText] = useState("");
  const [downMode, setDownMode] = useState<"pct" | "egp">("pct");
  const [months, setMonths] = useState<number>(60);
  const [rateText, setRateText] = useState("22");
  const [type, setType] = useState<RateType>("reducing");

  const price = parseNumber(priceText);
  const rate = parseNumber(rateText);
  const priceOk = Number.isFinite(price) && price > 0;
  const rateOk = Number.isFinite(rate) && rate >= 0 && rate <= 60;

  const down = !priceOk
    ? 0
    : downMode === "pct"
      ? Math.round((price * downPct) / 100)
      : parseNumber(downText);
  const downOk = priceOk && Number.isFinite(down) && down >= 0 && down <= price;
  const shownPct = priceOk && downOk ? Math.round((down / price) * 1000) / 10 : downPct;

  const result = useMemo(
    () => (priceOk && downOk && rateOk ? estimate(price - down, rate, months, type) : null),
    [priceOk, downOk, rateOk, price, down, rate, months, type],
  );

  const { money } = useMoney();
  // Monthly is shown rounded to the pound, as banks quote it; total and interest
  // stay exact, so the last instalment absorbs the few pounds of rounding.
  const shown = result
    ? { monthly: Math.round(result.monthly), total: result.total, interest: result.interest }
    : null;
  const pickCar = (id: string) => {
    setCarId(id);
    const c = cars.find((x) => x.id === id);
    if (c) setPriceText(String(c.price));
  };

  return (
    <div className={s.layout}>
      <form className={s.form} onSubmit={(e) => e.preventDefault()} noValidate>
        <div className={s.field}>
          <label htmlFor={`${uid}-car`}>{t("car")}</label>
          <select id={`${uid}-car`} value={carId} onChange={(e) => pickCar(e.target.value)}>
            <option value="">{t("carPlaceholder")}</option>
            {["BMW", "MINI", "Rolls-Royce"].map((m) => (
              <optgroup key={m} label={m}>
                {cars
                  .filter((c) => c.marque === m)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </div>

        <div className={s.field}>
          <label htmlFor={`${uid}-price`}>{t("price")}</label>
          <input
            id={`${uid}-price`}
            type="text"
            inputMode="numeric"
            dir="ltr"
            value={priceText}
            onChange={(e) => setPriceText(e.target.value)}
            aria-invalid={!priceOk || undefined}
            aria-describedby={`${uid}-price-note${!priceOk ? ` ${uid}-price-err` : ""}`}
          />
          <p id={`${uid}-price-note`} className={s.hint}>
            {t("priceNote")} {priceAsOf}.
          </p>
          {!priceOk ? (
            <p id={`${uid}-price-err`} className={s.error}>
              <span aria-hidden="true">✕ </span>
              {t("errors.price")}
            </p>
          ) : null}
        </div>

        <fieldset className={s.group}>
          <legend>{t("down")}</legend>
          <div className={s.pair}>
            <div className={s.field}>
              <label htmlFor={`${uid}-pct`}>{t("downPct")}</label>
              <input
                id={`${uid}-pct`}
                type="text"
                inputMode="decimal"
                dir="ltr"
                value={downMode === "pct" ? String(downPct) : formatDecimal(shownPct, "en", 1)}
                onChange={(e) => {
                  const v = parseNumber(e.target.value);
                  setDownMode("pct");
                  setDownPct(Number.isFinite(v) ? Math.min(Math.max(v, 0), 100) : 0);
                }}
              />
            </div>
            <div className={s.field}>
              <label htmlFor={`${uid}-egp`}>{t("downEgp")}</label>
              <input
                id={`${uid}-egp`}
                type="text"
                inputMode="numeric"
                dir="ltr"
                value={downMode === "egp" ? downText : priceOk ? String(down) : ""}
                onChange={(e) => {
                  setDownMode("egp");
                  setDownText(e.target.value);
                }}
                aria-invalid={(priceOk && !downOk) || undefined}
                aria-describedby={priceOk && !downOk ? `${uid}-down-err` : undefined}
              />
            </div>
          </div>
          <input
            className={s.range}
            type="range"
            min={0}
            max={80}
            step={5}
            dir={locale === "ar" ? "rtl" : "ltr"}
            aria-label={t("downPct")}
            value={Math.min(80, Math.round(shownPct / 5) * 5)}
            onChange={(e) => {
              setDownMode("pct");
              setDownPct(Number(e.target.value));
            }}
          />
          {priceOk && !downOk ? (
            <p id={`${uid}-down-err`} className={s.error}>
              <span aria-hidden="true">✕ </span>
              {t("errors.down")}
            </p>
          ) : null}
        </fieldset>

        <fieldset className={s.group}>
          <legend>{t("term")}</legend>
          <div className={s.chips} role="radiogroup" aria-label={t("term")}>
            {TERMS.map((n) => (
              <label key={n} className={s.chip} data-on={months === n ? "true" : "false"}>
                <input
                  type="radio"
                  name={`${uid}-term`}
                  checked={months === n}
                  onChange={() => setMonths(n)}
                />
                <span aria-hidden="true" className={s.chipTick}>
                  ✓
                </span>
                <bdi dir="ltr">{n}</bdi>
              </label>
            ))}
          </div>
          <p className={s.hint}>{t("months", { n: months })}</p>
        </fieldset>

        <div className={s.field}>
          <label htmlFor={`${uid}-rate`}>{t("rate")}</label>
          <input
            id={`${uid}-rate`}
            type="text"
            inputMode="decimal"
            dir="ltr"
            value={rateText}
            onChange={(e) => setRateText(e.target.value)}
            aria-invalid={!rateOk || undefined}
            aria-describedby={`${uid}-rate-note${!rateOk ? ` ${uid}-rate-err` : ""}`}
          />
          <p id={`${uid}-rate-note`} className={s.hint}>
            {t("rateNote")}
          </p>
          {!rateOk ? (
            <p id={`${uid}-rate-err`} className={s.error}>
              <span aria-hidden="true">✕ </span>
              {t("errors.rate")}
            </p>
          ) : null}
        </div>

        <fieldset className={s.group}>
          <legend>{t("method")}</legend>
          <div className={s.methods} role="radiogroup" aria-label={t("method")}>
            {(["reducing", "flat"] as const).map((k) => (
              <label key={k} className={s.method} data-on={type === k ? "true" : "false"}>
                <input
                  type="radio"
                  name={`${uid}-type`}
                  checked={type === k}
                  onChange={() => setType(k)}
                />
                <span aria-hidden="true" className={s.chipTick}>
                  ✓
                </span>
                <span className={s.methodName}>{t(k)}</span>
                <span className={s.methodNote}>{t(`${k}Note`)}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </form>

      <aside className={s.result} aria-live="polite">
        <p className={s.resultLabel}>{t("result")}</p>
        {result ? (
          <>
            <p className={s.monthly}>
              <bdi dir="ltr">{money(shown!.monthly)}</bdi>
            </p>
            <p className={s.perMonth}>{t("perMonth", { n: months })}</p>
            <dl className={s.rows}>
              <div>
                <dt>{t("paidUpfront")}</dt>
                <dd>
                  <bdi dir="ltr">{money(down)}</bdi>
                </dd>
              </div>
              <div>
                <dt>{t("loan")}</dt>
                <dd>
                  <bdi dir="ltr">{money(result.loan)}</bdi>
                </dd>
              </div>
              <div>
                <dt>{t("interest")}</dt>
                <dd>
                  <bdi dir="ltr">{money(shown!.interest)}</bdi>
                </dd>
              </div>
              <div>
                <dt>{t("total")}</dt>
                <dd>
                  <bdi dir="ltr">{money(shown!.total)}</bdi>
                </dd>
              </div>
            </dl>
          </>
        ) : (
          <p className={s.empty}>{t("empty")}</p>
        )}
        <p className={s.excluded}>{t("excluded")}</p>
        <p className={s.excluded}>{t("estimate")}</p>
        <Link href={`/${locale}/test-drive${carId ? "?type=offer" : ""}`} className={s.cta}>
          {t("cta")}
        </Link>
      </aside>
    </div>
  );
}

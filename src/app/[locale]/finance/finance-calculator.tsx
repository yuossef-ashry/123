"use client";

import { useMoney } from "@/components/money-provider";

import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

import { estimate, TERMS } from "@/lib/finance";

export type FinanceModel = { id: string; name: string; variantIds: string[] };
export type FinanceVariant = { id: string; modelId: string; name: string; priceEgp: number };

const DEPOSITS = [10, 20, 30, 40] as const;

/** Any model, any trim, any deposit step, any term. Arithmetic only, no rate is ever shown. */
export default function FinanceCalculator({
  models,
  variants,
  initialVariantId,
}: {
  models: FinanceModel[];
  variants: FinanceVariant[];
  initialVariantId: string;
}) {
  const t = useTranslations("financeRail");
  const params = useSearchParams();
  const variantId = params.get("variant");
  const depositPct = DEPOSITS.find((pct) => String(pct) === params.get("deposit")) ?? 20;
  const term = TERMS.find((months) => String(months) === params.get("term")) ?? 60;

  const priced = models.filter((model) => variants.some((variant) => variant.modelId === model.id));
  const current = variants.find((v) => v.id === variantId)
    ?? variants.find((v) => v.id === initialVariantId)
    ?? variants[0];
  const currentModel = priced.find((m) => m.id === current?.modelId) ?? priced[0];
  const modelVariants = variants.filter((v) => v.modelId === currentModel?.id);

  const price = current?.priceEgp ?? 0;
  const deposit = Math.round((price * depositPct) / 100);
  const loan = price - deposit;
  const rows = TERMS.map((months) => {
    const { monthly } = estimate(loan, 0, months, "reducing");
    return { months, total: loan, monthly: Math.round(monthly) };
  });
  const chosen = rows[TERMS.indexOf(term)];
  const { money } = useMoney();
  function update(key: "variant" | "deposit" | "term", value: string | number) {
    const url = new URL(window.location.href);
    url.searchParams.set(key, String(value));
    window.history.replaceState(null, "", url);
  }

  function pickModel(id: string) {
    const entry = variants.filter((variant) => variant.modelId === id)
      .reduce<FinanceVariant | undefined>((lowest, variant) =>
        !lowest || variant.priceEgp < lowest.priceEgp ? variant : lowest, undefined);
    if (entry) update("variant", entry.id);
  }

  return (
    <div className="fingrid">
      <div className="finl" data-reveal>
        <div className="finpick">
          <label>
            <span>{t("pickModel")}</span>
            <select value={currentModel?.id ?? ""} onChange={(e) => pickModel(e.target.value)}>
              {priced.map((model) => (
                <option key={model.id} value={model.id}>
                  {model.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>{t("pickVariant")}</span>
            <select value={current?.id ?? ""} onChange={(e) => update("variant", e.target.value)}>
              {modelVariants.map((variant) => (
                <option key={variant.id} value={variant.id}>
                  {variant.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div>
          <span className="lbl">
            {currentModel?.name} · {current?.name}
          </span>
          <div className="amt">
            <bdi dir="ltr">{money(price)}</bdi>
          </div>
          <div className="dep" role="group" aria-label={t("deposit")}>
            {DEPOSITS.map((pct) => (
              <button
                type="button"
                className={pct === depositPct ? "on" : undefined}
                aria-pressed={pct === depositPct}
                key={pct}
                onClick={() => update("deposit", pct)}
              >
                {pct}%
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="lbl" style={{ marginBottom: 8 }}>
            {t("depositLine", { pct: depositPct, amount: money(deposit) })}
          </div>
          <div
            style={{
              fontSize: 44,
              fontWeight: 800,
              letterSpacing: "-.03em",
              lineHeight: 1,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            <bdi dir="ltr">{money(chosen.monthly)}</bdi>
            <span style={{ fontSize: 16, fontWeight: 700, letterSpacing: 0 }}>{t("perMonth")}</span>
          </div>
          <div className="lbl" style={{ marginTop: 8 }}>
            {t("termLine", { months: chosen.months })}
          </div>
          <div className="note2">{t("note")}</div>
        </div>
      </div>

      <div className="finr" data-reveal style={{ ["--i" as string]: "1" }}>
        <div className="hd">
          <span>{t("headTerm")}</span>
          <span>{t("headTotal")}</span>
          <span style={{ textAlign: "end" }}>{t("headMonthly")}</span>
        </div>
        {rows.map((row) => (
          <button
            type="button"
            className={`frow${row.months === chosen.months ? " on" : ""}`}
            key={row.months}
            aria-pressed={row.months === chosen.months}
            onClick={() => update("term", row.months)}
          >
            <span className="tm">{t("months", { months: row.months })}</span>
            <span style={{ fontVariantNumeric: "tabular-nums" }}>
              <bdi dir="ltr">{money(row.total)}</bdi>
            </span>
            <span className="mo">
              <bdi dir="ltr">{money(row.monthly)}</bdi>
            </span>
          </button>
        ))}
        <div className="ft">
          {t("foot", { model: currentModel?.name ?? "", variant: current?.name ?? "", pct: depositPct })}
        </div>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { Arrow } from "@/components/site/arrow";
import { modelComparisonHref } from "@/lib/comparison";
import { COMPARE_MAX } from "@/lib/config";
import { useAppDispatch, useAppSelector } from "@/stores/hooks";
import { clearCompareModels, toggleCompareModel } from "@/stores/slices";

const picked = (state: { compareModels: { modelIds: string[] } }) => state.compareModels.modelIds;

/** The tick on a row of the models index: it compares models, not builds. */
export function CompareTick({
  modelId,
  name,
  label,
}: {
  modelId: string;
  name: string;
  label?: string;
}) {
  const t = useTranslations("compareRail");
  const dispatch = useAppDispatch();
  const ids = useAppSelector(picked);
  const on = ids.includes(modelId);
  const full = ids.length >= COMPARE_MAX && !on;

  return (
    <button
      type="button"
      className="tick"
      aria-pressed={on}
      aria-label={t(on ? "tickOff" : "tickOn", { name })}
      disabled={full}
      onClick={() => dispatch(toggleCompareModel(modelId))}
    >
      <i className="box" aria-hidden="true">
        {on ? (
          "✓"
        ) : (
          <svg viewBox="0 0 14 14" width="13" height="13" focusable="false">
            <rect
              x="1.3"
              y="2.3"
              width="4.2"
              height="9.4"
              rx=".6"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
            />
            <rect
              x="8.5"
              y="2.3"
              width="4.2"
              height="9.4"
              rx=".6"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
            />
          </svg>
        )}
      </i>
      {label ? <span className="ticktext">{label}</span> : null}
    </button>
  );
}

/** The bar that appears once something is ticked. */
export function CompareBar({ locale, names }: { locale: string; names: Record<string, string> }) {
  const t = useTranslations("compareRail");
  const dispatch = useAppDispatch();
  const ids = useAppSelector(picked);
  if (ids.length === 0) return null;

  const href = modelComparisonHref(locale, ids);
  return (
    <div className="rstrip cmprbar">
      <b>{ids.map((id) => names[id] ?? id).join("  ·  ")}</b>
      <div className="cmprbar-actions">
        <button type="button" className="link" onClick={() => dispatch(clearCompareModels())}>
          {t("clear")}
        </button>
        {ids.length >= 2 ? (
          <Link className="sq" href={href}>
            <span>{t("compareModels")}</span>
            <span>
              <Arrow />
            </span>
          </Link>
        ) : (
          <span className="cmprbar-hint">{t("needTwo")}</span>
        )}
      </div>
    </div>
  );
}

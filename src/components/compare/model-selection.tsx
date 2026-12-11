"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { modelComparisonHref } from "@/lib/comparison";
import { COMPARE_MAX } from "@/lib/config";
import { useAppDispatch, useAppSelector } from "@/stores/hooks";
import { setCompareModels } from "@/stores/slices";

import ModelTable, { type ComparedModel } from "./model-table";
import styles from "./comparison.module.css";

export default function ModelSelection({
  catalogue,
  selectedIds,
  locale,
}: {
  catalogue: ComparedModel[];
  selectedIds: string[];
  locale: string;
}) {
  const t = useTranslations("compareRail");
  const router = useRouter();
  const dispatch = useAppDispatch();
  const storedIds = useAppSelector((state) => state.compareModels.modelIds);
  const rehydrated = useAppSelector((state) => state._persist?.rehydrated);
  const [pending, startTransition] = useTransition();
  const [candidate, setCandidate] = useState("");
  const picker = useRef<HTMLSelectElement>(null);
  const returnFocus = useRef(false);

  const byId = new Map(catalogue.map((model) => [model.id, model]));
  const selected = selectedIds.flatMap((id) => {
    const model = byId.get(id);
    return model ? [model] : [];
  });
  const available = catalogue.filter((model) => !selectedIds.includes(model.id));
  const isFull = selected.length >= COMPARE_MAX;
  const canAdd = !isFull && available.some((model) => model.id === candidate);

  // A shared URL owns the comparison. Mirror it after persistence is ready so
  // returning to the catalogue shows the same picks, including after a clear.
  useEffect(() => {
    if (rehydrated && storedIds.join(",") !== selectedIds.join(",")) {
      dispatch(setCompareModels(selectedIds));
    }
    if (!pending && returnFocus.current) {
      returnFocus.current = false;
      picker.current?.focus();
    }
  }, [dispatch, pending, rehydrated, selectedIds, storedIds]);

  function update(ids: string[], focusPicker = false) {
    returnFocus.current = focusPicker;
    startTransition(() => router.replace(modelComparisonHref(locale, ids), { scroll: false }));
  }

  return (
    <>
      <div className={styles.controls} aria-busy={pending}>
        <div className={styles.selection}>
          <p role="status">{t("modelSelectionCount", { count: selected.length })}</p>
          {selected.length > 0 && (
            <ul>
              {selected.map((model) => (
                <li key={model.id}>
                  <bdi dir="ltr">{model.name}</bdi>
                  <button
                    type="button"
                    disabled={pending}
                    aria-label={t("removeChip", { name: model.name })}
                    onClick={() => update(selectedIds.filter((id) => id !== model.id), true)}
                  >
                    <span aria-hidden="true">×</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className={styles.actions}>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (!canAdd || pending) return;
              update([...selectedIds, candidate]);
              setCandidate("");
            }}
          >
            <select
              ref={picker}
              aria-label={t("pickLabel")}
              disabled={pending || isFull || !available.length}
              value={candidate}
              onChange={(event) => setCandidate(event.target.value)}
            >
              <option value="">{t("pickLabel")}</option>
              {available.map((model) => (
                <option key={model.id} value={model.id}>{model.name}</option>
              ))}
            </select>
            <button type="submit" disabled={pending || !canAdd}>{t("pickCta")}</button>
          </form>
          <button type="button" disabled={pending || !selected.length} onClick={() => update([], true)}>
            {t("clear")}
          </button>
        </div>
      </div>
      {selected.length >= 2 ? (
        <>
          <p className={styles.scrollHint}>{t("scrollColumns")}</p>
          <ModelTable models={selected} locale={locale} />
        </>
      ) : (
        <p className={styles.empty}>{selected.length ? t("needTwo") : t("emptyPick")}</p>
      )}
      <div className="mfoot">
        {t("modelNote")} <Link href={`/${locale}/compare`}>{t("savedTable")}</Link>
      </div>
    </>
  );
}

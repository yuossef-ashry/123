"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import {
  EMPTY_FILTERS,
  MARQUE_ORDER,
  activeFilterCount,
  toSearchParams,
  type BodyBucket,
  type Filters as FilterState,
  type Powertrain,
  type SortKey,
} from "@/lib/catalogue";
import type { BrandId } from "@/types/contract";
import styles from "./rows.module.css";

export type FilterLabels = {
  all: string;
  marques: Record<BrandId, string>;
  bodies: Partial<Record<BodyBucket, string>>;
  powertrains: Partial<Record<Powertrain, string>>;
  search: string;
  searchLabel: string;
  sortLabel: string;
  sorts: Record<SortKey, string>;
  reset: string;
  viewLabel: string;
  viewRail: string;
  viewGrid: string;
};

export type FilterCounts = Record<BrandId | BodyBucket | Powertrain, number> & { total: number };

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

/** One row of chips plus the toolbar: search, order, reset and the layout switch. */
export default function Filters({
  filters,
  labels,
  counts,
  view,
}: {
  filters: FilterState;
  labels: FilterLabels;
  counts: FilterCounts;
  view: "rail" | "grid";
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const [query, setQuery] = useState(filters.q);
  const [submittedQuery, setSubmittedQuery] = useState(filters.q);

  if (submittedQuery !== filters.q) {
    setSubmittedQuery(filters.q);
    setQuery(filters.q);
  }

  function go(next: FilterState, nextView: "rail" | "grid" = view) {
    const qs = toSearchParams(next);
    const params = new URLSearchParams(qs);
    if (nextView === "grid") params.set("view", "grid");
    const search = params.toString();
    startTransition(() => router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false }));
  }

  const none = activeFilterCount(filters) === 0;
  const chips: { key: string; label: string; count: number; on: boolean; next: FilterState }[] = [
    {
      key: "all",
      label: labels.all,
      count: counts.total,
      on: none,
      next: { ...EMPTY_FILTERS, sort: filters.sort },
    },
    ...MARQUE_ORDER.map((m) => ({
      key: m,
      label: labels.marques[m],
      count: counts[m],
      on: filters.marque.includes(m),
      next: { ...filters, marque: toggle(filters.marque, m) },
    })),
    ...(Object.entries(labels.bodies) as [BodyBucket, string][]).map(([b, label]) => ({
      key: b,
      label,
      count: counts[b],
      on: filters.body.includes(b),
      next: { ...filters, body: toggle(filters.body, b) },
    })),
    ...(Object.entries(labels.powertrains) as [Powertrain, string][]).map(([p, label]) => ({
      key: p,
      label,
      count: counts[p],
      on: filters.powertrain.includes(p),
      next: { ...filters, powertrain: toggle(filters.powertrain, p) },
    })),
  ];

  return (
    <>
      <div className={`ftools ${styles.toolbar}`} aria-busy={pending}>
        <form
          className="fsearch"
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            go({ ...filters, q: query.trim() });
          }}
        >
          <input
            type="search"
            value={query}
            aria-label={labels.searchLabel}
            placeholder={labels.search}
            onChange={(event) => setQuery(event.target.value)}
          />
          <button type="submit" aria-label={labels.searchLabel}>
            ⌕
          </button>
        </form>

        <label className="fsort">
          <span>{labels.sortLabel}</span>
          <select
            value={filters.sort}
            onChange={(event) => go({ ...filters, sort: event.target.value as SortKey })}
          >
            <option value="showroom">{labels.sorts.showroom}</option>
            <option value="price-asc">{labels.sorts["price-asc"]}</option>
            <option value="price-desc">{labels.sorts["price-desc"]}</option>
          </select>
        </label>

        <div className="fview" role="group" aria-label={labels.viewLabel}>
          <button
            type="button"
            aria-pressed={view === "rail"}
            className={view === "rail" ? "on" : undefined}
            onClick={() => go(filters, "rail")}
          >
            {labels.viewRail}
          </button>
          <button
            type="button"
            aria-pressed={view === "grid"}
            className={view === "grid" ? "on" : undefined}
            onClick={() => go(filters, "grid")}
          >
            {labels.viewGrid}
          </button>
        </div>

        <button
          type="button"
          className="freset"
          disabled={none && !query && filters.sort === "showroom" && view === "rail"}
          onClick={() => {
            setQuery("");
            go(EMPTY_FILTERS, "rail");
          }}
        >
          {labels.reset}
        </button>
      </div>

      <div className={`filters ${styles.filterChips}`} data-pending={pending ? "true" : "false"}>
        {chips.map((c) => (
          <button
            key={c.key}
            type="button"
            className={c.on ? "on" : undefined}
            aria-pressed={c.on}
            onClick={() => {
              if (c.key === "all") setQuery("");
              go(c.next);
            }}
          >
            {c.label} {c.count}
          </button>
        ))}
      </div>
    </>
  );
}

/**
 * The EGP/USD rate, read on the server from a public, key-free endpoint.
 *
 * Rules from the owner:
 * - the fetch happens on the server only, so no key or endpoint reaches the bundle;
 * - the value is reused for four hours;
 * - when the fetch fails, or when the rate it returns is past its own next-update
 *   window, the site falls back to the fixed demo rate and says so. A fallback is
 *   never presented as a live rate.
 */
import { DEMO_EGP_PER_USD } from "./config";

export const FX_SOURCE = "https://open.er-api.com/v6/latest/USD";
export const FX_REVALIDATE_SECONDS = 4 * 60 * 60;

export type FxSource = "live" | "fallback";

export interface FxRate {
  egpPerUsd: number;
  source: FxSource;
  /** When the provider last updated its figure, ISO, or null when unknown. */
  fetchedAt: string | null;
  /** When the provider says the figure will next change, ISO, or null when unknown. */
  nextUpdateAt: string | null;
  /** Why the demo rate is showing. Null while the rate is live. */
  reason: "unreachable" | "no-rate" | "stale" | "http" | null;
}

interface ApiBody {
  result?: unknown;
  rates?: Record<string, unknown>;
  time_last_update_unix?: unknown;
  time_next_update_unix?: unknown;
}

export function fallbackRate(reason: FxRate["reason"]): FxRate {
  return { egpPerUsd: DEMO_EGP_PER_USD, source: "fallback", fetchedAt: null, nextUpdateAt: null, reason };
}

const iso = (unix: unknown): string | null =>
  typeof unix === "number" && Number.isFinite(unix) && unix > 0 ? new Date(unix * 1000).toISOString() : null;

/**
 * Pure: turns the provider's JSON into the rate the site shows, or into an honest
 * fallback. `now` is milliseconds since the epoch.
 */
export function parseRate(body: unknown, now: number): FxRate {
  if (typeof body !== "object" || body === null) return fallbackRate("no-rate");
  const api = body as ApiBody;
  if (api.result !== "success") return fallbackRate("no-rate");
  const egp = api.rates?.EGP;
  if (typeof egp !== "number" || !Number.isFinite(egp) || egp <= 0) return fallbackRate("no-rate");

  const nextUpdateAt = iso(api.time_next_update_unix);
  const next = api.time_next_update_unix;
  // Past its own next-update window: the provider has not refreshed, so this is not a current rate.
  if (typeof next === "number" && Number.isFinite(next) && now > next * 1000) {
    return { ...fallbackRate("stale"), fetchedAt: iso(api.time_last_update_unix) };
  }

  return {
    egpPerUsd: egp,
    source: "live",
    fetchedAt: iso(api.time_last_update_unix),
    nextUpdateAt,
    reason: null,
  };
}

/** Server only. Never called from a client component. */
export async function getRate(): Promise<FxRate> {
  try {
    const res = await fetch(FX_SOURCE, {
      next: { revalidate: FX_REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return fallbackRate("http");
    return parseRate(await res.json(), Date.now());
  } catch {
    return fallbackRate("unreachable");
  }
}

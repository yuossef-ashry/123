import { z } from "zod";

import { OPEN_DAYS, SHOWROOM_TZ } from "./config";

export const REQUEST_TYPES = ["drive", "offer"] as const;
export type RequestType = (typeof REQUEST_TYPES)[number];

/** Egyptian mobile: 01x xxxx xxxx, optionally with +20 or 0020. Landlines are not accepted. */
const EG_MOBILE = /^(?:\+20|0020|20)?0?1[0125]\d{8}$/;

export function normalisePhone(raw: string): string {
  return raw
    .replace(/[\u0660-\u0669]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[\u06f0-\u06f9]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[\s\-().]/g, "");
}

/** Error messages are translation keys under requestPage.errors, not display text. */
export function buildRequestSchema(modelIds: string[], showroomIds: string[], dates: string[]) {
  return z
    .object({
      type: z.enum(REQUEST_TYPES),
      modelId: z.string().refine((v) => modelIds.includes(v), "model"),
      name: z.string().trim().min(2, "name"),
      phone: z.string().refine((v) => EG_MOBILE.test(normalisePhone(v)), "phone"),
      showroomId: z.string().refine((v) => showroomIds.includes(v), "showroom"),
      date: z.string().refine((v) => dates.includes(v), "date"),
      consent: z.boolean().refine((v) => v === true, "consent"),
    });
}

export type RequestValues = z.infer<ReturnType<typeof buildRequestSchema>>;

export type DayOption = { value: string; weekday: number };

/** The next `count` open days after today, in Cairo time. */
export function nextOpenDays(count: number, now = new Date()): DayOption[] {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: SHOWROOM_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  const cursor = new Date(`${parts}T12:00:00Z`);
  const out: DayOption[] = [];
  while (out.length < count) {
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    const wd = cursor.getUTCDay();
    if ((OPEN_DAYS as readonly number[]).includes(wd)) {
      out.push({ value: cursor.toISOString().slice(0, 10), weekday: wd });
    }
  }
  return out;
}

export function makeReference(type: RequestType): string {
  const digits = Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => b % 10).join("");
  return `PM-${type === "drive" ? "TD" : "OF"}-${digits}`;
}

export const REQUESTS_KEY = "pharos:requests:v1";

/**
 * What a demo history actually needs. Personal data (name, phone) is never
 * written to disk: the confirmation screen keeps it in memory only.
 */
export type StoredRequest = {
  reference: string;
  type: RequestType;
  modelId: string;
  showroomId: string;
  date: string;
  at: string;
};

/** Keeps only whitelisted fields; also scrubs records written by older builds. */
export function toStoredRequest(raw: Record<string, unknown>): StoredRequest | null {
  const reference = typeof raw.reference === "string" ? raw.reference : "";
  const at = typeof raw.at === "string" ? raw.at : "";
  if (!reference || !at) return null;
  const str = (key: keyof StoredRequest) =>
    typeof raw[key] === "string" ? (raw[key] as string) : "";
  const type = str("type");
  return {
    reference,
    at,
    type: type === "offer" ? "offer" : "drive",
    modelId: str("modelId"),
    showroomId: str("showroomId"),
    date: str("date"),
  };
}

export function readStoredRequests(): StoredRequest[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(REQUESTS_KEY) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.map(toStoredRequest).filter((r): r is StoredRequest => Boolean(r));
  } catch {
    return [];
  }
}

/** Rewrites the stored list with whitelisted fields only. Returns the clean list. */
export function writeStoredRequests(list: StoredRequest[]): StoredRequest[] {
  const clean = list.map(toStoredRequest).filter((r): r is StoredRequest => Boolean(r));
  try {
    localStorage.setItem(REQUESTS_KEY, JSON.stringify(clean));
  } catch {
    /* private mode: nothing is stored, the confirmation still shows */
  }
  return clean;
}

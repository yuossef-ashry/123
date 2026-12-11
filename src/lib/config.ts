/** Demo constants. Not real rates, not real money. */
export const DEMO_EGP_PER_USD = 50;

/** Cookie that holds the chosen display currency, so the server and the client agree on first paint. */
export const CURRENCY_COOKIE = "pharos-currency";

export const CURRENCIES = ["EGP", "USD"] as const;
export type Currency = (typeof CURRENCIES)[number];

export const COMPARE_MAX = 3;

/** Date the demo prices were last set. Shown beside every price as "price as of". */
export const PRICE_AS_OF = "2026-12-05";

/** Concept showroom contact. Fictional: digits only, no real person or business is behind it. */
export const CONCEPT_WHATSAPP = "200000000001";

/** Showrooms open Sunday to Thursday, 09:00 to 21:00 Cairo time. Closed Friday and Saturday. */
export const OPEN_DAYS = [0, 1, 2, 3, 4] as const; // getDay(): 0 = Sunday
export const OPEN_HOUR = 9;
export const CLOSE_HOUR = 21;
export const SHOWROOM_TZ = "Africa/Cairo";

# FOUNDATION (frozen at Step 1)

Name: PHAROS MOTORS (locked). Concept project: a fictional BMW Group importer in Egypt. Not affiliated with BMW Group, MINI or Rolls-Royce. No real payments, and no payment form anywhere: checkout is a reservation button that returns a confirmation number. Fictional showrooms.

## 1. Stack

Next.js (app router) + TypeScript strict + Tailwind CSS + next-intl + Redux Toolkit + react-redux + redux-persist + GSAP and @gsap/react (motion, section 11) + React Hook Form + Zod. Framer Motion was the step 1 choice; it was removed on Dec 5 2026 in favour of GSAP, at his request, after he sent the official GreenSock agent skills. One animation library, not two. Deploy: Cloudflare Pages (as his other sites); adapter work (e.g. OpenNext) is part of step 12.

## 2. Folder structure

```
/docs            FOUNDATION.md, STEPS.md, INVENTORY.md, MOTION.md
/data/seed       brands.json, models.json, variants.json, options.json, accessories.json, dealers.json
/messages        en.json, ar.json
/scripts         validate-data.ts, build-seed.ts
/src/app/[locale]/            home, brands/[brand], cars, cars/[brand]/[model], configure/[variant],
                              compare, finance, test-drive, dealers, cart, checkout, account, wishlist
/src/app/api/                 brands, models, variants, options, accessories, dealers, orders  (route handlers)
/src/components/ui|layout|cars|configurator|checkout
/src/lib/data (client.ts)     the ONLY place that fetches data
/src/lib/pricing.ts           price, monthly payment (pure, tested)
/src/lib/format.ts            money, units, numbers by locale
/src/lib/config.ts            demo constants (e.g. fixed EGP/USD rate)
/src/stores                   Redux Toolkit: slices.ts, index.ts (store + persist), hooks.ts
/src/themes                   tokens.css (base, bmw, rolls-royce, mini)
/src/lib/motion               gsap.ts (the only GSAP entry point), media.ts (reduced motion)
/src/components/motion        Reveal, SplitHeading, Parallax, CountUp, ScrollProgress, route fade, motion provider
/src/types                    contract.ts
```

Rule: pages and components call lib/data/client.ts only. Swapping seed JSON for a real API or database means changing that one file.

## 3. Where data lives

Seed JSON in the repo, validated by script, served by our own /api route handlers. This is "the API" for now. Later it can point to a database or an outside API. Note: BMW Group does not provide an open public spec API that I found, so specs are collected from official sites into the seed. Check this with him before promising a live feed.

The contract and seed structure cover the FULL catalogue (all BMW, MINI and Rolls-Royce model families, see docs/INVENTORY.md) from day one. We seed ~15 models first (5 per brand). Adding the rest later is data-only: no type, route or UI changes.

## 4. Data contract (src/types/contract.ts)

```ts
type BrandId = "bmw" | "mini" | "rolls-royce";
type Body =
  "suv" | "saloon" | "touring" | "coupe" | "gran-coupe" | "convertible" | "hatch" | "roadster";
type Drivetrain = "petrol" | "diesel" | "plug-in-hybrid" | "mild-hybrid" | "electric";
type LocalText = { en: string; ar: string };

interface Brand {
  id: BrandId;
  name: string;
  slug: string;
  theme: BrandId;
  tagline: LocalText;
  logoText: string;
}
interface Model {
  id: string;
  brandId: BrandId;
  slug: string;
  name: string;
  series: string;
  body: Body;
  isPerformance: boolean; // M, JCW, Black Badge
  tagline: LocalText;
  hero: string;
  gallery: string[];
  sourceUrl: string; // official page this was collected from
  variantIds: string[];
}
interface Variant {
  id: string;
  modelId: string;
  name: string;
  drivetrain: Drivetrain;
  year: number;
  priceEgp: number; // integer, demo price
  powerHp: number;
  powerKw: number;
  torqueNm: number;
  zeroTo100: number;
  topSpeedKmh: number;
  rangeKm?: number;
  consumption?: number;
  co2?: number;
  transmission: string;
  drive: "rwd" | "fwd" | "awd";
  seats: number;
  lengthMm: number;
  widthMm: number;
  heightMm: number;
  trunkL: number;
  weightKg: number;
}
interface Option {
  id: string;
  variantId: string;
  type: "colour" | "wheels" | "interior" | "package";
  name: LocalText;
  priceEgp: number;
  image?: string;
  swatch?: string;
}
interface Accessory {
  id: string;
  name: LocalText;
  priceEgp: number;
  image: string;
  modelIds: string[];
}
interface CartLine {
  variantId: string;
  optionIds: string[];
  accessoryIds: string[];
  qty: number;
}
interface Order {
  id: string;
  lines: CartLine[];
  totalEgp: number;
  status: "reserved" | "confirmed" | "ready";
  createdAt: string;
}
interface Dealer {
  id: string;
  name: LocalText;
  city: LocalText;
  address: LocalText;
  phone: string;
  lat: number;
  lng: number;
} // fictional
```

Rules: money is an integer; every Model has a sourceUrl; specs live on Variant; missing spec is null, never guessed; both languages for every user-facing text (LocalText) from the very first seed record. Order carries no deposit or payment fields: a reservation is free and confirmed by an order number.

## 5. Theming per brand

One set of components. Root element gets data-brand="bmw|rolls-royce|mini". Tokens in CSS variables: --bg, --surface, --border, --text, --muted, --accent, --accent-contrast, --font-display, --radius. Tailwind maps to these variables. No hex colours in components.
Base: bg #0B0D10, surface #14181D, border #2A2F36, text #F2F4F7, muted #9AA3AE.
BMW: accent electric blue #2F7DFF, small M-stripe divider. Rolls-Royce: deep aubergine/black, gold #C8A96A, wide-tracked capitals. MINI: lighter off-white background, black text, bright accent, pill buttons.

## 6. i18n and RTL

next-intl with a [locale] segment (en, ar). html lang and dir set from locale. Use logical Tailwind classes only (ms-, me-, ps-, pe-, start-, end-), never left/right. Arabic font: IBM Plex Sans Arabic or Noto Sans Arabic. Numbers: Latin digits in both languages for specs and prices (consistent with car sites). Units metric (hp, kW, Nm, km/h, 0-100). Currency EGP main, USD toggle with a fixed demo rate stored in src/lib/config.ts. Car names and model codes stay in Latin script.

## 7. State

Server data: fetched in server components through lib/data/client.ts. Filters and search: URL search params (shareable, no state bugs). Configurator selection: URL-driven too, so a configured car has a share link. Client state: Redux Toolkit slices persisted with redux-persist (SSR-safe storage, PersistGate in one client Providers component) for cart, wishlist, compare (max 3), configurator draft, recently viewed. Price logic only in lib/pricing.ts with unit tests.

## 8. Rules that stop rework

1. Types first, then seed, then UI.
2. No component reads JSON or hard-codes colours or text.
3. Every user-facing string is in messages/en.json and ar.json, in both languages from the start.
4. A step ends only when its check passes. Finished steps are not reopened.

## 9. Concept disclaimer (agreed, EN + AR)

EN: "Pharos Motors is a concept project built for a portfolio. It is not affiliated with, endorsed by, or connected to BMW AG, BMW Group, MINI or Rolls-Royce Motor Cars. All prices, showrooms, configurations and orders are fictional. No payment is taken or requested."
AR: "فاروس موتورز مشروع تجريبي ضمن معرض أعمال. لا علاقة له بشركة BMW AG أو مجموعة BMW أو MINI أو Rolls-Royce Motor Cars ولا يرعاه أي منها. جميع الأسعار وصالات العرض والطلبات افتراضية. لا يتم طلب أو تحصيل أي مدفوعات."

## 10. Step 3 addendum (contract refinements, dated Dec 5 2026)

Made while seeding, because real sources have gaps. Step 1 text above stays as the record.

1. Variant spec fields are `number | null` (and `drivetrain`, `drive`, `transmission`, `year`). Null means no official source was found. This is how "missing is null, never guessed" is enforced. Variant also carries `priceBasis: "demo"`, `specMarket`, `specSources` (official URLs) and `notes` (derived values, inferred labels, old brochures, preliminary data). `rangeKm`, `consumption`, `co2` are no longer optional keys: they are nullable.
2. Model carries `sourceMarket` and `egyptAvailability` ("unknown" | "available" | "not-offered"). Every seeded model is "unknown": lineups differ per market and Egypt was not verified.
3. Option carries `source: "demo"`: colour, wheel, interior and package names and prices are fictional content, not the manufacturers' configurator data.
4. `InventoryUnit` exists as a type only (V2, not built). A Variant is a catalogue entry, an InventoryUnit is one physical car. Adding stock later changes no existing type.
5. Seed scope: 15 models (5 per brand). The ~73 family count is unconfirmed and global, not Egypt. Prices are fictional demo prices.

## 11. Motion system (GSAP), dated Dec 5 2026

He sent the official GreenSock agent skills repo (https://github.com/greensock/gsap-skills) and asked for it to be applied here. Full detail in docs/MOTION.md. The rules that matter beyond this file:

1. One GSAP entry point, `src/lib/motion/gsap.ts`, client only. Plugins are registered once. Nothing imports gsap directly anywhere else.
2. Every primitive respects `prefers-reduced-motion: reduce`: content is set to its final state and nothing moves. No page content may depend on an animation finishing.
3. Animate transforms and `autoAlpha` only, never layout properties (width, height, top, left).
4. Server HTML always contains the real content: nothing is hidden in CSS before hydration, and counters ship their final value in the HTML.
5. RTL is a motion constraint, not only a layout one. No horizontal slides, the progress bar flips its origin, and numbers with units carry `dir="ltr"`.
6. ScrollTrigger positions are refreshed after fonts load and after every route change (MotionProvider). Anything that changes layout must refresh them.
7. `/en/motion` and `/ar/motion` is an internal, noindex motion lab. It is temporary and is removed in step 12.

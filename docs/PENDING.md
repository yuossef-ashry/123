# Pending changes (written 2026-12-06, base 132fd1e + Session B)

Rule: one session, one change group, deploy, report, upload a new Drive archive. Do not touch images.
"Found" means I read the code. "Hypothesis" means not yet checked by running it.

## Session B (built, not deployed)
- src/app/[locale]/cars/[brand]/[model]/page.tsx: `.plates` div gets class `plates one` when `plates.length === 1`.
- src/styles/range-rail.css: after `.plate:last-child`, add `.plates.one{grid-template-columns:1fr}` and `.plates.one .plate img{width:100%;height:100%;object-fit:cover;display:block}`.
- Verify: 390 and 1286, EN and AR, on a model with one frame and one with several. Which models have one frame: check `plates` in page.tsx.

## Session C: WhatsApp demo line
Found: `src/components/site/chrome.tsx` ~line 89 renders `t("footer.whatsappDemo")` ("WhatsApp (demo)") as a static `<span className="demo">`. `CONCEPT_WHATSAPP` in src/lib/config.ts is the placeholder `200000000001`; `src/components/site/whatsapp.tsx` builds the wa.me link. The model page (page.tsx ~475) only shows its WhatsApp link when the number is not the placeholder.
- Make the footer WhatsApp item a `<button>` (client component) that, on press, shows an inline `role="status"` line under it: EN "WhatsApp is not connected in this demo." AR equivalent. Add keys `footer.whatsappNotConnected` to messages/en.json and ar.json.
- Remove any other permanent "not connected" sentence (grep messages for "not connected", "demo" notes on WhatsApp).
- Keep `CONCEPT_WHATSAPP` as is. Never add a real number.
- Check phone layout at 390 and 320 so the line wraps and does not push the footer grid.

## Session D: hydration error #418
Found: `src/components/providers.tsx` already rehydrates the store in an effect, so the persisted store is not the cause there. Candidates to check, in this order:
1. Anything that reads `localStorage`/`window`/`Date` during render (newsletter-form.tsx reads localStorage in an effect, fine; theme script in `[locale]/layout.tsx` sets `data-theme` before hydration, so `<html>` needs `suppressHydrationWarning`).
2. `data-reveal` / rr-motion.tsx (src/components/motion) mutating DOM before hydration.
3. Locale number or date formatting that differs between server and client (money(), priceDate).
- Method: run the production build locally with `next start`, open a page with puppeteer, read the console in a non-minified dev build (`next dev`) where #418 prints the actual text/HTML diff. Fix the cause, then recount console errors on every page in both languages. Target: zero.

## Session E: 320 overflow
Found nothing yet; not diagnosed. Reported: /en/cars 332, /en/wishlist 354, /ar home 358, /ar/cars 369 against a 320 viewport.
- Method: puppeteer at width 320, for each failing URL list elements whose `getBoundingClientRect().right > 320`, fix the widest offender first (compare toggles on /cars, build card and READY TO RESERVE badge on /wishlist). Likely fixes are `min-width:0`, `flex-wrap:wrap`, `overflow-wrap:anywhere` in src/styles/range-rail.css inside the `max-width:760px` block. Re-check 390 and 1286 after.

## Session F: comparison marking
Found: src/app/[locale]/compare/compare-view.tsx line ~91: `differs = picks[0]?.id !== picks[1]?.id` compares the option ids for each group. The Variant row (~line 82) and the Total row (~line 105) have no `data-differs` at all. The interior marking is wrong because two builds can pick different option records with the same visible value (Black leather), so the id differs while the value does not.
- Compare the displayed value instead of the id: build a comparable string per pick (the option's localized name, and for the variant `build.variantName`, for total `build.total`).
- Add `data-differs` to the Variant row (`builds[0].variantName !== builds[1].variantName`) and the Total row (`builds[0].total !== builds[1].total`).
- CSS rule at range-rail.css ~line 822 (`.cmprow[data-differs="true"] .k::after`) already draws the mark.

## Session G: resume loses the build
Found: src/components/builds/builds.tsx ~line 132 links Resume to `build.href ?? fallbackHref`, where `href` is the model's own page link (from `useBuilds`, `model?.href`). It carries no build. The configure page (`configure/[brand]/[model]/page.tsx`) reads `?variant=` and the home page links in with paint, wheels and interior in the query string.
- In `useBuilds`, build the configurator URL from the saved line: `/{locale}/configure/{brand}/{model}?variant={variantId}&colour=..&wheels=..&interior=..` using the same parameter names the home page link uses (check src/app/[locale]/page.tsx for the exact names), taken from `line.optionIds` by option type.
- Check that the configurator's `initialSelection` (page.tsx ~187) honours those params, and that saving from a resumed build updates the same line instead of replacing it.

## Session H: compare refusals and eyebrow
Found: src/components/compare/model-compare.tsx: `full = ids.length >= MAX && !on` sets `disabled={full}` on the tick, so the fourth click does nothing and gives no message (MAX = 3). The "COMPARE · 2 BUILDS" eyebrow is a static string, see `compareRail` / compare messages in messages/en.json (search "BUILDS") and compare-view.tsx ~line 40 (`t("kicker")`).
- Keep the button enabled when full; on click show an inline `role="status"` line "You can compare up to 3 models at a time. Remove one to add another." EN and AR. Note: the three-at-a-time copy must stay true.
- Make the eyebrow a count message with ICU plural: 0 builds, 1 build, 2 builds, EN and AR. Pass `count={builds.length}`.

## Queued, not for now: consumption rows (decide together with the i4)
Source: https://www.press.bmwgroup.com/global/article/detail/T0441184EN/the-new-mini-aceman, section "CO2 EMISSIONS & CONSUMPTION", WLTP combined electricity consumption.
- MINI Aceman E: 14.7 to 14.1 kWh/100 km (range 298 to 309 km). Site form 14.1–14.7.
- MINI Aceman SE: 14.8 to 14.0 kWh/100 km (range 382 to 405 km). Site form 14.0–14.8.
- Data fields: `consumptionText`, `consumptionUnit: "kwh"`, `consumptionCycle: "WLTP"` on mini-aceman-e and mini-aceman-se in data/seed/variants.json. The i4 variants have no consumption yet.
- Battery: the same release says "energy content" 42.5 kWh (E) and 54.2 kWh (SE) and never says usable. Decision made: no battery row.

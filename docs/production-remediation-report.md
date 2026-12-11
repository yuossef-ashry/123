# Pharos Motors production remediation

Local remediation for the English and Arabic concept showroom. The production audit and public site supplied the baseline. Verification uses a production-mode local build in Chrome. The downloaded source tree has no `.git` directory, so Git status and a tracked baseline diff were unavailable. Production was not pushed to or deployed.

## Executive summary

The local build is ready for portfolio presentation. The configurator keeps the active trim through edits and restores exact saved builds. Route and filter state survive language changes, comparison distinguishes real differences, and test-drive and finance summaries follow what the visitor selects. The showroom’s payments, contacts and reservations remain explicit simulations.

Chrome measured **94 locale URLs × 14 widths**, plus **140 measurements** of populated flows. Maximum measured document and header overflow were **0 px**. The full sweep passed **120 of 122** tests and identified two homepage contrast failures. After the contrast correction, both previously failing cases and four related checks passed on the final production build. The two runs are linked below.

## Issue-by-issue resolution

| Audit issue | Cause and change | Main source | Verification and status |
| --- | --- | --- | --- |
| M340i became 318i after choosing paint | The option effect rewrote the query without the variant. The configurator now derives trim and choices from the URL, writes a complete selection and keeps browser history. | `configure/[brand]/[model]/configurator.tsx`, `src/lib/configurator/build.ts` | Configurator Chrome suite exercises trim changes, options, history, reload and both language directions. **FIXED AND VERIFIED**. |
| Resume reopened defaults | A plain model link omitted trim and option IDs. A shared build resolver repairs compatible legacy options, includes accessories and writes the complete resume URL. Checkout uses this same resolver. | `src/components/builds/builds.tsx`, `src/lib/data/build-catalogue.ts`, `src/lib/configurator/build.ts` | Chrome scenario saves and restores the EGP 2,450,000 build, edits it and verifies the new price. The configurator rule script exercises every trim. **FIXED AND VERIFIED**. |
| Start Again retained URL options | Reset used the incoming selection. It now loads the active trim’s included defaults and clears paid choices. | `configure/[brand]/[model]/configurator.tsx` | Chrome verifies reset for a non-default trim and after a share-link or saved-build entry. **FIXED AND VERIFIED**. |
| Phantom copy and preview differed by language | An invented incompatibility read like a manufacturer restriction in Arabic. Both messages now describe the demo rule, and stage text distinguishes illustrative renders from fixed reference photography. | `data/seed/configurator.json`, `messages/{en,ar}.json`, configurator | Chrome checks the rendered stage path and copy in both languages. **FIXED AND VERIFIED**. |
| Language switch lost route, grid, compare or configuration | The menu used a second static URL. Both surfaces share the live route, query and hash builder. Finance and test-drive put shareable selections in the query. | `src/components/site/{lang-link,mobile-menu,chrome}.tsx`, finance, test-drive | Chrome switches in both directions with catalogue, comparisons, a configuration and a finance hash. **FIXED AND VERIFIED**. |
| Arabic and non-base trim searches returned nothing | The index covered Latin model names and the cheapest trim. It now indexes all trims, localized marque and body terms, and normalized Arabic spellings. | `src/lib/{catalogue,catalogue-search}.ts` | Chrome queries Arabic makes, model aliases, M340i xDrive, 318i and SUV. **FIXED AND VERIFIED**. |
| Rows ignored global price order | Brand bands were rendered after global sort. Price sorting now renders a globally ordered Rows list. Showroom ordering retains grouped rows. | `cars/page.tsx`, `cars/rows.module.css` | Chrome asserts first result for ascending and descending prices in Rows. **FIXED AND VERIFIED**. |
| All left stale search text | URL and visible search draft could diverge. All clears search and filters. Reset restores showroom sort and Rows. | `cars/filters.tsx` | Chrome verifies input, route, active view and reload. **FIXED AND VERIFIED**. |
| Comparison omitted rows and lacked direct controls | Null-only rows were hidden and actions lived on the catalogue. Comparison now keeps all six advertised rows, identifies unpublished data, labels 0–100 km/h, and adds/remove/clear controls on the page. | `src/components/compare/`, `compare/page.tsx` | Chrome tests three-model cap, direct remove/add, clear, language and refresh. **FIXED AND VERIFIED**. |
| Incorrect saved-build difference flags | Trim-scoped IDs were compared even for equivalent content. Shared normalized option keys now identify equivalent options. Totals and trim changes have their own comparison state. | `compare/compare-view.tsx`, `src/lib/configurator/` | Chrome compares identical paint and wheels and a changed interior. **FIXED AND VERIFIED**. |
| Favourites had persisted state without a UI | Existing product and legal docs describe favourites separately from saved builds. Model detail and Grid now offer the existing persisted action. Saved shows configurations and favourite models in separate sections. | `src/components/builds/favorite-button.tsx`, `wishlist/`, car detail, `src/stores/` | Chrome covers adding from Grid and detail, Arabic Saved and removal after reload. **FIXED AND VERIFIED**. |
| Test Drive summary showed the initial car and showroom | Server-rendered summary had no form state. The form now uses a reactive summary with the selected model, city, showroom and date. The selected non-personal fields survive reload. | `test-drive/{page,request-form,request-summary}.tsx`, `src/lib/requests.ts` | Chrome tries invalid and valid dummy submissions and checks the whitelisted stored record. **FIXED AND VERIFIED**. |
| Finance note always mentioned 318i and 20% | Static footer copy ignored the calculator state. It now interpolates the chosen model, trim and deposit. The calculator rejects invalid term/rate combinations and stays explicitly illustrative. | `finance/finance-calculator.tsx`, `src/lib/finance.ts`, locale messages | Chrome checks X5 at 30%, EGP 1,860,000 down and EGP 180,833 over 24 months. Unit tests cover invalid inputs and zero-interest math. **FIXED AND VERIFIED**. |
| Checkout promised a real callback | Copy claimed a service the code did not provide. Checkout now describes a browser simulation and accurately reports its local reference. Empty checkout gives a catalogue link. | `checkout/`, `src/app/api/orders/route.ts`, locale messages | Chrome checks invalid and valid dummy input, no submission requests or stored personal data, and reload. The 501 endpoint remains an **INTENTIONAL DEMO LIMITATION**. |
| External placeholders and newsletter | WhatsApp expands a localized no-account disclosure. Instagram remains labelled as a demo. The newsletter is explicitly closed. Showroom phone numbers, addresses, and prices remain fictional and labelled. | `src/components/site/chrome.tsx`, `newsletter/page.tsx`, locale messages | Chrome checks WhatsApp disclosure and link destinations. **INTENTIONAL DEMO LIMITATION**. |
| Mixed or unverifiable specs | Data was aligned with variant and market documents. Cooper C uses the Israeli sheet, Countryman separates global and UK qualifications, X5 explains the local-assembly boot figure, and earlier-generation Cullinan values were removed from Series II. | `data/seed/{models,variants}.json`, car detail | Official links, correct display per trim and omitted unknowns are checked in the specs suite. **IMPROVED**. |
| Wrong horsepower units and missing EV consumption | The seed now labels PS and bhp explicitly. The comparison uses kW. The i4 and Aceman use sourced WLTP energy figures, and Spectre’s published figure remains. | `data/seed/variants.json`, `src/types/contract.ts`, detail and comparison | Chrome checks PS, bhp, WLTP and kWh/100 km rows. **FIXED AND VERIFIED**. |
| Spectre consumption in the audit | The published 22.2–23.6 kWh/100 km WLTP figure was already correct. The detail page now links the source alongside the figure. | `data/seed/variants.json`, car detail | **ALREADY RESOLVED AND VERIFIED** for the numerical figure. Chrome inspected the displayed value and unit. |
| Publisher text lacked a traceable document or market | Trim specs now include linked documents, markets and qualifications. Legal copy describes the actual display. Variant count comes from the catalogue instead of stale translation copy. | car detail, `brands/page.tsx`, seed, locale messages | Chrome checks MINI C/S trim links, market notes, corrected units and 24 variants in both languages. **FIXED AND VERIFIED**. |
| Overflow and clipped controls | Shared overflow masking was removed. The header now fits by wrapping the wordmark at small widths, while grids shrink and option, trim, price and build labels wrap inside their own layouts. | `src/styles/range-rail.css`, catalogue, comparison and collection CSS modules | See the route matrix below. **FIXED AND VERIFIED**. |
| Keyboard, target, alt and heading failures | The shell has a skip link and landmarks. Hamburger, row links, custom radio/checkbox focus, comparison semantics, headings, localized alt and control target rules were corrected. | `chrome.tsx`, `mobile-menu.tsx`, catalogue, configurator, test-drive, comparison and shared CSS | Targeted Chrome Tab/Enter/Escape and axe checks. These checks do not constitute a blanket WCAG conformance claim. **FIXED AND VERIFIED**. |
| Dark-mode contrast | Blue and green home brand cards use high-contrast text with full opacity on small labels. Finance selectors inherit legible text. | `src/styles/range-rail.css` | Dark and light homepage axe runs plus supplied screenshots. **FIXED AND VERIFIED**. |
| React #418 from production | Redux restores storage after mount, and the server owns initial currency and locale. The root theme attribute is reconciled by the prepaint initializer. The motion callback now stops when React replaces an animated value. Production’s intermittent #418 lacked a stable reproduction. | `src/components/{providers,motion/rr-motion}.tsx`, locale layout, money and theme | **NOT REPRODUCED** in the later production audit and checked in local Chrome. No root cause assigned to the original stack. |

## Responsive testing matrix

The suite discovers locale pages with a `page.tsx`, expands dynamic routes from the brand and model seed, checks the cart redirect, and opens a localized 404. The 47 URLs in each locale include home, catalogue, brands and three brand pages, 15 details, 15 configurators, showrooms, test drive, finance, comparison, Saved, account, checkout, legal and newsletter. There are no implemented About or Contact routes in this tree.

The 14 viewport widths in CSS pixels were **320, 360, 375, 390, 414, 480, 640, 768, 820, 1024, 1280, 1286, 1440 and 1920**. The matrix measures document overflow and header bounds per route. Separate cases cover populated saved builds, selected comparison models, edited configuration URLs, catalogue Grid and test-drive preselection in both locales. The comparison can scroll inside its labelled component when the table needs more space.

| 320 px audit case | Original production excess | Local result |
| --- | ---: | --- |
| Arabic catalogue | 63 px | 0 px |
| English catalogue | 26 px | 0 px |
| Finance, both locales | 48 px | 0 px |
| Saved Builds, edited English build | 49 px | 0 px |
| MINI Countryman configuration | 44 px | 0 px |
| BMW M3 configuration | 29–37 px | 0 px |
| MINI Convertible configuration | 35 px | 0 px |
| Homepage | 13–29 px | 0 px |
| Shared header and selected variant cards | Up to 15 px on the sampled minor cases | 0 px |

## Engineering evidence

- `npm run build` passed using Next.js 16.5.0. Final build ID `I7xsE9AMgWat1RjUSfR6p`.
- `npm run typecheck` and `npm run lint` passed. Lint permits zero warnings.
- `npm run test:unit` passed nine FX, finance and request unit tests and the configurator cases for all 24 trims.
- `npm run validate` passed for three brands, 15 models, 24 variants, 240 options, three accessories and three dealers. It checks relationships, translation parity, units, compatibility, source references and local imagery.
- `npm run test:e2e` runs Playwright on the local production server with Chrome and axe. The full run passed 120 cases and exposed two contrast failures. The rebuilt release passed six targeted checks, including both failures. The matrix captured **zero application console warnings, errors or unexpected failed requests** on the 94 baseline URLs. Chrome rendered the localized 404 and the crawler received 404 status, `noindex` and localized Open Graph metadata. [Full sweep](evidence/playwright-full-sweep.json) · [Final recheck](evidence/playwright-final-recheck.json) · [Responsive measurements](evidence/responsive-matrix.json)

## Visual evidence

| State | Public baseline | Local remediation |
| --- | --- | --- |
| Arabic catalogue, 320 px | [Before](evidence/before/cars-ar-320.png) | [After](evidence/after/cars-ar-320.png) |
| English home, 320 px | [Before](evidence/before/home-en-320.png) | [After](evidence/after/home-en-320.png) |
| Finance, 320 px | [Before](evidence/before/finance-en-320.png) | [After with X5 and 30% down](evidence/after/finance-en-320.png) |
| Arabic Countryman configurator, 320 px | [Before](evidence/before/configurator-ar-320.png) | [After](evidence/after/configurator-ar-320.png) |
| Three-car comparison, 320 px | [Before](evidence/before/comparison-en-320.png) | [After](evidence/after/comparison-en-320.png) |
| Edited configurator, 390 px | — | [English](evidence/after/edited-configurator-en-390.png) · [Arabic](evidence/after/edited-configurator-ar-390.png) |
| Populated Saved, 320 px | — | [English](evidence/after/saved-builds-en-320.png) · [Arabic](evidence/after/saved-builds-ar-320.png) |
| Mobile language menu and Test Drive, 390 px | — | [Arabic language menu](evidence/after/language-dialog-ar-390.png) · [X5 and Alexandria summary](evidence/after/test-drive-en-390.png) |
| Test Drive keyboard focus, 390 px | — | [Visible radio focus](evidence/after/test-drive-keyboard-focus-en-390.png) |

The before images were captured from the public site in a fresh Chrome profile. The original audit figures used browser content widths with a visible scrollbar. The capture settings and local measurements are recorded separately. Set `PHAROS_CAPTURE_EVIDENCE=1` when running the Playwright suite to regenerate local screenshots.

## Implementation and regression files

- Configuration URLs and stored builds share the same selection resolver under `src/lib/configurator/`. The Redux persistence schema still accepts legacy build IDs and applies current compatibility rules when reading them.
- Shared locale navigation and touch/focus changes are in `src/components/site/` and `src/styles/range-rail.css`. Page-level work is in the corresponding `src/app/[locale]/` directories, and specification evidence is in `data/seed/`.
- Browser regressions are in `tests/{checkout,comparison,configurator,remediation,responsive,seo,specs}.spec.ts`. The production-mode Playwright configuration uses Chrome and axe. Pure finance and booking tests are next to their modules, and `scripts/test-configurator.ts` exercises all trims.
- The agreed project stack is Next.js, React, TypeScript, Redux Toolkit, Next Intl, React Hook Form and Zod. The supplied package manifest has no TanStack Query dependency. Playwright and its axe integration are development dependencies.

## Performance and metadata

Home promotes its first photo to high fetch priority and defers below-fold rail photography. EGP routes avoid the exchange-rate request. USD uses one server memoized lookup per render with a timeout and truthful fallback. The motion observer scans newly inserted subtrees and respects reduced motion. Metadata publishes localized canonical and reciprocal language URLs, discoverable brand pages, localized share metadata and noindex for local-state utilities. The [performance script](../scripts/measure-performance.mjs) captures cold Chrome lab timings, resource sizes and an interaction latency sample. [Public baseline](evidence/performance-production-baseline.json) · [Local lab samples](evidence/performance-local-build.json)

| Cold Chrome at 390 px | Public LCP | Local LCP | Public → local median CLS | Public → local median encoded JavaScript |
| --- | ---: | ---: | ---: | ---: |
| English Home | 1,828 ms | 1,316 ms, one observed sample | .0030 → 0 | 174,654 → 170,089 bytes |
| Arabic Cars | 2,040 ms | 1,716 ms | .0014 → 0 | 176,326 → 172,002 bytes |
| English 3 Series configurator | 1,068 ms | 1,072 ms | .0026 → 0 | 177,288 → 173,370 bytes |
| Arabic Finance | 1,032 ms | 700 ms | 0 → 0 | 175,682 → 171,212 bytes |

Each route was sampled three times with no artificial throttling. Two local Home runs did not report LCP in the observation window. Public and loopback network paths differ, so the timings do not isolate the effect of code changes. The lab was recorded before the final small contrast and newsletter copy adjustments. The theme-click timing in the JSON is a lab interaction proxy.

## Limitations

- Manufacturer data is shown only where a selected variant and the relevant market or generation can be tied to a source. A combined spec row may still be unavailable on some models. For example, verified Series II Cullinan acceleration and dimensions were not substituted from the original Cullinan.
- A live exchange rate is the only external service the app can request. The showroom, checkout, WhatsApp, Instagram and newsletter are demonstrations. There is no payment provider or dealership backend.
- The existing Archivo and Arabic type, photographs, colour tokens and RTL layout were retained. The supplied source uses yellow plus marque panel accents, with no oxblood token in the existing palette.
- Lab performance and automated accessibility scans quantify the exercised scenarios. They provide no real-user INP or comprehensive assistive-technology certification.
- **NOT REPRODUCED** in the supplemental smoke test: the catalogue skeleton did not become visible during a simulated 1.8-second navigation request delay. The destination catalogue rendered and the test-drive radio received a visible 3 px keyboard outline. [Visual state check](evidence/visual-state-smoke.json)

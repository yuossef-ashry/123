# STEPS

Project: PHAROS MOTORS. Concept portfolio project, not affiliated with BMW Group, MINI or Rolls-Royce. Demo only, no real payments, no payment form at all.

Rule: a step is finished only when its check passes and its extra rule holds. A finished step is never reopened. If something is missing, it goes into a later step as new work.

## Step 1: Foundation locked

What: Name (Pharos Motors, locked), data contract, theme tokens, i18n rules and this STEPS file are written and frozen.

Done when: docs/FOUNDATION.md and docs/STEPS.md committed, nothing else.

Also: Concept disclaimer text is agreed (EN + AR, in FOUNDATION.md section 9).

- [x] Step 1 done

## Step 2: Skeleton and tooling

What: Next.js + TypeScript strict + Tailwind + lint + format + folder structure. Empty pages build.

Done when: npm run build and lint pass with zero warnings.

Also: Deploy preview URL opens a blank branded page.

- [ ] Step 2 done (build, lint, local run verified; deploy preview pending: needs a GitHub repo plus Cloudflare Pages or Vercel project, awaiting his go)

## Step 3: Data contract and seed

What: Types for Brand, Model, Variant, Option, Accessory (already in src/types/contract.ts). Seed JSON structured for ALL BMW, MINI and Rolls-Royce models (~73 families per docs/INVENTORY.md), but only ~15 seeded first (5 per brand). Filling the rest later is data-only and never touches code. Validator script.

Done when: validator passes on every record. Counts match the inventory targets.

Also: Typed API routes return the data. UI never reads JSON files directly. Every seeded user-facing text has English AND Arabic from the start.

- [x] Step 3 done (15 models seeded, validator passes; see INVENTORY.md for specs still pending and FOUNDATION.md section 10)

## Step 4: Design system, themes, i18n

What: Dark base tokens, three brand themes by CSS variables, Arabic and English with RTL, EGP and USD formatting.

Done when: a test page shows buttons, cards, spec strip in all 3 themes x 2 languages.

Also: No hard-coded colours or left/right classes anywhere. Components built here use the motion primitives in docs/MOTION.md.

- [ ] Step 4 done

## Step 5: Layout, home, brand pages

What: Header, footer, language and currency switch, home, three brand pages with their own mood.

Done when: all 3 brand pages look different but share components. Mobile 390px ok.

Also: Lighthouse accessibility 90 or more.

- [ ] Step 5 done

## Step 6: Catalogue

What: Filters: brand, body type, series, drivetrain, price, power. Sort. Filters live in the URL. Search box by model name and code, on top of the filters.

Done when: a filtered or searched URL opens the same result when shared. Every seeded model appears.

Also: Empty and loading states exist.

- [ ] Step 6 done

## Step 7: Model page and finance

What: Gallery, variant picker, spec strip, specs table, tabs. Monthly payment calculator on the page, with sliders for down payment and term in months (no typed-only numbers). Recently-viewed strip (client state) on catalogue and model pages.

Done when: switching variant changes all specs and price. Calculator matches a hand-worked example.

Also: Every seeded model has a working page.

- [ ] Step 7 done

## Step 8: Configurator

What: Colour (swatches), wheels, interior, packages. One image per model plus colour swatches; no per-option photo sets. Price updates live. Saved to the cart as one line. Share link: the full configuration lives in the URL so it can be shared and reopened.

Done when: price equals base plus selected options, always. Refresh keeps the choice. A shared link opens the same configuration.

Also: Unit tests cover the price function.

- [ ] Step 8 done

## Step 9: Reservation cart and checkout

What: Cart holds configured cars and accessories. Checkout is a reservation button only: NO payment form, no card fields, no deposit collection. Submitting returns a confirmation page with an order number.

Done when: full path from model page to confirmation, no payment anything.

Also: Totals tested. Demo label visible on checkout.

- [ ] Step 9 done

## Step 10: Account, wishlist, orders

What: Register and log in (demo), wishlist, saved configurations, order history with statuses.

Done when: refresh and sign out and in again keep the data.

Also: Protected pages redirect when signed out.

- [ ] Step 10 done

## Step 11: Compare, test drive, dealers

What: Compare 3 cars side by side. Test-drive form prefilled from a model. Fictional showrooms list and map.

Done when: compare shows the right 3 cars on mobile. Form validates and confirms.

Also: Showroom data is fictional and labelled.

- [ ] Step 11 done

## Step 12: Polish, test, ship

What: Motion, SEO tags, images optimised, performance pass, README with screenshots and disclaimer, deploy. Motion landed early (docs/MOTION.md, Dec 5 2026): this step measures it on a real phone, keeps the accessibility target, and removes the temporary /motion lab page.

Done when: build green, Lighthouse 90+, README opens with a clear demo and disclaimer.

Also: Repo public only after this step.

- [ ] Step 12 done

## Step 13: 360 gallery (after ship)

What: 360-degree exterior/interior viewer per model. Deliberately after step 12: the image sets are heavy and would block the build.

Done when: at least the seeded models have a working 360 view without hurting page performance budgets.

- [ ] Step 13 done

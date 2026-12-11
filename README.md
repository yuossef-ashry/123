# Pharos Motors

A concept showroom for BMW, MINI and Rolls-Royce. Fifteen models, a configurator, a
saved-builds list, a comparison, finance figures, showroom pages and a reservation
request. Prices are fictional demo figures. Not affiliated with BMW Group.

## Stack

- Next.js 16 (App Router), React 19, TypeScript strict
- next-intl for English and Arabic (with RTL)
- Redux Toolkit for the saved builds and the cart, persisted to localStorage
- One plain CSS file for the whole design system: `src/styles/range-rail.css`
- GSAP-free motion: CSS plus a small observer in `src/components/motion/rr-motion.tsx`

## Run it locally

```bash
git clone https://github.com/yuossef-ashry/pharos-motors.git
cd pharos-motors
npm install
npm run dev
```

Then open http://localhost:3000. The app redirects to `/en`.

Production check:

```bash
npm run build
npm start
```

Other scripts: `npm run lint`, `npm run typecheck`.

## Language and theme

- English: `/en`, Arabic: `/ar`. Every route takes the locale as its first segment.
- Copy lives in `messages/en.json` and `messages/ar.json`. There are no hardcoded strings
  in components.
- Dark is the default on a cold load. The toggle is in the header and stores the choice
  in `localStorage` under `pharos-theme`.
- Saved builds persist under `persist:pharos`. Clear that key to reset the cart.

## Where things are

```
src/app/[locale]/          one folder per page
  page.tsx                 home
  cars/                    models index, model detail
  configure/[brand]/[model] configurator
  brands/ dealers/ finance/ wishlist/ compare/ test-drive/ cart/ checkout/
src/components/site/       header, rail, footer, theme toggle, arrows
src/components/motion/     reveal and counter observers
src/styles/range-rail.css  the design system: tokens, layout, both themes, breakpoints
data/seed/*.json           brands, models, variants, options, dealers, configurator rules
src/lib/                   data access, configurator engine, formatting
messages/                  en.json, ar.json
```

`src/lib/data/client.ts` is the only module that reads data. Everything else calls it, so
swapping the seed JSON for an API means changing one file.

## Breakpoints

The design is drawn at 1440 and 390. `range-rail.css` carries the frame's own breakpoints
(900 and 760) plus a narrow desktop band at 1119/1023 where the header and the model hero
would otherwise overflow.

## Known gaps

- The trim switch keeps the paint and the interior across a switch, and keeps the wheels
  only when the new trim offers them. When it drops a wheel the wheel row is meant to say
  what changed and why (`trimWheelChanged`, reached through `?from=<wheel>` and the wheel
  row's `arrivalFlag`). That branch is wired but **untested**: every trim in the seed
  catalogue offers the same two wheels, so it never fires with the current data. Only the
  no-change path is verified.

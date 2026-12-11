# MOTION (GSAP)

Motion layer for Pharos Motors. Written Dec 5 2026, after studying the official GreenSock agent skills.

Source: https://github.com/greensock/gsap-skills (MIT), read at commit aed9cfd on Dec 5 2026. A copy of the clone is kept outside the repo at `~/gsap-skills` so it survives; it is not vendored into this project. The eight skills are gsap-core, gsap-timeline, gsap-scrolltrigger, gsap-plugins, gsap-utils, gsap-react, gsap-performance, gsap-frameworks. Installed: gsap 3.15.1 and @gsap/react 2.1.2. All GSAP plugins are free for commercial use since the Webflow acquisition, so SplitText and ScrollTrigger come from the public `gsap` package with no token and no private registry.

Framer Motion was removed. One animation library, not two.

## Files

| File                                        | What it does                                                                                                                                                    |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/lib/motion/gsap.ts`                    | The only GSAP entry point. Registers useGSAP, ScrollTrigger and SplitText once, sets app-wide defaults. Client only.                                            |
| `src/lib/motion/media.ts`                   | `motionMedia()`: runs animation code while a motion preference matches and reverts it when the preference changes. One place decides what reduced motion means. |
| `src/components/motion/motion-provider.tsx` | Recalculates ScrollTrigger positions after route changes and font loading.                                                                                      |
| `src/components/motion/route-fade.tsx`      | Short fade on each route change.                                                                                                                                |
| `src/components/motion/reveal.tsx`          | `Reveal`: fade and lift on scroll, optional stagger over `[data-reveal-item]` children.                                                                         |
| `src/components/motion/split-heading.tsx`   | `SplitHeading`: masked line-by-line heading entrance with SplitText.                                                                                            |
| `src/components/motion/parallax.tsx`        | `Parallax`: small scrubbed vertical shift.                                                                                                                      |
| `src/components/motion/count-up.tsx`        | `CountUp`: number counts up the first time it is seen.                                                                                                          |
| `src/components/motion/scroll-progress.tsx` | Thin accent progress bar, direction-aware for RTL.                                                                                                              |

`/en/motion` and `/ar/motion` is the motion lab: an internal page showing every pattern with real seeded data. It is `noindex` and temporary; it goes in step 12.

## How to use

```tsx
// Fade and lift a block once, when it scrolls into view
<Reveal><p>...</p></Reveal>

// Stagger children, in reading order
<Reveal stagger>
  <article data-reveal-item>...</article>
  <article data-reveal-item>...</article>
</Reveal>

// Heading entrance
<SplitHeading as="h1">{t("title")}</SplitHeading>

// Numbers
<CountUp value={variant.powerHp} locale={locale} /> hp
```

Rules that come with the components: a `Reveal` never needs a delay chain (use `delay` for one, `stagger` for many), `SplitHeading` takes a string child only, and `CountUp` needs the locale so it prints Latin digits in both languages.

## What the skills changed in how this is written

1. **useGSAP, not useEffect** (gsap-react). Every primitive passes a `scope` ref so selectors cannot leak outside the component, and cleanup is explicit: the returned function reverts the matchMedia instance.
2. **Timelines for sequences, not delays** (gsap-timeline). The home hero is one SplitText tween plus one staggered group with a single delay, not a pile of chained timeouts.
3. **ScrollTrigger on the animation itself, never inside a timeline child** (gsap-scrolltrigger). Each reveal owns its trigger with `start: "top 85%"` and `once: true`, so it plays once and does not replay on the way back up.
4. **Transforms and autoAlpha only** (gsap-performance). Nothing animates `width`, `height`, `top` or `left`. `autoAlpha` also sets `visibility: hidden` at 0, so hidden blocks cannot swallow clicks.
5. **Reduced motion is a real branch** (gsap-core, via `gsap.matchMedia`). Under `prefers-reduced-motion: reduce` the primitives do not animate at all: content is set to its final state, SplitText never runs, and the progress bar hides.
6. **Refresh after layout changes** (gsap-scrolltrigger). Positions are measured once; fonts and route changes move them, so `MotionProvider` refreshes after `document.fonts.ready` and on every pathname change.
7. **Lines, not characters, for headings** (gsap-plugins). SplitText splits `lines` with `mask: "lines"` and `autoSplit: true`. Splitting Arabic into characters would break letter joining, and re-splitting on font load keeps line breaks correct.
8. **SSR safety** (gsap-react). GSAP only runs inside client components. The server HTML always contains the real content: no element starts hidden in CSS, so a reader without JavaScript sees the page, and `CountUp` ships the final number in the HTML.

## Deliberate deviations and decisions

- `gsap.matchMedia()` runs inside `useGSAP`, which is the supported direction (a context may contain matchMedia, not the other way round). It keeps one cleanup path.
- No CSS pre-hiding of animated blocks (`opacity: 0` in a stylesheet). It would remove the flash before hydration, but it also hides content when JavaScript fails. The cost is a possible brief flash on the hero; the win is a page that is readable without scripts.
- No ScrollSmoother. It takes over the scroll position, which fights keyboard scrolling, anchors and accessibility, and it is the one GSAP plugin most likely to cause trouble on a phone. Revisit only if step 12 asks for it.
- No page-transition library. The route fade is 0.35s of opacity on a keyed wrapper.
- Horizontal movement is avoided in primitives. Arabic is RTL: a slide from the left is a slide from the wrong side, so reveals move on Y only, and the progress bar flips its `transform-origin` by locale.
- Numbers and units are wrapped in `dir="ltr"` in RTL. Without it, Arabic bidi renders "hp 374" and "EGP 3,900,000".

## Verification (Dec 5 2026)

Checked in headless Chrome against a production build, not only by reading the code:

- Home hero animates: 160ms after load the heading line is at opacity 0.18 with a 54px offset; at 2s it is at opacity 1 and offset 0.
- Scroll actually drives the reveals: the last block on the lab page is `opacity 0 / visibility hidden` before scrolling and `opacity 1 / visible` after.
- Parallax moves with scroll: transform goes from -15.2px to +8.6px between the top and the bottom of the page.
- Arabic: `dir="rtl"`, Arabic headings, spec values read "374 hp", "4.4 s", "3,900,000 EGP".
- Reduced motion: 20 of 20 animated elements are visible 100ms after load, and SplitText produces 0 split lines.
- No console errors and no failed requests except `/favicon.ico` (there is no icon yet; step 4 adds one).

## Open

- `/favicon.ico` 404 on every page. Step 4.
- The motion lab page is temporary and is removed in step 12.
- Step 12 still owns the performance pass: measure on a throttled phone, check the GSAP bundle size, and confirm the Lighthouse 90+ accessibility target holds with motion on.
- Nothing here is measured on a real phone yet. Headless Chrome is not a phone.

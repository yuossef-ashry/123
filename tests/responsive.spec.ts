import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { expect, test } from "@playwright/test";

import brands from "../data/seed/brands.json";
import models from "../data/seed/models.json";

const widths = [320, 360, 375, 390, 414, 480, 640, 768, 820, 1024, 1280, 1286, 1440, 1920];
const localeRoot = resolve("src/app/[locale]");
const staticRoutes = readdirSync(localeRoot, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && !entry.name.startsWith("[") && existsSync(join(localeRoot, entry.name, "page.tsx")))
  .map((entry) => `/${entry.name}`);
const brandSlugs = new Map(brands.map((brand) => [brand.id, brand.slug]));
const routePaths = [
  "",
  ...staticRoutes,
  ...brands.map((brand) => `/brands/${brand.slug}`),
  ...models.flatMap((model) => {
    const suffix = `${brandSlugs.get(model.brandId) ?? model.brandId}/${model.slug}`;
    return [`/cars/${suffix}`, `/configure/${suffix}`];
  }),
  "/missing-showroom-page",
];

for (const locale of ["en", "ar"]) {
  for (const path of routePaths) {
    test(`responsive /${locale}${path}`, async ({ page }, testInfo) => {
      const errors: string[] = [];
      const notFound = path === "/missing-showroom-page";
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (notFound && message.text() === "Failed to load resource: the server responded with a status of 404 (Not Found)") return;
        if (message.type() === "warning" || message.type() === "error") errors.push(message.text());
      });
      page.on("requestfailed", (request) => {
        if (request.failure()?.errorText !== "net::ERR_ABORTED") errors.push(`${request.url()} ${request.failure()?.errorText}`);
      });
      page.on("response", (response) => {
        if (response.status() >= 400 && !response.url().endsWith("/missing-showroom-page")) {
          errors.push(`${response.status()} ${response.url()}`);
        }
      });

      await page.setViewportSize({ width: 320, height: 900 });
      const response = await page.goto(`/${locale}${path}`);
      expect(response, "document response").not.toBeNull();
      if (notFound) expect(response?.status()).toBe(404);
      else expect(response?.ok()).toBeTruthy();
      if (path === "/cart") await expect(page).toHaveURL(`/${locale}/wishlist`);
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page.locator("html")).toHaveAttribute("dir", locale === "ar" ? "rtl" : "ltr");
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

      const measurements = [];
      for (const width of widths) {
        await page.setViewportSize({ width, height: 900 });
        const measure = await page.evaluate(async () => {
          await document.fonts.ready;
          const doc = document.documentElement;
          const bounds = doc.getBoundingClientRect();
          const excess = doc.scrollWidth - doc.clientWidth;
          const header = [...document.querySelectorAll<HTMLElement>(".sig-header a, .sig-header button")]
            .filter((element) => element.getClientRects().length > 0)
            .reduce((max, element) => {
              const rect = element.getBoundingClientRect();
              return Math.max(max, bounds.left - rect.left, rect.right - bounds.right);
            }, 0);
          const outside = excess > 1 ? [...document.querySelectorAll<HTMLElement>("body *")]
            .filter((element) => {
              const bounds = element.getBoundingClientRect();
              return bounds.width > 0 && (bounds.right > doc.clientWidth + 1 || bounds.left < -1);
            })
            .filter((element) => {
              for (let parent = element.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
                if (["hidden", "auto", "scroll", "clip"].includes(getComputedStyle(parent).overflowX)) return false;
              }
              return true;
            })
            .slice(0, 8)
            .map((element) => `${element.localName}.${String(element.className).split(" ")[0]}`) : [];
          return { excess, header, outside };
        });
        measurements.push({ width, ...measure });
        expect.soft(measure.excess, `${width}px ${measure.outside.join(", ")}`).toBeLessThanOrEqual(1);
        expect.soft(measure.header, `${width}px header controls inside the viewport`).toBeLessThanOrEqual(1);
      }
      const layoutFile = testInfo.outputPath("layout.json");
      writeFileSync(layoutFile, JSON.stringify({ locale, path, measurements, errors }, null, 2));
      await testInfo.attach("layout", { path: layoutFile, contentType: "application/json" });
      expect(errors).toEqual([]);
    });
  }
}

for (const locale of ["en", "ar"]) {
  test(`populated ${locale} configurations, saved builds, grid, comparison and test drive`, async ({ page }, testInfo) => {
    const edit = `/configure/bmw/3-series?variant=bmw-3-series-318i&paint=black-sapphire&wheels=19-inch-m-light-alloy&interior=cognac-leather&packages=comfort-package&accessories=acc-floor-mats`;
    await page.goto(`/${locale}${edit}`);
    await page.getByRole("button", { name: /Save configuration|احفظ التكوين/ }).click();
    await expect(page).toHaveURL(`/${locale}/wishlist`);
    await expect(page.locator(".ccard").first()).toContainText("BMW 3 Series");
    const paths = [
      edit,
      "/wishlist",
      "/cars?view=grid&sort=price-desc",
      "/compare?models=rr-cullinan,rr-ghost,rr-black-badge-cullinan",
      "/test-drive?model=bmw-x5&showroom=dealer-alexandria",
    ];
    const measurements = [];
    for (const path of paths) {
      await page.setViewportSize({ width: 320, height: 900 });
      await page.goto(`/${locale}${path}`);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      for (const width of widths) {
        await page.setViewportSize({ width, height: 900 });
        const excess = await page.evaluate(async () => {
          await document.fonts.ready;
          return document.documentElement.scrollWidth - document.documentElement.clientWidth;
        });
        measurements.push({ path, width, excess });
        expect.soft(excess, `${locale} ${path} ${width}px`).toBeLessThanOrEqual(1);
      }
      if (process.env.PHAROS_CAPTURE_EVIDENCE === "1" && (path === "/wishlist" || path === edit)) {
        const label = path === "/wishlist" ? "saved-builds" : "edited-configurator";
        const width = path === "/wishlist" ? 320 : 390;
        await page.setViewportSize({ width, height: 900 });
        mkdirSync("docs/evidence/after", { recursive: true });
        await page.screenshot({ path: `docs/evidence/after/${label}-${locale}-${width}.png`, fullPage: locale === "en" });
      }
    }
    const layoutFile = testInfo.outputPath("populated-layout.json");
    writeFileSync(layoutFile, JSON.stringify({ locale, measurements }, null, 2));
    await testInfo.attach("populated-layout", { path: layoutFile, contentType: "application/json" });
  });
}

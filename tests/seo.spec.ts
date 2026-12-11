import { expect, test } from "@playwright/test";

const publicSite = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://pharos-motors.vercel.app");
const publicUrl = (path: string) => new URL(path, publicSite).href;

test("metadata is localized and the configurator canonical omits the selected trim", async ({ page }) => {
  const configurator = "/configure/bmw/3-series";
  for (const [locale, ogLocale, otherOgLocale] of [["en", "en_GB", "ar_EG"], ["ar", "ar_EG", "en_GB"]]) {
    for (const path of ["", "/cars", configurator]) {
      const query = path === configurator ? "?variant=bmw-3-series-m340i-xdrive" : "";
      await page.goto(`/${locale}${path}${query}`);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", publicUrl(`/${locale}${path}`));
      for (const language of ["en", "ar", "x-default"]) {
        const languagePath = language === "x-default" ? "en" : language;
        await expect(page.locator(`link[rel="alternate"][hreflang="${language}"]`))
          .toHaveAttribute("href", publicUrl(`/${languagePath}${path}`));
      }
      await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute("content", ogLocale);
      await expect(page.locator('meta[property="og:locale:alternate"]')).toHaveAttribute("content", otherOgLocale);
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", publicUrl("/images/home/hero-room-16x10.jpg"));
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", await page.title());
      const description = await page.locator('meta[name="description"]').getAttribute("content");
      expect(description).toBeTruthy();
      await expect(page.locator('meta[property="og:description"]')).toHaveAttribute("content", description ?? "");
      await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
    }
  }
});

test("crawl files include bilingual brand and configurator entries", async ({ request }) => {
  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBeTruthy();
  expect(await robots.text()).toContain(`Sitemap: ${publicUrl("/sitemap.xml")}`);
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBeTruthy();
  const xml = await sitemap.text();
  for (const path of ["/brands/mini", "/cars/bmw/3-series", "/configure/bmw/3-series"]) {
    for (const locale of ["en", "ar"]) {
      expect(xml).toContain(`<loc>${publicUrl(`/${locale}${path}`)}</loc>`);
    }
  }
  expect(xml).toContain('hreflang="x-default"');
});

test("missing pages return 404 and localized noindex metadata to HTML-only crawlers", async ({ request }) => {
  for (const locale of ["en", "ar"]) {
    const response = await request.get(`/${locale}/missing-seo-check`, { headers: { "User-Agent": "Twitterbot/1.0" } });
    expect(response.status()).toBe(404);
    const markup = await response.text();
    expect(markup.includes(`property="og:locale" content="${locale === "ar" ? "ar_EG" : "en_GB"}"`)).toBe(true);
    expect(markup).toMatch(/name="robots" content="noindex/);
    expect(markup.includes('name="robots" content="index')).toBe(false);
  }
});

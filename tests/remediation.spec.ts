import { mkdirSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function evidence(page: Page, name: string) {
  if (process.env.PHAROS_CAPTURE_EVIDENCE !== "1") return;
  mkdirSync("docs/evidence/after", { recursive: true });
  const viewportOnly = name.includes("-ar-");
  await page.screenshot({ path: `docs/evidence/after/${name}.png`, fullPage: !viewportOnly, animations: "disabled" });
}

async function switchFromMenu(page: Page, label: string, language: string) {
  await page.getByRole("button", { name: label, exact: true }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("link", { name: language, exact: true }).click();
  await expect(dialog).toBeHidden();
}

test("catalogue query, view, language, global price order, and reset", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("/en/cars?marque=bmw&body=suv&q=X5&sort=price-desc&view=grid");
  await expect(page.getByRole("button", { name: "Grid", exact: true })).toHaveAttribute("aria-pressed", "true");
  await switchFromMenu(page, "Menu", "العربية");
  await expect(page).toHaveURL(/\/ar\/cars\?.*view=grid/);
  await expect(page.getByRole("searchbox")).toHaveValue("X5");
  await expect(page.locator('main a[href="/ar/cars/bmw/x5"]')).toHaveCount(1);
  if (process.env.PHAROS_CAPTURE_EVIDENCE === "1") {
    await page.getByRole("button", { name: "القائمة", exact: true }).click();
    await evidence(page, "language-dialog-ar-390");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "القائمة", exact: true })).toBeFocused();
  }
  await switchFromMenu(page, "القائمة", "English");
  await expect(page).toHaveURL(/\/en\/cars\?.*view=grid/);
  await page.reload();
  await expect(page.getByRole("searchbox")).toHaveValue("X5");
  await page.getByRole("button", { name: /^All/ }).click();
  await expect(page.getByRole("searchbox")).toHaveValue("");
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(page).toHaveURL(/\/en\/cars$/);
  await expect(page.getByRole("button", { name: "Rows" })).toHaveAttribute("aria-pressed", "true");
  const links = page.locator('main a[href^="/en/cars/"]');
  await page.getByRole("combobox", { name: "Order" }).selectOption("price-asc");
  await expect(links.first()).toHaveAttribute("href", "/en/cars/mini/cooper-3-door");
  await page.getByRole("combobox", { name: "Order" }).selectOption("price-desc");
  await expect(links.first()).toHaveAttribute("href", "/en/cars/rolls-royce/black-badge-cullinan");
});

test("Arabic and variant searches and keyboard access", async ({ page }) => {
  for (const [query, matches] of [["بي إم دبليو", 5], ["بي ام دبليو", 5], ["ميني", 5], ["رولز رويس", 5], ["M340i xDrive", 1], ["318i", 1], ["فانتوم", 1], ["SUV", 5]] as const) {
    await page.goto(`/ar/cars?q=${encodeURIComponent(query)}`);
    await expect(page.locator('main a[href^="/ar/cars/"]')).toHaveCount(matches);
  }
  await page.goto("/en/cars");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main-content")).toBeFocused();
  const firstModel = page.locator('main a[href="/en/cars/bmw/3-series"]');
  await firstModel.focus();
  await expect(firstModel).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/cars\/bmw\/3-series$/);
});

test("finance preserves model, deposit, term and hash through the mobile language switch", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto("/en/finance#main-content");
  await page.getByRole("combobox", { name: "Model", exact: true }).selectOption("bmw-x5");
  await page.getByRole("button", { name: "30%", exact: true }).click();
  await page.getByRole("button", { name: /^24 months/ }).click();
  await expect(page.locator(".finr .ft")).toContainText("BMW X5 · xDrive40i with a 30%");
  await expect(page.locator(".finl")).toContainText("1,860,000");
  await expect(page.locator(".finl")).toContainText("180,833");
  await evidence(page, "finance-en-320");
  await switchFromMenu(page, "Menu", "العربية");
  await expect(page).toHaveURL(/\/ar\/finance\?variant=bmw-x5-xdrive40i&deposit=30&term=24#main-content$/);
  await expect(page.locator(".finr .ft")).toContainText("BMW X5");
  await page.reload();
  await expect(page.locator(".finl")).toContainText("1,860,000");
  await switchFromMenu(page, "القائمة", "English");
  await expect(page.getByRole("button", { name: "30%", exact: true })).toHaveAttribute("aria-pressed", "true");
});

test("test-drive summary, validation, reload, and local-only record", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("/en/test-drive?model=bmw-3-series&dealer=dealer-cairo");
  const summary = page.getByTestId("request-summary");
  await expect(summary).toContainText("BMW 3 Series");
  await page.getByRole("combobox", { name: "Model", exact: true }).selectOption("bmw-x5");
  await page.getByRole("combobox", { name: "Showroom", exact: true }).selectOption("dealer-alexandria");
  const date = page.locator('select[name="date"]');
  await date.selectOption({ index: 1 });
  const selectedDate = await date.inputValue();
  await expect(summary).toContainText("BMW X5");
  await expect(summary).toContainText("Alexandria");
  await expect(summary).not.toContainText("BMW 3 Series");
  await evidence(page, "test-drive-en-390");
  await page.getByRole("button", { name: /request/i }).click();
  await expect(page.locator("main").getByRole("alert")).toBeVisible();
  await page.locator('input[name="name"]').fill("Demo Tester");
  await page.locator('input[name="phone"]').fill("01000000000");
  await page.locator("label.confirm").click();
  await page.getByRole("button", { name: /request/i }).click();
  await expect(page.getByText(/PM-TD-\d{6}/)).toBeVisible();
  const records = await page.evaluate(() => JSON.parse(localStorage.getItem("pharos:requests:v1") ?? "[]"));
  expect(records).toEqual([expect.objectContaining({ modelId: "bmw-x5", showroomId: "dealer-alexandria", date: selectedDate })]);
  expect(JSON.stringify(records)).not.toContain("Demo Tester");
  expect(JSON.stringify(records)).not.toContain("01000000000");
  await page.reload();
  await expect(date).toHaveValue(selectedDate);
  await expect(page.locator('input[name="name"]')).toHaveValue("");
});

test("theme, currency, and an honest WhatsApp disclosure", async ({ page }) => {
  await page.goto("/en");
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  const menu = page.getByRole("dialog");
  await menu.getByRole("button", { name: "Dark theme", exact: true }).click();
  await page.getByRole("button", { name: "USD", exact: true }).click();
  await expect(page.getByRole("button", { name: "USD", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await expect(menu.getByRole("button", { name: "USD", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await page.getByText("WhatsApp (demo)", { exact: true }).click();
  await expect(page.getByText("This concept showroom has no WhatsApp account connected.")).toBeVisible();
  expect(page.context().pages()).toHaveLength(1);
});

for (const [route, name] of [["/ar/cars", "cars-ar-320"], ["/en", "home-en-320"], ["/ar/configure/mini/countryman", "configurator-ar-320"], ["/en/compare?models=rr-cullinan,rr-ghost,rr-black-badge-cullinan", "comparison-en-320"]]) {
  test(`narrow screenshot and accessibility ${name}`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width: 320, height: 900 });
    await page.goto(route);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await evidence(page, name);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    await testInfo.attach("axe", { body: JSON.stringify(results.violations), contentType: "application/json" });
    expect(results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);
  });
}

test("light theme has no axe violations on the English and Arabic homepage", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto("/en");
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  const menu = page.getByRole("dialog");
  await menu.getByRole("button", { name: "Dark theme", exact: true }).click();
  await page.keyboard.press("Escape");
  for (const locale of ["en", "ar"]) {
    await page.goto(`/${locale}`);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    await testInfo.attach(`axe-${locale}-light`, { body: JSON.stringify(results.violations), contentType: "application/json" });
    expect.soft(results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);
  }
});

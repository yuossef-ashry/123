import { expect, test } from "@playwright/test";

test("Cooper technical data changes by trim and links to its market source", async ({ page }) => {
  await page.goto("/en/cars/mini/cooper-3-door");
  const specifications = page.locator("#specifications");
  await expect(specifications).toContainText("Israeli market car");
  await expect(specifications).toContainText(/1,452\s*mm/);
  await expect(specifications).toContainText(/6\s*l\/100 km/);
  await expect(specifications.getByRole("link", { name: /MINI Israel/ })).toHaveAttribute(
    "href",
    /^https:\/\/www\.mini\.co\.il\/.+\.pdf$/,
  );

  await specifications.getByRole("link", { name: "Cooper S" }).click();
  await expect(page).toHaveURL(/\?trim=mini-cooper-3-door-cooper-s#specifications$/);
  await expect(specifications).toContainText(/6\.4\s*l\/100 km/);
  await page.reload();
  await expect(specifications.getByRole("heading", { name: "The Cooper S" })).toBeVisible();

  await page.goto("/ar/cars/mini/cooper-3-door?trim=mini-cooper-3-door-cooper-s");
  await expect(specifications).toContainText("6.4");
  await expect(specifications).toContainText("وثائق الشركة المصنّعة");
});

test("market notes and manufacturer units are rendered for published figures", async ({ page }) => {
  const specifications = page.locator("#specifications");
  await page.goto("/en/cars/bmw/x5");
  await expect(specifications).toContainText(/650\s*L/);
  await expect(specifications).toContainText(/locally assembled xDrive40i M Sport/);
  await expect(specifications.getByRole("link", { name: /The new BMW X5 & iX/ })).toBeVisible();

  await page.goto("/en/cars/rolls-royce/black-badge-cullinan");
  await expect(specifications).toContainText(/600\s*PS/);
  await expect(specifications).not.toContainText(/600\s*hp/i);

  await page.goto("/en/cars/rolls-royce/ghost");
  await expect(specifications).toContainText(/563\s*bhp/);
  await expect(specifications).toContainText("15.3–15.7");

  await page.goto("/en/cars/rolls-royce/phantom?trim=rr-phantom-extended");
  await expect(specifications).toContainText(/571\s*PS/);
  await expect(specifications).toContainText("15.6–16.2");

  await page.goto("/en/cars/rolls-royce/cullinan");
  await expect(specifications).toContainText("16.0–16.8");
  await expect(specifications).not.toContainText("5,341");
  await expect(specifications).not.toContainText("0–100 km/h");
});

test("electric consumption shows the verified WLTP range and unit", async ({ page }) => {
  const cases = [
    ["/en/cars/bmw/i4", "14.7–18.3"],
    ["/en/cars/mini/aceman", "14.1–14.7"],
    ["/en/cars/mini/aceman?trim=mini-aceman-se", "14.0–14.8"],
    ["/en/cars/rolls-royce/spectre", "22.2–23.6"],
  ];
  for (const [path, value] of cases) {
    await page.goto(path);
    const specifications = page.locator("#specifications");
    await expect(specifications).toContainText(value);
    await expect(specifications).toContainText("kWh/100 km");
    await expect(specifications).toContainText("WLTP");
  }
});

test("brands derive the variant count from the catalogue", async ({ page }) => {
  await page.goto("/en/brands");
  await expect(page.getByText(/15 models and 24 variants/)).toBeVisible();
  await page.goto("/ar/brands");
  await expect(page.getByText(/15 طرازاً و24 فئة/)).toBeVisible();
});

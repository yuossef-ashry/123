import { expect, test, type Page } from "@playwright/test";

const cullinan = "Rolls-Royce Cullinan Series II";
const ghost = "Rolls-Royce Ghost";
const blackBadge = "Rolls-Royce Black Badge Cullinan Series II";
const sedan = "BMW 3 Series Sedan";

async function switchFromMenu(page: Page, menu: string, language: string) {
  await page.getByRole("button", { name: menu, exact: true }).click();
  await page.getByRole("dialog").getByRole("link", { name: language, exact: true }).click();
}

test("compare three models, switch languages, reload, remove and clear", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("/en/cars");
  await page.getByRole("button", { name: `Add ${cullinan} to the comparison`, exact: true }).click();
  await page.getByRole("button", { name: `Add ${ghost} to the comparison`, exact: true }).click();
  await page.locator(".cmprbar").getByRole("link", { name: /^Compare\b/ }).click();

  const picker = page.getByRole("combobox", { name: "Add a car", exact: true });
  const add = page.getByRole("button", { name: "Add", exact: true });
  const table = page.getByRole("table", { name: "Model comparison", exact: true });
  await expect(table.getByRole("columnheader")).toHaveCount(3);
  await expect(picker.getByRole("option", { name: ghost, exact: true })).toHaveCount(0);
  await expect(add).toBeDisabled();
  await picker.selectOption({ label: blackBadge });
  await add.click();
  await expect(table.getByRole("columnheader")).toHaveCount(4);
  await expect(table.getByRole("columnheader", { name: blackBadge, exact: true })).toBeVisible();
  await expect(picker).toBeDisabled();
  await expect(add).toBeDisabled();

  const power = table.getByRole("row").filter({ has: page.getByRole("rowheader", { name: /^Power\b/ }) });
  await expect(power).toHaveAttribute("data-differs", "true");
  await expect(power.getByRole("cell", { name: "420 kW" })).toHaveCount(1);
  await expect(power.getByRole("cell", { name: "441 kW" })).toHaveCount(1);
  const boot = table.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Boot", exact: true }) });
  await expect(boot).toHaveAttribute("data-differs", "false");
  await expect(boot.getByRole("cell", { name: "Not published", exact: true })).toHaveCount(3);
  await expect(table.getByRole("rowheader", { name: "0–100 km/h", exact: true })).toBeVisible();

  await page.reload();
  await expect(table.getByRole("columnheader")).toHaveCount(4);
  const modelIds = new URL(page.url()).searchParams.get("models");
  await switchFromMenu(page, "Menu", "العربية");
  await expect(page).toHaveURL((url) => url.pathname === "/ar/compare" && url.searchParams.get("models") === modelIds);
  await expect(page.getByRole("table", { name: "مقارنة الموديلات", exact: true }).getByRole("columnheader")).toHaveCount(4);
  await switchFromMenu(page, "القائمة", "English");
  await expect(page).toHaveURL((url) => url.pathname === "/en/compare" && url.searchParams.get("models") === modelIds);

  await page.getByRole("button", { name: `Remove ${ghost}`, exact: true }).click();
  await expect(table.getByRole("columnheader", { name: ghost, exact: true })).toHaveCount(0);
  await expect(picker).toBeFocused();
  await expect(picker.getByRole("option", { name: ghost, exact: true })).toHaveCount(1);
  const clear = page.getByRole("button", { name: "Clear", exact: true });
  await clear.click();
  await expect(table).toHaveCount(0);
  await expect(clear).toBeDisabled();
  await expect(page).toHaveURL((url) => url.searchParams.get("models") === "");
  await page.goto("/en/cars");
  await expect(page.getByRole("button", { name: `Add ${cullinan} to the comparison`, exact: true })).toHaveAttribute("aria-pressed", "false");
});

test("saved comparison matches equivalent options across trims and marks changed options", async ({ page }) => {
  const defaults = "paint=alpine-white&wheels=18-inch-light-alloy&interior=black-leather";
  await page.goto(`/en/configure/bmw/3-series?variant=bmw-3-series-318i&${defaults}`);
  await page.getByRole("button", { name: /Save configuration/ }).click();
  await expect(page.getByRole("link", { name: /Resume/ })).toHaveCount(1);
  await page.goto(`/en/configure/bmw/5-series?variant=bmw-5-series-520i&${defaults}`);
  await page.getByRole("button", { name: /Cognac leather/ }).click();
  await page.getByRole("button", { name: /Save configuration/ }).click();
  await expect(page.getByRole("link", { name: /Resume/ })).toHaveCount(2);
  await page.getByRole("link", { name: "Compare saved builds", exact: true }).click();

  const table = page.getByRole("table", { name: "Compare saved builds", exact: true });
  const paint = table.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Paint", exact: true }) });
  const wheels = table.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Wheels", exact: true }) });
  const interior = table.getByRole("row").filter({ has: page.getByRole("rowheader", { name: /^Interior\b/ }) });
  await expect(paint).toHaveAttribute("data-differs", "false");
  await expect(paint.getByRole("cell", { name: /Alpine White/ })).toHaveCount(2);
  await expect(wheels).toHaveAttribute("data-differs", "false");
  await expect(wheels.getByRole("cell", { name: /18-inch light alloy/ })).toHaveCount(2);
  await expect(interior).toHaveAttribute("data-differs", "true");
  await expect(interior.getByRole("cell", { name: /Black leather/ })).toHaveCount(1);
  await expect(interior.getByRole("cell", { name: /Cognac leather/ })).toHaveCount(1);
  await page.reload();
  await expect(interior).toHaveAttribute("data-differs", "true");
});

test("favourites carry the chosen trim and persist across pages, reload and locale", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("/en/cars?view=grid&marque=bmw");
  await page.getByRole("button", { name: `Add ${sedan} to favourites`, exact: true }).click();
  await expect(page.getByRole("button", { name: `Remove ${sedan} from favourites`, exact: true })).toHaveAttribute("aria-pressed", "true");

  const trim = "bmw-3-series-m340i-xdrive";
  await page.goto(`/en/cars/bmw/3-series?trim=${trim}`);
  await page.getByRole("button", { name: `Remove ${sedan} from favourites`, exact: true }).click();
  await page.getByRole("button", { name: `Add ${sedan} to favourites`, exact: true }).click();
  await expect(page.getByRole("button", { name: `Remove ${sedan} from favourites`, exact: true })).toHaveAttribute("aria-pressed", "true");

  await page.goto("/ar/wishlist");
  const favourites = page.getByRole("region", { name: "المفضلة", exact: true });
  const model = favourites.getByRole("link", { name: new RegExp(sedan) });
  await expect(model).toHaveAttribute("href", `/ar/cars/bmw/3-series?trim=${trim}`);
  await page.reload();
  await expect(model).toBeVisible();
  await favourites.getByRole("button", { name: `أزل ${sedan} من المفضلة`, exact: true }).click();
  await expect(favourites.getByRole("heading", { name: "المفضلة", exact: true })).toBeFocused();
  await expect(favourites.getByText("لم تضف أي سيارة إلى المفضلة بعد.")).toBeVisible();
  await page.reload();
  await expect(model).toHaveCount(0);
});

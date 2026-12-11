import { expect, test } from "@playwright/test";

const configurator = "/en/configure/bmw/3-series";
const m340i = "bmw-3-series-m340i-xdrive";

test("trim and selections survive price updates, history, reload and both language switches", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto(configurator);

  const trim = page.getByRole("button", { name: "M340i xDrive", exact: true });
  const total = page.locator(".csum .tot");
  await trim.click();
  await expect(total).toHaveText(/3,900,000/);
  await page.getByRole("button", { name: "Black Sapphire", exact: true }).click();
  await expect(trim).toHaveAttribute("aria-pressed", "true");
  await expect(total).toHaveText(/3,945,000/);
  await page.getByRole("button", { name: /19-inch M light alloy/ }).click();
  await page.getByRole("button", { name: /Cognac leather/ }).click();
  await expect(total).toHaveText(/4,070,000/);
  await expect(page).toHaveURL(new RegExp(`variant=${m340i}.*interior=cognac-leather`));

  await page.goBack();
  await expect(total).toHaveText(/4,015,000/);
  await page.goForward();
  await expect(total).toHaveText(/4,070,000/);
  await page.reload();
  await expect(page.getByRole("button", { name: /Cognac leather/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await page.getByRole("dialog").getByRole("link", { name: "العربية" }).click();
  await expect(page).toHaveURL(new RegExp(`/ar/configure/bmw/3-series\\?variant=${m340i}`));
  await expect(trim).toHaveAttribute("aria-pressed", "true");
  await expect(total).toHaveText(/4,070,000/);
  await page.getByRole("button", { name: "القائمة", exact: true }).click();
  await page.getByRole("dialog").getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL(new RegExp(`/en/configure/bmw/3-series\\?variant=${m340i}`));
  await expect(total).toHaveText(/4,070,000/);
});

test("saving, resuming, editing and resetting a build keep its real total", async ({ page }) => {
  await page.goto(configurator);
  const total = page.locator(".csum .tot");

  await page.getByRole("button", { name: "Black Sapphire", exact: true }).click();
  await page.getByRole("button", { name: /Cognac leather/ }).click();
  await page.getByRole("button", { name: /M Sport package/ }).click();
  await expect(page.getByRole("button", { name: /19-inch M light alloy/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(total).toHaveText(/2,490,000/);
  await page.getByRole("button", { name: /Comfort package/ }).click();
  await expect(page.getByRole("button", { name: /M Sport package/ })).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await expect(total).toHaveText(/2,450,000/);
  await page.getByRole("button", { name: /Save configuration/ }).click();

  await expect(page).toHaveURL(/\/en\/wishlist$/);
  await expect(page.locator(".ccard .ft")).toContainText("2,450,000");
  await page.reload();
  await page.getByRole("link", { name: /Resume/ }).click();
  await expect(total).toHaveText(/2,450,000/);
  await expect(page.getByRole("button", { name: /Comfort package/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await page.getByRole("button", { name: /All-weather floor mats/ }).click();
  await expect(total).toHaveText(/2,468,000/);
  await page.getByRole("button", { name: /Save configuration/ }).click();
  await expect(page.locator(".ccard .ft")).toHaveCount(1);
  await expect(page.locator(".ccard .ft")).toContainText("2,468,000");
  await page.getByRole("link", { name: /Resume/ }).click();
  await expect(page.getByRole("button", { name: /All-weather floor mats/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(total).toHaveText(/2,468,000/);

  const menu = page.getByRole("dialog");
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await menu.getByRole("button", { name: "USD", exact: true }).click();
  await expect(menu.getByRole("button", { name: "USD", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(total).not.toHaveText(/2,468,000/);
  await page.reload();
  await expect(page.getByRole("button", { name: /All-weather floor mats/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  const egp = menu.getByRole("button", { name: "EGP", exact: true });
  await egp.click();
  await expect(egp).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await expect(total).toHaveText(/2,468,000/);

  await page.getByRole("button", { name: "Start again", exact: true }).click();
  await expect(total).toHaveText(/2,200,000/);
  await expect(page.getByRole("button", { name: /All-weather floor mats/ })).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await page.reload();
  await expect(page.getByRole("button", { name: "318i", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(total).toHaveText(/2,200,000/);
});

test("legacy links preserve the active trim and repair invalid option IDs without charging for them", async ({
  page,
}) => {
  await page.goto(
    `${configurator}?trim=${m340i}&colour=black-sapphire&packages=retired&accessories=acc-charging-cable`,
  );
  await expect(page.getByRole("button", { name: "M340i xDrive", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByRole("button", { name: "Black Sapphire", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator(".crule")).toContainText(
    "Some selections in this build are unavailable or incompatible",
  );
  await expect(page.locator(".csum .tot")).toHaveText(/3,945,000/);

  await page.getByRole("button", { name: "Start again", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`variant=${m340i}.*paint=alpine-white`));
  const params = new URL(page.url()).searchParams;
  expect(params.has("trim")).toBe(false);
  expect(params.has("packages")).toBe(false);
  expect(params.has("accessories")).toBe(false);
  await expect(page.locator(".csum .tot")).toHaveText(/3,900,000/);
});

test("Phantom shows matching captions for prepared renders and fixed reference photos", async ({
  page,
}) => {
  await page.goto("/en/configure/rolls-royce/phantom");
  const paintPreview = page.locator(".cfgstage img");
  await expect(paintPreview).toHaveAttribute("src", /phantom-diamond-black\.png$/);
  await expect(page.locator(".crule")).toContainText("rule is invented");

  await page.getByRole("button", { name: "English White", exact: true }).click();
  await expect(paintPreview).toHaveAttribute("src", /phantom-english-white\.png$/);
  await expect(page.getByRole("button", { name: /Black leather/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator(".photonote")).toContainText("Illustrative paint preview");

  await page.getByRole("button", { name: "Tempest Grey", exact: true }).click();
  await expect(paintPreview).toHaveAttribute("src", /models\/phantom\.jpg$/);
  await expect(page.locator(".photonote")).toContainText("Reference photo");

  await page.getByRole("link", { name: "العربية", exact: true }).click();
  await expect(page).toHaveURL(/\/ar\/configure\/rolls-royce\/phantom.*paint=tempest-grey/);
  await expect(page.locator(".crule")).toContainText("قاعدة توضيحية وضعها المشروع");
});

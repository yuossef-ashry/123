import { expect, test } from "@playwright/test";

test("checkout offers a way to start a build before showing the simulation form", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  for (const [locale, label] of [
    ["en", "Back to the catalogue"],
    ["ar", "عودة إلى الكتالوج"],
  ] as const) {
    await page.goto(`/${locale}/checkout`);
    await expect(page.getByRole("link", { name: label, exact: true })).toHaveAttribute(
      "href",
      `/${locale}/cars`,
    );
    await expect(page.locator("main form")).toHaveCount(0);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  }
});

test("checkout prices the saved build and completes its validation and demo entirely in the page", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("/en/configure/bmw/3-series");
  await page.getByRole("button", { name: "Black Sapphire", exact: true }).click();
  await page.getByRole("button", { name: /All-weather floor mats/ }).click();
  await expect(page.locator(".csum .tot")).toContainText("2,263,000");
  await page.getByRole("button", { name: /Save configuration/ }).click();
  await expect(page).toHaveURL(/\/en\/wishlist$/);
  await page.getByRole("link", { name: /Preview reservation demo/ }).click();
  await expect(page).toHaveURL(/\/en\/checkout$/);
  await expect(page.locator(".cogrid .col.l")).toContainText("Black Sapphire");
  await expect(page.locator(".cogrid .col.l")).toContainText("All-weather floor mats");
  await expect(page.locator(".cogrid .cotot")).toContainText("2,263,000");

  const outbound: string[] = [];
  const origin = new URL(page.url()).origin;
  page.on("request", (request) => {
    if (!["GET", "HEAD"].includes(request.method()) || new URL(request.url()).origin !== origin) {
      outbound.push(`${request.method()} ${request.url()}`);
    }
  });

  const name = page.getByLabel("Full name", { exact: true });
  const phone = page.getByLabel("Mobile", { exact: true });
  const email = page.getByLabel("Email (optional)", { exact: true });
  const submit = page.getByRole("button", { name: "Simulate reservation", exact: true });
  const consent = page.getByRole("checkbox");
  await email.fill("not-an-email");
  await submit.click();
  await expect(page.locator("main form").getByRole("alert")).toBeFocused();
  await expect(name).toHaveAttribute("aria-invalid", "true");
  await expect(email).toHaveAccessibleDescription(
    "Enter a valid email address, or leave it empty.",
  );
  await expect(consent).toHaveAccessibleDescription("Please confirm to continue.");

  const sampleDetails = ["Checkout Example", "01000000000", "checkout@example.test"];
  await name.fill(sampleDetails[0]);
  await phone.fill(sampleDetails[1]);
  await email.fill(sampleDetails[2]);
  await page.getByRole("combobox", { name: "Showroom", exact: true }).selectOption({ index: 1 });
  await page.getByRole("combobox", { name: "Date", exact: true }).selectOption({ index: 1 });
  await page.locator("label.confirm").click();
  await expect(consent).toBeChecked();
  await submit.click();
  await expect(page.getByText("Simulation complete", { exact: true })).toBeVisible();
  const reference = page.getByText(/^PR-\d{6}$/);
  await expect(reference).toBeVisible();
  await expect(page.locator(".cotot")).toBeFocused();
  const persistentState = await page.evaluate(() =>
    JSON.stringify({
      local: { ...localStorage },
      session: { ...sessionStorage },
      cookies: document.cookie,
    }),
  );
  for (const value of [...sampleDetails, await reference.innerText()]) {
    expect(persistentState).not.toContain(value);
  }
  await page.reload();
  await expect(reference).toHaveCount(0);
  await expect(name).toHaveValue("");
  await expect(phone).toHaveValue("");
  await expect(email).toHaveValue("");
  await expect(page.locator(".cogrid .cotot")).toContainText("2,263,000");
  expect(outbound).toEqual([]);

  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto("/ar/checkout");
  await expect(page.getByRole("button", { name: "محاكاة الحجز", exact: true })).toBeEnabled();
  await expect(page.locator(".cogrid .cotot")).toContainText("2,263,000");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    ),
  ).toBeLessThanOrEqual(1);
});

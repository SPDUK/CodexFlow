import { expect, test } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";

const evidenceDir = "ai/flows/flowie-treat-checkout/2026-04-26";

async function capture(page, name: string) {
  await page.screenshot({ path: `${evidenceDir}/${name}`, fullPage: true });
}

test("user can buy puppy treats for Flowie and validate the mocked checkout request", async ({ page }) => {
  await mkdir(evidenceDir, { recursive: true });

  await page.goto("/index.html#home");
  await expect(page.getByTestId("home-page")).toBeVisible();
  await expect(page.getByTestId("placeholder-landing-puppy")).toBeVisible();
  await capture(page, "01-home.png");

  await page.getByTestId("start-shopping").click();
  await expect(page.getByTestId("shop-page")).toBeVisible();
  await expect(page.getByTestId("placeholder-shop-treat-sun-star-biscuit")).toBeVisible();
  await capture(page, "02-shop.png");

  await page.getByTestId("add-sun-star-biscuit").click();
  await page.getByTestId("add-peach-cloud-mochi").click();
  await page.getByTestId("shop-review-cart").click();

  await expect(page.getByTestId("cart-page")).toBeVisible();
  await expect(page.getByTestId("quantity-sun-star-biscuit")).toHaveText("1");
  await capture(page, "03-cart-initial.png");

  await page.getByTestId("increase-sun-star-biscuit").click();
  await expect(page.getByTestId("quantity-sun-star-biscuit")).toHaveText("2");

  await page.getByTestId("continue-shopping").click();
  await page.getByTestId("add-mint-sparkle-pop").click();
  await page.getByTestId("nav-cart").click();

  await expect(page.getByTestId("summary-item-count")).toHaveText("4");
  await expect(page.getByTestId("summary-subtotal")).toHaveText("$19.00");
  await capture(page, "04-cart-updated.png");

  await page.getByTestId("checkout-button").click();
  await expect(page.getByTestId("success-page")).toBeVisible();
  await expect(page.getByTestId("order-id")).toHaveText("flowie-001");
  await capture(page, "05-success.png");

  const latestRequest = page.getByTestId("mock-request-log");
  const request = JSON.parse(await latestRequest.innerText());
  const quantities = Object.fromEntries(request.body.items.map((item: { productId: string; quantity: number }) => [item.productId, item.quantity]));

  expect(request.url).toBe("/api/checkout");
  expect(request.method).toBe("POST");
  expect(request.status).toBe(201);
  expect(request.body.puppy).toBe("Flowie");
  expect(request.body.currency).toBe("USD");
  expect(request.body.totals).toEqual({ itemCount: 4, subtotal: 19 });
  expect(quantities).toEqual({
    "sun-star-biscuit": 2,
    "peach-cloud-mochi": 1,
    "mint-sparkle-pop": 1,
  });
  expect(request.validation).toEqual({ ok: true, errors: [] });

  await writeFile(
    `${evidenceDir}/run.md`,
    [
      "# Flowie Treat Checkout Run",
      "",
      "- Date: 2026-04-26",
      "- URL: http://127.0.0.1:4173/index.html#home",
      "- Tool: Playwright E2E",
      "- Status: pass",
      "- Screenshots: 01-home.png, 02-shop.png, 03-cart-initial.png, 04-cart-updated.png, 05-success.png",
      "",
    ].join("\n"),
    "utf8",
  );
});

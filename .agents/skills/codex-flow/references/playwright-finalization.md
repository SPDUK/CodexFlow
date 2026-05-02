# Playwright Finalization

Use this reference only after the user approves turning a verified flow into an E2E test.

## Generation Rules

- Derive the test from the latest verified markdown flow.
- Keep test names user-centered: `test("user can complete checkout", ...)`.
- Use `page.getByTestId`, `page.getByRole`, or `page.getByLabel` before CSS selectors.
- Keep test data isolated and repeatable.
- Avoid arbitrary sleeps. Prefer locator assertions and URL assertions.
- Capture screenshots at major milestones using deterministic filenames.

## Suggested Test Shape

```ts
import { expect, test } from "@playwright/test";

test("user can complete checkout", async ({ page }) => {
  await page.goto("/login");
  await page.getByTestId("email").fill(process.env.E2E_USER_EMAIL!);
  await page.getByTestId("password").fill(process.env.E2E_USER_PASSWORD!);
  await page.getByTestId("login-button").click();
  await expect(page).toHaveURL(/products/);
});
```

## Screenshot Capture

Save screenshots beside the flow document, not inside Playwright's transient output directory:

```ts
await page.screenshot({ path: "ai/flows/checkout/2026-04-25/01-login.png", fullPage: true });
```

Capture after:

- Initial loaded state
- Each major user decision
- Final success or failure state

## Verification Order

1. Run the generated spec alone.
2. Fix test-only issues without changing feature behavior unless a real bug is found.
3. Run the repo's full E2E command if available.
4. Update the flow evidence section and run notes.

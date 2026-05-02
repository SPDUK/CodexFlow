# Repo E2E Finalization

Use this reference only after the user approves turning a verified flow into a long-term repo test.

Codex Flow does not own a separate browser runner. Prefer the repository's existing E2E framework and scripts. If the repo already uses Playwright, align with that setup. If the repo uses another framework, adapt to the existing framework. If no E2E framework exists, ask before adding one.

## Generation Rules

- Derive the test from the latest verified markdown flow.
- Keep test names user-centered, such as `user can complete checkout`.
- Prefer stable selectors: test IDs, accessible roles, labels, and stable visible text.
- Keep test data isolated and repeatable.
- Avoid arbitrary sleeps. Prefer framework-native locator assertions and URL assertions.
- Capture screenshots at major milestones only when the repo test setup supports screenshot output.

## Playwright Repos

When the consuming repo already uses Playwright, follow its existing config, fixtures, routes, screenshot conventions, and commands.

Suggested shape for Playwright repos:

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

## Evidence Storage

Save durable evidence beside the flow document when the repo tooling supports it:

```text
ai/flows/checkout/<timestamp>/01-login.png
ai/flows/checkout/<timestamp>/run.md
ai/flows/checkout/<timestamp>/evidence.json
```

Only reference screenshot and log artifacts that the active Codex or repo tooling actually produced.

## Verification Order

1. Re-run the markdown flow through Codex browser or existing repo automation.
2. Generate or update the repo test only after explicit approval.
3. Run the specific repo test first.
4. Run the broader E2E command if the repo has one and time allows.
5. Update the flow evidence section and run notes.

# Flow Schema

Use this reference when writing or updating files in `ai/flows/`.

## Required Sections

Each flow must contain these headings in this order:

1. `# Flow: <name>`
2. `## Purpose`
3. `## Preconditions`
4. `## Steps`
5. `## Assertions`
6. `## Evidence`
7. `## Recovery`

## Writing Rules

- Keep steps imperative and observable.
- Put one UI action per numbered step.
- Use app-relative URLs unless the app requires an absolute URL.
- Use placeholders for secrets or test data, such as `{test_user.email}`.
- Prefer selectors that can survive copy, styling, and layout changes.
- Do not record passwords, tokens, session cookies, or live customer data.

## Step Verbs

Use these verbs for predictable execution:

- `Navigate to`
- `Click`
- `Type`
- `Select`
- `Upload`
- `Wait for`
- `Assert`

## Assertions

Assertions must describe user-visible outcomes:

- URL contains `/success`
- `[data-testid="save-status"]` is visible
- Text `Saved` appears
- Button `Submit` is disabled
- Mock request log contains `"method": "POST"`
- Mock request log contains the expected payload total

Avoid assertions that depend on implementation details unless the user specifically asks for them.

## Mocked Request Flows

For demo apps or local-only features, treat a mocked request as part of the user-visible contract when it proves the flow:

- Record the mocked request in a visible request log or deterministic test hook.
- Assert the request URL and HTTP method.
- Assert key body fields, such as selected product IDs, quantities, user or mascot name, and totals.
- Assert the mock validation result, such as `"ok": true`.
- Do not assert timestamps or generated IDs unless they are deterministic.

## Evidence Folder

Evidence for `ai/flows/<name>.md` lives beside the file:

```text
ai/flows/<name>/<yyyy-mm-dd>/
  01-start.png
  02-action-name.png
  run.md
```

`run.md` should include:

- Date
- Environment URL
- Commit or branch if available
- Browser/tool used
- Pass/fail status
- Notes about skipped or flaky steps

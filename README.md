# QA Automation Portfolio — Playwright + TypeScript

End-to-end, API and accessibility tests written the way I build suites at work:
page objects exposed as fixtures, one login per run, data-driven negative cases,
contract validation for APIs, known bugs tracked as code, and a sharded CI with a
published HTML report.

**Apps under test (public demos):** [Sauce Demo](https://www.saucedemo.com) for UI and
[Restful Booker](https://restful-booker.herokuapp.com) for API.

## Run it

```sh
npm ci
npx playwright install chromium
npm test              # everything: desktop + mobile UI, accessibility, API
npm run test:ui       # UI only
npm run test:api      # API only
npm run report        # open the last HTML report
```

## What is covered

| Area | Specs | Highlights |
|---|---|---|
| Login | `tests/ui/login.spec.ts` | Happy path plus 4 data-driven negative cases; route protection |
| Inventory | `tests/ui/inventory.spec.ts` | Sorting by price and name; cart badge state |
| Checkout | `tests/ui/checkout.spec.ts` | Full purchase with `test.step`; totals checked in cents |
| Known bugs | `tests/ui/known-bugs.spec.ts` | `problem_user` defects tracked with `test.fail()` |
| Network | `tests/ui/network.spec.ts` | Image CDN outage via `page.route`; failed-request watcher |
| Accessibility | `tests/a11y/accessibility.spec.ts` | axe-core WCAG 2.1 AA scan, full report attached |
| API | `tests/api/booking.spec.ts` | CRUD with token auth and zod response contracts |

UI specs run on two projects, **desktop Chrome** and **Pixel 7**, from the same code.

## Design decisions

- **Page objects as fixtures** (`src/fixtures/test.ts`). Tests ask for `checkoutPage` and get one bound
  to their own page, so there is no `new` and no shared state between tests.
- **Log in once.** A `setup` project logs in through the UI and saves `storageState`. UI projects depend on
  it and start authenticated. Only the login specs pay for the login screen; they reset the state themselves.
- **Locators:** `getByTestId` (the app's `data-test` attribute) and `getByRole`. No CSS chains or XPath,
  so the tests survive layout changes.
- **Web-first assertions only** (`toHaveText`, `toHaveCount`, `expect.poll`) and no fixed sleeps. ESLint
  enforces it, along with `missing-playwright-await`, the most common source of flaky tests.
- **Known bugs live in code.** `test.fail()` documents a defect. When it gets fixed, the test passes
  unexpectedly, the run fails, and the annotation is removed, so a known bug never hides a new one.
- **Contracts, not just status codes.** API responses are parsed with zod schemas, so a change in
  shape fails with a precise message.
- **External services are treated as such.** The API suite pings first and skips with a reason if the
  shared demo server is down, instead of reporting a false product failure.
- **Money in cents.** Totals are compared as integers to avoid floating-point noise.

## Bugs this suite found

| ID | Where | What |
|---|---|---|
| BUG-001 | problem_user, inventory | Every product shows the same image |
| BUG-002 | problem_user, checkout | Typing a last name overwrites the first name |
| BUG-003 | Deep link `/inventory.html` | The page renders, but the server answers HTTP 404 |

## CI

`.github/workflows/playwright.yml` runs lint and typecheck, then the suite in **3 parallel shards**
(blob reports). It merges them into one HTML report and publishes that report to GitHub Pages from `main`.
Failures keep traces, screenshots and videos. The suite also runs on weekday mornings, so changes in the
apps under test show up even without a commit.

## Structure

```
src/
  pages/      page objects (locators + user actions, no assertions)
  fixtures/   test.extend with the page objects
  api/        API client + zod contracts
  data/       users and test-data builders
tests/
  setup/      login once, save storageState
  ui/         UI specs (desktop + mobile)
  a11y/       accessibility scans
  api/        API specs
```

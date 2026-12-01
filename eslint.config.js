import js from "@eslint/js";
import tseslint from "typescript-eslint";
import playwright from "eslint-plugin-playwright";

export default tseslint.config(
  { ignores: ["node_modules", "playwright-report", "test-results", "blob-report"] },
  js.configs.recommended,
  ...tseslint.configs.strict,
  {
    files: ["tests/**/*.ts"],
    ...playwright.configs["flat/recommended"],
    rules: {
      ...playwright.configs["flat/recommended"].rules,
      // A missing await is the #1 source of flaky Playwright tests.
      "playwright/missing-playwright-await": "error",
      "playwright/no-wait-for-timeout": "error",
      "playwright/no-force-option": "error",
    },
  },
);

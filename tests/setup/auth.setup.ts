import { test as setup, expect } from "@playwright/test";
import { LoginPage } from "@pages/login-page";
import { PASSWORD, USERS } from "@data/users";
import { STORAGE_STATE } from "../../playwright.config";

/**
 * Logs in through the UI once and saves the session. Every UI test then starts
 * already authenticated, so only the login specs pay for the login screen.
 */
setup("authenticate as standard user", async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto();
  await login.login(USERS.standard, PASSWORD);
  await expect(page).toHaveURL(/inventory\.html/);
  await page.context().storageState({ path: STORAGE_STATE });
});

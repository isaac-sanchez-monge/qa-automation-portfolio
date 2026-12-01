import { test, expect } from "@fixtures/test";
import { PASSWORD, USERS } from "@data/users";

// Login specs must start logged out, whatever the project's storageState says.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe("Login", () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test("standard user reaches the inventory", { tag: "@smoke" }, async ({ loginPage, inventoryPage, page }) => {
    await loginPage.login(USERS.standard, PASSWORD);
    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.items).toHaveCount(6);
  });

  // Data-driven negative cases: one test per row, each with its own name in the report.
  const invalid = [
    { title: "locked-out user", user: USERS.lockedOut, password: PASSWORD, message: "Sorry, this user has been locked out." },
    { title: "wrong password", user: USERS.standard, password: "wrong", message: "Username and password do not match" },
    { title: "empty username", user: "", password: PASSWORD, message: "Username is required" },
    { title: "empty password", user: USERS.standard, password: "", message: "Password is required" },
  ];

  for (const row of invalid) {
    test(`shows an error for ${row.title}`, async ({ loginPage, page }) => {
      await loginPage.login(row.user, row.password);
      await expect(loginPage.error).toContainText(row.message);
      await expect(page).not.toHaveURL(/inventory\.html/);
    });
  }

  test("protected pages redirect to login when there is no session", async ({ page, loginPage }) => {
    await page.goto("/inventory.html");
    await expect(loginPage.error).toContainText("You can only access '/inventory.html' when you are logged in");
  });
});

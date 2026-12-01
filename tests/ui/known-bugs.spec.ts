import { test, expect } from "@fixtures/test";
import { PASSWORD, USERS } from "@data/users";

/**
 * "problem_user" ships real UI bugs on purpose. These tests document them:
 * test.fail() means "this is expected to fail until the bug is fixed". The day
 * the bug is fixed the test starts passing, Playwright reports it as unexpected,
 * and someone removes the annotation. A known bug never hides a new one.
 */
test.use({ storageState: { cookies: [], origins: [] } });

test.describe("Known bugs (problem_user)", () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login(USERS.problem, PASSWORD);
  });

  test("every product shows its own image", async ({ page, inventoryPage }) => {
    test.fail(true, "BUG-001: problem_user sees the same image for every product");
    // Wait for the list first: reading zero images would "pass" for the wrong reason.
    await expect(inventoryPage.items).toHaveCount(6);
    const sources = await page.locator(".inventory_item_img img").evaluateAll((imgs) => imgs.map((img) => img.getAttribute("src")));
    expect(new Set(sources).size).toBe(sources.length);
  });

  test("last name keeps what the user typed", async ({ inventoryPage, cartPage, checkoutPage }) => {
    test.fail(true, "BUG-002: typing in Last Name overwrites First Name for problem_user");
    await inventoryPage.addToCart("Sauce Labs Backpack");
    await inventoryPage.openCart();
    await cartPage.checkout.click();
    await checkoutPage.lastName.fill("Tester");
    await expect(checkoutPage.lastName).toHaveValue("Tester");
  });
});

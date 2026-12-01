import { test, expect } from "@fixtures/test";
import { CheckoutPage } from "@pages/checkout-page";
import { buildCustomer } from "@data/checkout";

test.describe("Checkout", () => {
  test("buys two products and the totals add up", { tag: "@smoke" }, async ({ page, inventoryPage, cartPage, checkoutPage }) => {
    await inventoryPage.goto();

    await test.step("add two products", async () => {
      await inventoryPage.addToCart("Sauce Labs Backpack");
      await inventoryPage.addToCart("Sauce Labs Onesie");
      await inventoryPage.openCart();
      await expect(cartPage.items).toHaveCount(2);
    });

    await test.step("fill the customer information", async () => {
      await cartPage.checkout.click();
      await checkoutPage.fillInformation(buildCustomer());
      await expect(page).toHaveURL(/checkout-step-two/);
    });

    await test.step("subtotal = sum of items, total = subtotal + tax", async () => {
      // allTextContents() does NOT wait. Without this web-first assertion the
      // prices were sometimes read before the overview rendered (flaky: 0 vs 3798).
      await expect(checkoutPage.itemPrices).toHaveCount(2);
      const prices = (await checkoutPage.itemPrices.allTextContents()).map((t) => CheckoutPage.money(t));
      const subtotal = CheckoutPage.money(await checkoutPage.subtotal.textContent());
      const tax = CheckoutPage.money(await checkoutPage.tax.textContent());
      const total = CheckoutPage.money(await checkoutPage.total.textContent());

      // Money is compared in cents to avoid floating point noise (0.1 + 0.2).
      const cents = (n: number) => Math.round(n * 100);
      expect(cents(subtotal)).toBe(prices.reduce((sum, p) => sum + cents(p), 0));
      expect(cents(total)).toBe(cents(subtotal) + cents(tax));
    });

    await test.step("finish the order", async () => {
      await checkoutPage.finish.click();
      await expect(checkoutPage.completeHeader).toHaveText("Thank you for your order!");
      await expect(inventoryPage.cartBadge).toBeHidden();
    });
  });

  test("customer information is required", async ({ inventoryPage, cartPage, checkoutPage }) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart("Sauce Labs Backpack");
    await inventoryPage.openCart();
    await cartPage.checkout.click();

    await checkoutPage.fillInformation(buildCustomer({ postalCode: "" }));
    await expect(checkoutPage.error).toContainText("Postal Code is required");
  });
});

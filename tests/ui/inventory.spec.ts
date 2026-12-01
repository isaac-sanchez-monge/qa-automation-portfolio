import { test, expect } from "@fixtures/test";

test.describe("Inventory", () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test("sorts by price, low to high and high to low", async ({ inventoryPage }) => {
    await inventoryPage.sortBy("lohi");
    const ascending = await inventoryPage.priceValues();
    expect(ascending).toEqual([...ascending].sort((a, b) => a - b));

    await inventoryPage.sortBy("hilo");
    const descending = await inventoryPage.priceValues();
    expect(descending).toEqual([...descending].sort((a, b) => b - a));
  });

  test("sorts by name, Z to A", async ({ inventoryPage }) => {
    const expected = (await inventoryPage.names.allTextContents()).sort().reverse();
    await inventoryPage.sortBy("za");
    // Web-first assertion: retries until the list re-renders in the new order.
    await expect(inventoryPage.names).toHaveText(expected);
  });

  test("cart badge follows adds and removes", async ({ inventoryPage, page }) => {
    await expect(inventoryPage.cartBadge).toBeHidden();
    await inventoryPage.addToCart("Sauce Labs Backpack");
    await inventoryPage.addToCart("Sauce Labs Bike Light");
    await expect(inventoryPage.cartBadge).toHaveText("2");

    await page.getByTestId("remove-sauce-labs-backpack").click();
    await expect(inventoryPage.cartBadge).toHaveText("1");
  });
});

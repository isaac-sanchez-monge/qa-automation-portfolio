import { test, expect } from "@fixtures/test";

test.describe("Network control", () => {
  test("the inventory still works when product images fail to load", async ({ page, inventoryPage }) => {
    // Abort every image request: a CDN outage should not break the shop.
    await page.route(/\.(png|jpe?g|svg|webp)$/, (route) => route.abort());
    await inventoryPage.goto();

    await expect(inventoryPage.items).toHaveCount(6);
    await inventoryPage.addToCart("Sauce Labs Backpack");
    await expect(inventoryPage.cartBadge).toHaveText("1");
  });

  test("no script, style or image request fails during a visit", async ({ page, inventoryPage }) => {
    const failures: string[] = [];
    page.on("response", (response) => {
      const ownHost = new URL(response.url()).hostname.endsWith("saucedemo.com");
      // The HTML document itself is covered by the known-issue test below.
      if (ownHost && response.request().resourceType() !== "document" && response.status() >= 400) {
        failures.push(`${response.status()} ${response.url()}`);
      }
    });
    await inventoryPage.goto();
    await expect(inventoryPage.items).toHaveCount(6);
    expect(failures).toEqual([]);
  });

  test("a deep link to the inventory answers HTTP 200", async ({ page, inventoryPage }) => {
    // Found by this suite: the page renders, but the server answers 404 for
    // /inventory.html. Crawlers, monitors and link checkers would see it as broken.
    test.fail(true, "BUG-003: /inventory.html returns HTTP 404 while the SPA still renders");
    const response = await page.goto("/inventory.html");
    await expect(inventoryPage.items).toHaveCount(6);
    expect(response?.status()).toBe(200);
  });
});

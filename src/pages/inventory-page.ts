import type { Locator, Page } from "@playwright/test";

export type SortOption = "az" | "za" | "lohi" | "hilo";

export class InventoryPage {
  readonly items: Locator;
  readonly names: Locator;
  readonly prices: Locator;
  readonly sort: Locator;
  readonly cartLink: Locator;
  readonly cartBadge: Locator;

  constructor(private readonly page: Page) {
    this.items = page.getByTestId("inventory-item");
    this.names = page.getByTestId("inventory-item-name");
    this.prices = page.getByTestId("inventory-item-price");
    this.sort = page.getByTestId("product-sort-container");
    this.cartLink = page.getByTestId("shopping-cart-link");
    this.cartBadge = page.getByTestId("shopping-cart-badge");
  }

  async goto() {
    await this.page.goto("/inventory.html");
  }

  async sortBy(option: SortOption) {
    await this.sort.selectOption(option);
  }

  /** Prices as numbers, in the order they are shown ("$29.99" -> 29.99). */
  async priceValues(): Promise<number[]> {
    const texts = await this.prices.allTextContents();
    return texts.map((t) => Number(t.replace("$", "")));
  }

  /** Adds a product by its visible name, so tests read like the user story. */
  async addToCart(productName: string) {
    const card = this.items.filter({ has: this.page.getByText(productName, { exact: true }) });
    await card.getByRole("button", { name: "Add to cart" }).click();
  }

  async openCart() {
    await this.cartLink.click();
  }
}

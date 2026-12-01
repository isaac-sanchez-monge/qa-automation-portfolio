import type { Locator, Page } from "@playwright/test";

export class CartPage {
  readonly items: Locator;
  readonly checkout: Locator;

  constructor(private readonly page: Page) {
    this.items = page.getByTestId("inventory-item");
    this.checkout = page.getByTestId("checkout");
  }

  async remove(productName: string) {
    const row = this.items.filter({ has: this.page.getByText(productName, { exact: true }) });
    await row.getByRole("button", { name: "Remove" }).click();
  }
}

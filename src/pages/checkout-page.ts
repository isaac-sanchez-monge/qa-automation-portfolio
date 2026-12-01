import type { Locator, Page } from "@playwright/test";
import type { Customer } from "@data/checkout";

/** Covers the three checkout steps: information, overview and confirmation. */
export class CheckoutPage {
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly postalCode: Locator;
  readonly continueButton: Locator;
  readonly error: Locator;
  readonly itemPrices: Locator;
  readonly subtotal: Locator;
  readonly tax: Locator;
  readonly total: Locator;
  readonly finish: Locator;
  readonly completeHeader: Locator;

  constructor(page: Page) {
    this.firstName = page.getByTestId("firstName");
    this.lastName = page.getByTestId("lastName");
    this.postalCode = page.getByTestId("postalCode");
    this.continueButton = page.getByTestId("continue");
    this.error = page.getByTestId("error");
    this.itemPrices = page.getByTestId("inventory-item-price");
    this.subtotal = page.getByTestId("subtotal-label");
    this.tax = page.getByTestId("tax-label");
    this.total = page.getByTestId("total-label");
    this.finish = page.getByTestId("finish");
    this.completeHeader = page.getByTestId("complete-header");
  }

  async fillInformation(customer: Customer) {
    await this.firstName.fill(customer.firstName);
    await this.lastName.fill(customer.lastName);
    await this.postalCode.fill(customer.postalCode);
    await this.continueButton.click();
  }

  /** Reads "$12.34" out of labels like "Item total: $12.34". */
  static money(text: string | null): number {
    const match = text?.match(/\$(\d+(?:\.\d+)?)/);
    if (!match?.[1]) throw new Error(`No amount in "${text}"`);
    return Number(match[1]);
  }
}

import { test, expect } from "@fixtures/test";
import AxeBuilder from "@axe-core/playwright";

/**
 * Automated accessibility scan with axe-core (WCAG 2.1 A/AA rules).
 * The full report is attached to the test; the gate fails only on
 * "critical" violations so the suite stays useful while lower-impact
 * issues are tracked.
 */
test.describe("Accessibility", () => {
  test("inventory page has no critical WCAG violations", async ({ page, inventoryPage }, testInfo) => {
    await inventoryPage.goto();
    await expect(inventoryPage.items.first()).toBeVisible();

    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    await testInfo.attach("axe-results.json", { body: JSON.stringify(results.violations, null, 2), contentType: "application/json" });

    const critical = results.violations.filter((v) => v.impact === "critical").map((v) => `${v.id}: ${v.help}`);
    expect(critical).toEqual([]);
  });
});

import { expect, test } from "@playwright/test";

/**
 * The homepage is the mission's front door. These journeys verify the new
 * search-first hero in a real browser: a decorative aurora that does not
 * intercept clicks, a labelled search that navigates to filtered results, and
 * coverage numbers that come from the repository rather than a hard-coded
 * marketing claim.
 */
test.describe("search-first homepage hero", () => {
  test("shows a decorative aurora that never blocks interaction", async ({ page }) => {
    await page.goto("/");
    const backdrop = page.locator(".aurora-backdrop");
    await expect(backdrop).toBeAttached();
    await expect(backdrop).toHaveAttribute("aria-hidden", "true");

    // The backdrop is behind and non-interactive; the search button still works.
    const button = page.getByRole("button", { name: "Search" });
    await expect(button).toBeVisible();
    await button.click({ trial: true });
  });

  test("search submits to the destinations index and filters results", async ({ page }) => {
    await page.goto("/");
    const search = page.getByRole("searchbox", {
      name: "Search destinations, districts or communities",
    });
    await expect(search).toBeVisible();
    await search.fill("Tsum");
    await page.getByRole("button", { name: "Search" }).click();

    await expect(page).toHaveURL(/\/destinations\?q=Tsum/);
    await expect(page.getByRole("heading", { level: 1, name: "Destinations" })).toBeVisible();
    await expect(page.getByText("Tsum Valley")).toBeVisible();
  });

  test("coverage proof strip shows real repository totals", async ({ page }) => {
    await page.goto("/");
    const strip = page.getByRole("group", { name: "Coverage across Nepal" }).or(
      page.locator('dl[aria-label="Coverage across Nepal"]'),
    );
    await expect(strip).toBeVisible();
    await expect(strip.getByText("23", { exact: true })).toBeVisible();
    await expect(strip.getByText("15", { exact: true })).toBeVisible();
    await expect(strip.getByText("7/7", { exact: true })).toBeVisible();
  });

  test("renders and captures the hero for visual review", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.screenshot({ path: "test-results/homepage-hero.png", fullPage: false });
  });
});

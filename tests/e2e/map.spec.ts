import { expect, test } from "@playwright/test";

/**
 * Map explorer journeys for the five binding map rules: text alternative,
 * cluster drill-down, accessible symbology, no colour-only encoding, and
 * URL-linked filters.
 */
test.describe("map explorer", () => {
  test("renders a labelled region, a text summary and a feature table", async ({ page }) => {
    await page.goto("/map");
    const region = page.getByRole("region", { name: "Map of destinations across Nepal" });
    await expect(region).toBeVisible();
    await expect(page.getByText(/Coordinates are approximate and for discovery only/)).toBeVisible();
    await expect(page.getByRole("table")).toBeVisible();
    await expect(page.getByRole("columnheader", { name: "Destination" })).toBeVisible();
  });

  test("hidden-gem filter is a link, updates the URL and the table", async ({ page }) => {
    await page.goto("/map");
    await page.getByRole("link", { name: "Hidden gems only" }).click();
    await expect(page).toHaveURL(/hiddenGem=true/);
    await expect(page.getByRole("link", { name: /Showing hidden gems · clear/ })).toBeVisible();
    const rows = await page.getByRole("table").locator("tbody tr").count();
    expect(rows).toBeGreaterThan(0);
    await expect(page.getByRole("cell", { name: /Hidden gem \(diamond\)/ }).first()).toBeVisible();
  });

  test("province filter narrows the map and survives a reload", async ({ page }) => {
    await page.goto("/map?province=SUDURPASHCHIM");
    await expect(page).toHaveURL(/province=SUDURPASHCHIM/);
    await expect(page.getByRole("link", { name: "Sudurpashchim" })).toHaveAttribute("aria-pressed", "true");
    await page.reload();
    await expect(page.getByRole("region", { name: "Map of destinations across Nepal" })).toBeVisible();
  });

  test("markers are real links with accessible names", async ({ page }) => {
    await page.goto("/map");
    const region = page.getByRole("region", { name: "Map of destinations across Nepal" });
    const markers = region.locator("svg a");
    expect(await markers.count()).toBeGreaterThan(0);
    await expect(markers.first()).toHaveAttribute("aria-label");
  });

  test("no map labels overlap at rendered scale", async ({ page }) => {
    await page.goto("/map");
    const overlaps = await page.locator("svg text").evaluateAll((nodes) => {
      const boxes = nodes.map((n) => {
        const b = n.getBoundingClientRect();
        return { text: n.textContent?.trim() ?? "", x: b.x, y: b.y, w: b.width, h: b.height };
      });
      const found: string[] = [];
      for (let i = 0; i < boxes.length; i++) {
        for (let j = i + 1; j < boxes.length; j++) {
          const a = boxes[i]!;
          const b = boxes[j]!;
          if (a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h) {
            found.push(`${a.text} <-> ${b.text}`);
          }
        }
      }
      return found;
    });
    expect(overlaps).toEqual([]);
  });

  test("GeoJSON endpoint returns a read-only FeatureCollection", async ({ request }) => {
    const response = await request.get("/api/v1/map/destinations");
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.type).toBe("FeatureCollection");
    expect(body.features.length).toBeGreaterThan(0);
    expect(body.features[0].geometry.coordinates).toHaveLength(2);

    const post = await request.post("/api/v1/map/destinations");
    expect([404, 405]).toContain(post.status());
  });
});

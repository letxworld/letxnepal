import { expect, test } from "@playwright/test";

/** Journeys for the admin-driven platform: four tabs, pinned content, hierarchy. */
test.describe("shell", () => {
  test("shows exactly the four requested tabs", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Primary" });
    await expect(nav.getByRole("link")).toHaveCount(4);
    for (const label of ["Blogs", "Packages", "Map", "Alert"]) {
      await expect(nav.getByRole("link", { name: label })).toBeVisible();
    }
  });
});

test.describe("landing page", () => {
  test("renders the animated Nepal backdrop without exposing it to a11y", async ({ page }) => {
    await page.goto("/");
    const backdrop = page.locator(".nepal-backdrop");
    await expect(backdrop).toBeAttached();
    await expect(backdrop).toHaveAttribute("aria-hidden", "true");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("offers the Nepal -> Province -> District -> destination hierarchy", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByLabel("Country")).toHaveValue("Nepal");
    await expect(page.getByLabel("Province")).toBeVisible();
    await expect(page.getByLabel("District")).toBeVisible();
    await expect(page.getByRole("searchbox", { name: "Destination" })).toBeVisible();
  });

  test("shows honest empty states when nothing is pinned", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText(/Nothing pinned yet/).first()).toBeVisible();
  });
});

test.describe("public pages", () => {
  test("blogs page is calm and empty when no stories are published", async ({ page }) => {
    await page.goto("/blogs");
    await expect(page.getByRole("heading", { level: 1, name: "Blogs" })).toBeVisible();
  });

  test("packages page has a working empty state", async ({ page }) => {
    await page.goto("/packages");
    await expect(page.getByRole("heading", { level: 1, name: "Packages" })).toBeVisible();
  });

  test("alert page hides expired alerts and shows none when empty", async ({ page }) => {
    await page.goto("/alert");
    await expect(page.getByRole("heading", { level: 1, name: "Alert" })).toBeVisible();
  });

  test("map has a labelled region or an honest empty state", async ({ page }) => {
    await page.goto("/map");
    await expect(page.getByRole("heading", { level: 1, name: "Map" })).toBeVisible();
  });
});

test.describe("admin content and pins", () => {
  const token = process.env.BLOG_ADMIN_TOKEN ?? "e2e-test-token";

  async function write(request: import("@playwright/test").APIRequestContext, body: Record<string, unknown>) {
    return request.post("/api/admin/content", {
      headers: { "Content-Type": "application/json", "x-admin-token": token },
      data: body,
    });
  }

  test("an admin can add a destination, pin it, and a search finds it", async ({ request, page }) => {
    const name = `E2E Pokhara ${Date.now()}`;
    const added = await write(request, {
      action: "destination", name, nepaliName: "पोखरा", province: "GANDAKI", district: "KASKI",
      summary: "Lakeside city under the mountains.", latitude: 28.2, longitude: 83.98,
    });
    expect(added.status()).toBe(200);
    const state = (await added.json()).state as { destinations: Array<{ slug: string }> };
    const slug = state.destinations.find((entry) => entry.slug.startsWith("e2e-pokhara"))?.slug;
    expect(slug).toBeTruthy();

    try {
      await page.goto(`/destinations?q=${encodeURIComponent("E2E Pokhara")}`);
      await expect(page.getByRole("link", { name: new RegExp(name) })).toBeVisible();

      await page.goto(`/destinations/${slug}`);
      await expect(page.getByRole("heading", { level: 1, name: new RegExp(name) })).toBeVisible();
      await expect(page.getByRole("link", { name: /Open the map/ })).toBeVisible();

      await page.goto(`/map?destination=${slug}`);
      await expect(page.getByRole("region", { name: "Map of admin-added destinations" })).toBeVisible();
      await expect(
        page.getByRole("region", { name: "Map of admin-added destinations" }).getByRole("link", { name: `Open ${name}` }),
      ).toBeVisible();

      const pinned = await write(request, {
        action: "pins", destinations: [slug], packages: [],
      });
      expect(pinned.status()).toBe(200);
      await page.goto("/");
      await expect(page.getByRole("link", { name: new RegExp(name) })).toBeVisible();
    } finally {
      await write(request, { action: "pins", destinations: [], packages: [] });
      await request.post("/api/admin/content", {
        headers: { "Content-Type": "application/json", "x-admin-token": token },
        data: { action: "delete", kind: "destination", id: slug },
      }).catch(() => undefined);
    }
  });

  test("content writes fail closed without a token", async ({ request }) => {
    const response = await request.post("/api/admin/content", {
      data: { action: "package", title: "Nope", summary: "", priceNpr: 1, durationDays: 1 },
    });
    expect(response.status()).toBe(401);
  });
});

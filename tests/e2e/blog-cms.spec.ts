import { expect, test } from "@playwright/test";

/**
 * Blog CMS journeys: fail-closed auth, sanitisation at the write boundary,
 * draft/publish gating and public rendering of the stored HTML.
 *
 * Requires BLOG_ADMIN_TOKEN on the dev server. The CI workflow sets it.
 */
const TOKEN = process.env.BLOG_ADMIN_TOKEN ?? "dev-verify-token";

async function post(
  request: import("@playwright/test").APIRequestContext,
  body: Record<string, unknown>,
  token = TOKEN,
) {
  return request.post("/api/admin/posts", {
    headers: { "Content-Type": "application/json", "x-admin-token": token },
    data: body,
  });
}

test.describe("admin HTML blog CMS", () => {
  test("refuses writes without a token", async ({ request }) => {
    const response = await post(request, {
      action: "create",
      title: "Unauthorised",
      destinationSlug: "tsum-valley",
      html: "<p>x</p>",
    }, "wrong-token");
    expect(response.status()).toBe(401);
  });

  test("sanitises HTML on write, then publishes to the journal", async ({ request, page }) => {
    const title = `E2E story ${Date.now()}`;
    const created = await post(request, {
      action: "create",
      title,
      destinationSlug: "tsum-valley",
      html: "<h2>On the trail</h2><p>Clean text.</p><script>window.hacked=1</script><p onclick=\"x()\">Safe text</p>",
    });
    expect(created.status()).toBe(200);
    const createdBody = await created.json();
    const slug = createdBody.post.slug as string;
    expect(createdBody.post.html).not.toContain("script");
    expect(createdBody.post.html).not.toContain("onclick");

    try {
      // Drafts never leak to the public index.
      await page.goto("/blogs");
      await expect(page.getByRole("heading", { name: title })).toHaveCount(0);

      const published = await post(request, { action: "publish", slug });
      expect(published.status()).toBe(200);

      await page.goto(`/blogs/${slug}`);
      await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
      await expect(page.getByText("Clean text.", { exact: true })).toBeVisible();
      const hacked = await page.evaluate(() => (window as unknown as { hacked?: number }).hacked);
      expect(hacked).toBeUndefined();
    } finally {
      // Leave the store as we found it, even if an assertion above fails.
      await post(request, { action: "delete", slug });
    }
  });

  test("the editor page exposes labelled controls and prominent status", async ({ page }) => {
    await page.goto("/admin/blogs");
    await expect(page.getByRole("heading", { level: 1, name: "Journal editor" })).toBeVisible();
    await expect(page.getByLabel("Admin token (development only)")).toBeVisible();
    await expect(page.getByLabel("Title")).toBeVisible();
    await expect(page.getByLabel("Page HTML")).toBeVisible();
  });
});

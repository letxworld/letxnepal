import { describe, expect, it } from "vitest";
import {
  createPost,
  deletePost,
  listPosts,
  publishPost,
  updatePost,
  type BlogPost,
  type BlogStore,
} from "@/lib/blog/store";
import { authorize, type Actor } from "@/lib/auth/roles";

/**
 * The blog CMS contract: one page per destination, HTML sanitised at the
 * boundary, and only a blog-scoped Admin (or SuperAdmin) may write.
 */
const blogAdmin: Actor = { userId: "editor", role: "admin", domain: "blog" };
const hotelAdmin: Actor = { userId: "hotel", role: "admin", domain: "hotel" };
const superAdmin: Actor = { userId: "root", role: "super_admin" };

function store(): BlogStore {
  const data = new Map<string, BlogPost>();
  return {
    get: (slug) => data.get(slug),
    set: (post) => { data.set(post.slug, post); },
    delete: (slug) => { data.delete(slug); },
    all: () => [...data.values()],
  };
}

const draft = {
  title: "Tsum Valley, quietly",
  destinationSlug: "tsum-valley",
  html: "<h2>Before the trail</h2><p>A quiet valley.</p>",
};

describe("post creation", () => {
  it("requires a destination that exists in the seed catalogue", () => {
    const result = createPost(blogAdmin, store(), { ...draft, destinationSlug: "nowhere" });
    expect(result.ok).toBe(false);
  });

  it("sanitises HTML at the write boundary", () => {
    const s = store();
    const result = createPost(blogAdmin, s, {
      ...draft,
      html: '<p>Good</p><script>alert(1)</script><p onclick="x()">Text</p>',
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.post.html).toBe("<p>Good</p><p>Text</p>");
    expect(s.get(result.post.slug)?.html).not.toContain("script");
  });

  it("derives the summary from sanitised HTML, not raw input", () => {
    const result = createPost(blogAdmin, store(), {
      ...draft,
      html: "<p>First sentence.</p><script>secret</script>",
    });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.post.summary).not.toContain("secret");
  });

  it("refuses a blog-domain mismatch and an unscoped account", () => {
    expect(createPost(hotelAdmin, store(), draft).ok).toBe(false);
    expect(createPost({ userId: "u", role: "tourist" }, store(), draft).ok).toBe(false);
    expect(authorize(hotelAdmin, "blog:write").allowed).toBe(false);
  });

  it("allows SuperAdmin to write", () => {
    expect(createPost(superAdmin, store(), draft).ok).toBe(true);
  });

  it("rejects an empty title and duplicate slug", () => {
    const s = store();
    expect(createPost(blogAdmin, s, { ...draft, title: "   " }).ok).toBe(false);
    const first = createPost(blogAdmin, s, draft);
    expect(first.ok).toBe(true);
    if (first.ok) {
      expect(createPost(blogAdmin, s, draft).ok).toBe(false);
    }
  });
});

describe("publishing and editing", () => {
  it("starts as a draft and can be published only by an authorised actor", () => {
    const s = store();
    const created = createPost(blogAdmin, s, draft);
    expect(created.ok).toBe(true);
    if (!created.ok) return;
    expect(created.post.status).toBe("draft");

    expect(publishPost(hotelAdmin, s, created.post.slug).ok).toBe(false);
    const published = publishPost(blogAdmin, s, created.post.slug);
    expect(published.ok).toBe(true);
    if (published.ok) expect(published.post.status).toBe("published");
  });

  it("re-sanitises HTML on update — never trust stored content", () => {
    const s = store();
    const created = createPost(blogAdmin, s, draft);
    if (!created.ok) throw new Error("create failed");
    const updated = updatePost(blogAdmin, s, created.post.slug, {
      html: '<p>New</p><script>bad()</script>',
    });
    expect(updated.ok).toBe(true);
    if (updated.ok) expect(updated.post.html).toBe("<p>New</p>");
  });

  it("does not let a non-author delete", () => {
    const s = store();
    const created = createPost(blogAdmin, s, draft);
    if (!created.ok) throw new Error("create failed");
    expect(deletePost(hotelAdmin, s, created.post.slug).ok).toBe(false);
    expect(deletePost(blogAdmin, s, created.post.slug).ok).toBe(true);
  });
});

describe("public listing", () => {
  it("exposes only published posts", () => {
    const s = store();
    const a = createPost(blogAdmin, s, draft);
    const b = createPost(blogAdmin, s, { ...draft, title: "Second", destinationSlug: "pokhara" });
    if (!a.ok || !b.ok) throw new Error("create failed");
    publishPost(blogAdmin, s, a.post.slug);
    expect(listPosts(s).map((p) => p.slug)).toEqual([a.post.slug]);
  });
});

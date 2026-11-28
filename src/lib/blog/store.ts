/**
 * Blog post domain: one page per destination, authored as HTML by a blog-scoped
 * Admin, sanitised at every write boundary.
 *
 * The store is an injected interface so the domain logic has no I/O. Today the
 * app supplies a JSON-file store under .data/; Postgres can replace it without
 * touching validation, authorisation or sanitisation.
 */
import { authorize, type Actor } from "@/lib/auth/roles";
import { htmlToText, sanitizeHtml } from "@/lib/content/sanitize";
import { getDestination } from "@/lib/destinations/repository";

export type BlogPostStatus = "draft" | "published";

export type BlogPost = {
  slug: string;
  title: string;
  destinationSlug: string;
  html: string;
  summary: string;
  status: BlogPostStatus;
  authorId: string;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
};

export type BlogStore = {
  get(slug: string): BlogPost | undefined;
  set(post: BlogPost): void;
  delete(slug: string): void;
  all(): BlogPost[];
};

export type PostInput = {
  title: string;
  destinationSlug: string;
  html: string;
};

type Result<T> = { ok: true; post: T } | { ok: false; error: string };

function canWrite(actor: Actor): boolean {
  return authorize(actor, "blog:write").allowed;
}

function slugify(title: string): string {
  return title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\p{Letter}\p{Number}]+/gu, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

function validate(input: PostInput, store: BlogStore): string | null {
  const title = input.title?.trim() ?? "";
  if (title.length < 3) return "A title of at least 3 characters is required.";
  if (!getDestination(input.destinationSlug)) {
    return "Every blog page belongs to an existing destination.";
  }
  if (store.get(slugify(title))) return "A post with that title already exists.";
  return null;
}

export function createPost(actor: Actor, store: BlogStore, input: PostInput): Result<BlogPost> {
  if (!canWrite(actor)) return { ok: false, error: "Not authorised to write blog content." };
  const invalid = validate(input, store);
  if (invalid) return { ok: false, error: invalid };

  const now = new Date().toISOString();
  const html = sanitizeHtml(input.html);
  const post: BlogPost = {
    slug: slugify(input.title.trim()),
    title: input.title.trim(),
    destinationSlug: input.destinationSlug,
    html,
    summary: htmlToText(html, 200),
    status: "draft",
    authorId: actor.userId,
    createdAt: now,
    updatedAt: now,
  };
  store.set(post);
  return { ok: true, post };
}

export function updatePost(
  actor: Actor,
  store: BlogStore,
  slug: string,
  patch: Partial<PostInput>,
): Result<BlogPost> {
  if (!canWrite(actor)) return { ok: false, error: "Not authorised to write blog content." };
  const existing = store.get(slug);
  if (!existing) return { ok: false, error: "Post not found." };
  if (patch.destinationSlug && !getDestination(patch.destinationSlug)) {
    return { ok: false, error: "Every blog page belongs to an existing destination." };
  }

  // Re-sanitise on every write. Stored HTML is never trusted as input.
  const rawHtml = patch.html ?? existing.html;
  const html = sanitizeHtml(rawHtml);
  const title = patch.title?.trim() ?? existing.title;
  if (title.length < 3) return { ok: false, error: "A title of at least 3 characters is required." };

  const post: BlogPost = {
    ...existing,
    title,
    destinationSlug: patch.destinationSlug ?? existing.destinationSlug,
    html,
    summary: htmlToText(html, 200),
    updatedAt: new Date().toISOString(),
  };
  store.set(post);
  return { ok: true, post };
}

export function publishPost(actor: Actor, store: BlogStore, slug: string): Result<BlogPost> {
  if (!canWrite(actor)) return { ok: false, error: "Not authorised to publish blog content." };
  const existing = store.get(slug);
  if (!existing) return { ok: false, error: "Post not found." };
  const post: BlogPost = {
    ...existing,
    status: "published",
    publishedAt: existing.publishedAt ?? new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  store.set(post);
  return { ok: true, post };
}

export function deletePost(actor: Actor, store: BlogStore, slug: string): { ok: true } | { ok: false; error: string } {
  if (!canWrite(actor)) return { ok: false, error: "Not authorised to delete blog content." };
  if (!store.get(slug)) return { ok: false, error: "Post not found." };
  store.delete(slug);
  return { ok: true };
}

/** Public listing: drafts never leak. */
export function listPosts(store: BlogStore): BlogPost[] {
  return store
    .all()
    .filter((post) => post.status === "published")
    .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));
}

export function getPublishedPost(store: BlogStore, slug: string): BlogPost | undefined {
  const post = store.get(slug);
  return post?.status === "published" ? post : undefined;
}

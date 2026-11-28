"use client";

import { useState } from "react";
import Link from "next/link";
import type { BlogPost } from "@/lib/blog/store";
import type { ContentState } from "@/lib/content/store";

/**
 * Admin HTML editor.
 *
 * IMPORTANT: the token is a development stand-in for a real session. It stays
 * in component state, is never written to localStorage or the DOM, and the UI
 * says plainly that the file store is not a production database.
 */
type Status = { kind: "idle" } | { kind: "success"; message: string } | { kind: "error"; message: string };

export function BlogEditor({ initialPosts, content }: { initialPosts: BlogPost[]; content: ContentState }) {
  const [token, setToken] = useState("");
  const [title, setTitle] = useState("");
  const [destinationSlug, setDestinationSlug] = useState(content.destinations[0]?.slug ?? "");
  const [html, setHtml] = useState("<h2>The story</h2><p>Write the page here.</p>");
  const [posts, setPosts] = useState(initialPosts);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [busy, setBusy] = useState(false);

  async function send(body: Record<string, unknown>) {
    setBusy(true);
    setStatus({ kind: "idle" });
    try {
      const response = await fetch("/api/admin/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-token": token },
        body: JSON.stringify(body),
      });
      const data = (await response.json()) as { error?: string; post?: BlogPost };
      if (!response.ok) {
        setStatus({ kind: "error", message: data.error ?? `Save failed (${response.status}).` });
        return;
      }
      const post = data.post;
      setPosts((current) => {
        const others = current.filter((entry) => entry.slug !== post?.slug);
        return post ? [post, ...others] : others;
      });
      setStatus({
        kind: "success",
        message: `Saved “${title || body.slug}” as a draft. Publish it when the page is ready.`,
      });
      if (body.action === "create") setTitle("");
    } catch (error) {
      setStatus({
        kind: "error",
        message: `Save failed — ${error instanceof Error ? error.message : "network error"}. Check the console.`,
      });
      console.error("Blog save failed", error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-lg">
      <div className="card">
        <h2 className="text-lg font-semibold text-card-foreground">Write a page</h2>
        <p className="mt-xs text-sm text-muted-foreground">
          Every article belongs to one destination. HTML is sanitised on save and again when rendered;
          scripts, inline styles and event handlers are removed.
        </p>

        <div className="mt-md grid gap-md">
          <div>
            <label htmlFor="admin-token" className="label">Admin token (development only)</label>
            <input
              id="admin-token"
              type="password"
              value={token}
              onChange={(event) => setToken(event.target.value)}
              className="input"
              autoComplete="off"
            />
            <p className="mt-xs text-xs text-muted-foreground">
              Stands in for a session. Never saved in the browser. Set BLOG_ADMIN_TOKEN on the server.
            </p>
          </div>

          <div>
            <label htmlFor="post-title" className="label">Title</label>
            <input id="post-title" value={title} onChange={(event) => setTitle(event.target.value)} className="input" />
          </div>

          <div>
            <label htmlFor="post-destination" className="label">Destination (optional)</label>
            <select
              id="post-destination"
              value={destinationSlug}
              onChange={(event) => setDestinationSlug(event.target.value)}
              className="input"
            >
              <option value="">No destination</option>
              {content.destinations.map((destination) => (
                <option key={destination.slug} value={destination.slug}>
                  {destination.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="post-html" className="label">Page HTML</label>
            <textarea
              id="post-html"
              value={html}
              onChange={(event) => setHtml(event.target.value)}
              rows={12}
              className="input font-mono text-sm"
            />
            <p className="mt-xs text-xs text-muted-foreground">
              Allowed: headings, paragraphs, links, lists, images, tables, quotes, code.
            </p>
          </div>

          <div className="flex flex-wrap gap-sm">
            <button
              type="button"
              className="btn-primary"
              disabled={busy || !token || title.trim().length < 3}
              onClick={() => send({ action: "create", title, destinationSlug, html })}
            >
              Save draft
            </button>
          </div>
        </div>
      </div>

      {status.kind !== "idle" ? (
        <div
          role="status"
          className={`card border-2 ${status.kind === "error" ? "border-destructive text-destructive" : "border-primary text-card-foreground"}`}
        >
          <p className="font-medium">{status.message}</p>
        </div>
      ) : null}

      <section aria-labelledby="posts-heading" className="card">
        <h2 id="posts-heading" className="text-lg font-semibold text-card-foreground">
          Posts ({posts.length})
        </h2>
        {posts.length === 0 ? (
          <p className="mt-sm text-sm text-muted-foreground">No posts yet. Save a draft above.</p>
        ) : (
          <ul className="mt-md space-y-sm">
            {posts.map((post) => (
              <li key={post.slug} className="flex flex-wrap items-center justify-between gap-sm border-b border-border pb-sm last:border-0">
                <div>
                  <p className="font-medium text-card-foreground">{post.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {post.status} · {post.destinationSlug}
                    {post.status === "published" ? (
                      <> · <Link href={`/blogs/${post.slug}`} className="underline">view</Link></>
                    ) : null}
                  </p>
                </div>
                {post.status === "draft" ? (
                  <button
                    type="button"
                    className="btn-secondary min-h-[36px] text-sm"
                    disabled={busy || !token}
                    onClick={() => send({ action: "publish", slug: post.slug })}
                  >
                    Publish
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
import { fileBlogStore } from "@/lib/blog/file-store.server";
import { listPosts } from "@/lib/blog/store";
import { readContent } from "@/lib/content/file-store.server";

export const metadata: Metadata = {
  title: "Blogs",
  description: "Stories from Nepal, written and published by our admins.",
  alternates: { canonical: "/blogs" },
};

export const dynamic = "force-dynamic";

/** Only published posts appear. The page is honest and calm when empty. */
export default function BlogsPage() {
  const posts = listPosts(fileBlogStore());
  const state = readContent();

  return (
    <div className="space-y-lg">
      <header className="max-w-3xl">
        <p className="mb-xs text-sm font-medium uppercase tracking-wide text-foreground">Stories</p>
        <h1 className="text-3xl font-semibold text-foreground">Blogs</h1>
        <p className="mt-md text-base text-muted-foreground">
          Writing from across Nepal. Each story is authored as HTML by an admin, checked for safe
          markup, and published here exactly as approved.
        </p>
      </header>

      {posts.length === 0 ? (
        <EmptyState
          title="No stories published yet"
          description="The journal is ready and waiting. Published writing will appear here."
          action={<Link href="/admin/blogs" className="btn-secondary">Open the blog editor</Link>}
        />
      ) : (
        <ul className="grid gap-md sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => {
            const pinned = state.pins.destinations.includes(post.destinationSlug);
            return (
              <li key={post.slug}>
                <Link href={`/blogs/${post.slug}`} className="card block transition-colors hover:border-primary">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">
                    {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString("en-GB") : "Story"}
                  </p>
                  <h2 className="mt-xs text-lg font-semibold text-card-foreground">{post.title}</h2>
                  <p className="mt-xs line-clamp-3 text-sm text-muted-foreground">{post.summary}</p>
                  {pinned ? (
                    <p className="mt-sm text-xs font-medium text-accent">Pinned destination</p>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

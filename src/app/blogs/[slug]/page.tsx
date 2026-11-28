import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fileBlogStore } from "@/lib/blog/file-store.server";
import { sanitizeHtml } from "@/lib/content/sanitize";
import { getPublishedPost } from "@/lib/blog/store";
import { readContent } from "@/lib/content/file-store.server";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPublishedPost(fileBlogStore(), slug);
  if (!post) return { title: "Story not found" };
  return { title: post.title, description: post.summary, alternates: { canonical: `/blogs/${post.slug}` } };
}

/** A published story. Stored HTML is sanitised again at render as defence in depth. */
export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPublishedPost(fileBlogStore(), slug);
  if (!post) notFound();

  const destination = readContent().destinations.find((entry) => entry.slug === post.destinationSlug);

  return (
    <article className="mx-auto max-w-3xl space-y-lg">
      <header className="space-y-md">
        <Link href="/blogs" className="text-sm font-medium text-foreground underline-offset-4 hover:underline">
          ← All blogs
        </Link>
        <h1 className="text-3xl font-semibold leading-tight text-foreground sm:text-4xl">{post.title}</h1>
        <p className="text-base text-muted-foreground">{post.summary}</p>
        {destination ? (
          <Link href={`/destinations/${destination.slug}`} className="btn-secondary">
            About {destination.name}
          </Link>
        ) : null}
      </header>

      {post.html ? (
        <div
          className="space-y-md text-base leading-relaxed text-foreground
            [&_h2]:mt-xl [&_h2]:text-2xl [&_h2]:font-semibold
            [&_h3]:mt-lg [&_h3]:text-xl [&_h3]:font-semibold
            [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-2
            [&_ul]:list-disc [&_ul]:pl-lg [&_ol]:list-decimal [&_ol]:pl-lg
            [&_blockquote]:border-l-4 [&_blockquote]:border-primary [&_blockquote]:pl-md [&_blockquote]:italic
            [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-md"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.html) }}
        />
      ) : (
        <p className="text-muted-foreground">This story has no body yet.</p>
      )}
    </article>
  );
}

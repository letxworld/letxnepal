import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fileBlogStore } from "@/lib/blog/file-store.server";
import { sanitizeHtml } from "@/lib/content/sanitize";
import { getPublishedPost } from "@/lib/blog/store";
import { getDestination } from "@/lib/destinations/repository";
import { IMAGE_ALT, INSPIRATION_IMAGES } from "@/lib/photos";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPublishedPost(fileBlogStore(), slug);
  if (!post) return { title: "Article not found" };
  return {
    title: post.title,
    description: post.summary,
    alternates: { canonical: `/blogs/${post.slug}` },
  };
}

/**
 * A published article. `post.html` was sanitised on write and is sanitised
 * again here, so a stale or hand-edited store entry cannot inject markup.
 */
export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPublishedPost(fileBlogStore(), slug);
  if (!post) notFound();

  const destination = getDestination(post.destinationSlug);
  const photo = INSPIRATION_IMAGES[post.title.length % INSPIRATION_IMAGES.length]!;
  const related = destination;

  return (
    <article className="space-y-lg">
      <header className="mx-auto max-w-3xl space-y-md">
        <p className="text-sm font-medium uppercase tracking-wide text-card-foreground">Journal</p>
        <h1 className="text-3xl font-semibold leading-tight text-foreground">{post.title}</h1>
        <p className="text-base text-muted-foreground">{post.summary}</p>
        {destination ? (
          <Link href={`/destinations/${destination.slug}`} className="btn-secondary">
            About {destination.name}
          </Link>
        ) : null}
      </header>

      <div className="relative isolate min-h-[320px] overflow-hidden rounded-lg bg-foreground sm:min-h-[420px]">
        <Image src={photo} alt={IMAGE_ALT[photo.src] ?? "Nepal"} fill priority sizes="100vw" className="object-cover" />
        <div className="hero-scrim" aria-hidden="true" />
        <div className="absolute bottom-md left-md right-md text-sm text-card">
          Photographs are licensed; credits are in the repository.
        </div>
      </div>

      {/* sanitised on write AND here: defence in depth for stored HTML */}
      <div
        className="prose mx-auto max-w-3xl space-y-md text-base leading-relaxed text-foreground
          [&_h2]:mt-xl [&_h2]:text-2xl [&_h2]:font-semibold
          [&_h3]:mt-lg [&_h3]:text-xl [&_h3]:font-semibold
          [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-2
          [&_ul]:list-disc [&_ul]:pl-lg [&_ol]:list-decimal [&_ol]:pl-lg
          [&_blockquote]:border-l-4 [&_blockquote]:border-primary [&_blockquote]:pl-md [&_blockquote]:italic
          [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-md"
        dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.html) }}
      />

      {related ? (
        <section className="card mx-auto max-w-3xl" aria-labelledby="nearby-heading">
          <h2 id="nearby-heading" className="text-lg font-semibold text-card-foreground">
            Plan a visit to {related.name}
          </h2>
          <p className="mt-xs text-sm text-muted-foreground">
            {related.district.replaceAll("_", " ")} · {related.remoteness.replaceAll("_", " ")} access ·{" "}
            {related.permitRequired ? "permit required" : "no permit listed"}
          </p>
          <Link href={`/destinations/${related.slug}`} className="btn-secondary mt-md">
            Destination details
          </Link>
        </section>
      ) : null}

      <div className="mx-auto max-w-3xl">
        <Link href="/blogs" className="text-sm font-medium text-foreground underline-offset-4 hover:underline">
          Back to the journal
        </Link>
      </div>
    </article>
  );
}

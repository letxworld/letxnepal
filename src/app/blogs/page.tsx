import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { EmptyState } from "@/components/ui/empty-state";
import { fileBlogStore } from "@/lib/blog/file-store.server";
import { listPosts } from "@/lib/blog/store";
import { getDestination } from "@/lib/destinations/repository";
import { INSPIRATION_IMAGES, IMAGE_ALT } from "@/lib/photos";

export const metadata: Metadata = {
  title: "Journal",
  description:
    "Admin-authored stories about the places of Nepal, each tied to a destination and checked for safe HTML.",
  alternates: { canonical: "/blogs" },
};

/** Published posts only. Drafts are visible solely in the authenticated editor. */
export default function BlogsIndexPage() {
  const posts = listPosts(fileBlogStore());

  return (
    <div className="space-y-lg">
      <header className="max-w-3xl">
        <p className="mb-xs text-sm font-medium uppercase tracking-wide text-card-foreground">
          Stories from the ground
        </p>
        <h1 className="text-2xl font-semibold text-foreground">Journal</h1>
        <p className="mt-md text-base text-muted-foreground">
          One page per destination, written by admins and guides. Every article links to the place it
          describes and to the practical information you need before you go.
        </p>
      </header>

      {posts.length === 0 ? (
        <EmptyState
          title="No articles published yet"
          description="The editor is ready. Published stories will appear here with a photograph and a link to their destination."
        />
      ) : (
        <ul className="grid gap-md sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, index) => {
            const photo = INSPIRATION_IMAGES[index % INSPIRATION_IMAGES.length]!;
            const destination = getDestination(post.destinationSlug);
            return (
              <li key={post.slug}>
                <Link href={`/blogs/${post.slug}`} className="group card block overflow-hidden p-0 transition-colors hover:border-primary">
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-muted">
                    <Image src={photo} alt={IMAGE_ALT[photo.src] ?? "Nepal"} fill sizes="(max-width: 640px) 100vw, 33vw" className="object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
                  </div>
                  <div className="p-md">
                    <p className="text-lg font-semibold text-card-foreground">{post.title}</p>
                    <p className="mt-xs line-clamp-2 text-sm text-muted-foreground">{post.summary}</p>
                    <p className="mt-sm text-xs text-muted-foreground">
                      {destination?.name ?? post.destinationSlug}
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

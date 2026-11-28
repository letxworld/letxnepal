import type { Metadata } from "next";
import { BlogEditor } from "@/components/admin/blog-editor";
import { fileBlogStore } from "@/lib/blog/file-store.server";
import { readContent } from "@/lib/content/file-store.server";

export const metadata: Metadata = {
  title: "Journal editor",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/**
 * Blog admin page. Authentication is enforced on the write API, not by hiding
 * this page: the editor cannot change anything without an authorised request.
 */
export default function BlogAdminPage() {
  return (
    <div className="space-y-lg">
      <header className="max-w-3xl">
        <p className="mb-xs text-sm font-medium uppercase tracking-wide text-card-foreground">Admin · blog domain</p>
        <h1 className="text-2xl font-semibold text-foreground">Journal editor</h1>
        <p className="mt-md text-base text-muted-foreground">
          Write, publish and manage one page per destination. This is the file-backed store for
          local development; a database will replace it without changing the editor.
        </p>
      </header>
      <BlogEditor initialPosts={fileBlogStore().all()} content={readContent()} />
    </div>
  );
}

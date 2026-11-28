import type { Metadata } from "next";
import { ContentEditor } from "@/components/admin/content-editor";
import { readContent } from "@/lib/content/file-store.server";

export const metadata: Metadata = {
  title: "Content editor",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function ContentAdminPage() {
  return (
    <div className="space-y-lg">
      <header className="max-w-3xl">
        <p className="mb-xs text-sm font-medium uppercase tracking-wide text-foreground">Admin · content</p>
        <h1 className="text-2xl font-semibold text-foreground">Content editor</h1>
        <p className="mt-md text-base text-muted-foreground">
          Add destinations, packages and alerts, then choose what is pinned on the landing page.
          The platform starts empty — everything public here is your own content.
        </p>
      </header>
      <ContentEditor initial={readContent()} />
    </div>
  );
}

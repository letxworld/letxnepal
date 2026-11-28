import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
import { readContent } from "@/lib/content/file-store.server";

export const metadata: Metadata = {
  title: "Packages",
  description: "Travel packages added by our admins.",
  alternates: { canonical: "/packages" },
};

export const dynamic = "force-dynamic";

export default function PackagesPage() {
  const packages = readContent().packages;

  return (
    <div className="space-y-lg">
      <header className="max-w-3xl">
        <p className="mb-xs text-sm font-medium uppercase tracking-wide text-foreground">Plan a trip</p>
        <h1 className="text-3xl font-semibold text-foreground">Packages</h1>
        <p className="mt-md text-base text-muted-foreground">
          Packages are added and pinned by our admins. Nothing is invented here.
        </p>
      </header>

      {packages.length === 0 ? (
        <EmptyState
          title="No packages yet"
          description="An admin has not added a package. Check back soon or read the blogs for ideas."
          action={<Link href="/blogs" className="btn-secondary">Read the blogs</Link>}
        />
      ) : (
        <ul className="grid gap-md sm:grid-cols-2 lg:grid-cols-3">
          {packages.map((pkg) => (
            <li key={pkg.slug} className="card">
              <h2 className="text-lg font-semibold text-card-foreground">{pkg.title}</h2>
              <p className="mt-xs text-sm text-muted-foreground">{pkg.summary}</p>
              <p className="mt-md text-base font-medium text-card-foreground">
                NPR {pkg.priceNpr.toLocaleString()} · {pkg.durationDays} days
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

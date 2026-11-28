import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { readContent } from "@/lib/content/file-store.server";
import { districtById, provinceById } from "@/lib/nepal";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const place = readContent().destinations.find((entry) => entry.slug === slug);
  if (!place) return { title: "Destination not found" };
  return { title: place.name, description: place.summary, alternates: { canonical: `/destinations/${place.slug}` } };
}

export default async function DestinationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const state = readContent();
  const place = state.destinations.find((entry) => entry.slug === slug);
  if (!place) notFound();

  const stories = state.pins.destinations.includes(place.slug)
    ? "Pinned by the admin as a place to see first."
    : "Added by our admins.";

  return (
    <article className="mx-auto max-w-3xl space-y-lg">
      <header className="space-y-md">
        <Link href="/destinations" className="text-sm font-medium text-foreground underline-offset-4 hover:underline">
          ← All destinations
        </Link>
        <h1 className="text-3xl font-semibold text-foreground sm:text-4xl">
          {place.name}{" "}
          <span className="text-xl font-normal text-muted-foreground">{place.nepaliName}</span>
        </h1>
        <p className="text-base text-muted-foreground">{place.summary}</p>
        <p className="text-sm text-accent">{stories}</p>
      </header>

      <dl className="grid gap-md sm:grid-cols-2">
        <div className="card">
          <dt className="text-xs text-muted-foreground">Province</dt>
          <dd className="mt-xs text-lg font-medium text-card-foreground">
            {provinceById(place.province)?.name ?? place.province}
          </dd>
        </div>
        <div className="card">
          <dt className="text-xs text-muted-foreground">District</dt>
          <dd className="mt-xs text-lg font-medium text-card-foreground">
            {districtById(place.district)?.name ?? place.district}
          </dd>
        </div>
        <div className="card">
          <dt className="text-xs text-muted-foreground">Coordinates</dt>
          <dd className="mt-xs text-sm text-card-foreground">
            {place.latitude.toFixed(4)}, {place.longitude.toFixed(4)}
          </dd>
        </div>
        <div className="card">
          <dt className="text-xs text-muted-foreground">On the map</dt>
          <dd className="mt-xs">
            <Link href={`/map?destination=${place.slug}`} className="text-sm font-medium text-foreground underline-offset-4 hover:underline">
              Find this place →
            </Link>
          </dd>
        </div>
      </dl>

      <section className="card" aria-labelledby="map-link-heading">
        <h2 id="map-link-heading" className="text-lg font-semibold text-card-foreground">
          See {place.name} in context
        </h2>
        <p className="mt-xs text-sm text-muted-foreground">
          Open the map to see where this destination sits among the other places our admins added.
        </p>
        <Link href={`/map?destination=${place.slug}`} className="btn-secondary mt-md">
          Open the map
        </Link>
      </section>
    </article>
  );
}

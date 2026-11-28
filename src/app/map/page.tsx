import type { Metadata } from "next";
import Link from "next/link";
import { readContent } from "@/lib/content/file-store.server";
import { districtById, provinceById } from "@/lib/nepal";
import { MAP_BOUNDS, project } from "@/lib/map";

export const metadata: Metadata = {
  title: "Map",
  description: "The places our admins have added to letxNepal, plotted by coordinates.",
  alternates: { canonical: "/map" },
};

export const dynamic = "force-dynamic";

/** Admin-added destinations only. Every marker links to a destination page. */
export default async function MapPage({
  searchParams,
}: {
  searchParams: Promise<{ destination?: string }>;
}) {
  const { destination } = await searchParams;
  const state = readContent();
  const places = state.destinations;
  const selected = places.find((entry) => entry.slug === destination);

  const dots = places.map((place) => ({ place, point: project(place.latitude, place.longitude) }));

  return (
    <div className="space-y-lg">
      <header className="max-w-3xl">
        <p className="mb-xs text-sm font-medium uppercase tracking-wide text-foreground">Explore</p>
        <h1 className="text-3xl font-semibold text-foreground">Map</h1>
        <p className="mt-md text-base text-muted-foreground">
          {places.length} {places.length === 1 ? "destination" : "destinations"} added by our admins.
          Select any marker to open the exact destination page.
        </p>
      </header>

      {selected ? (
        <div className="card border-primary" role="status">
          <p className="text-sm text-muted-foreground">Selected destination</p>
          <p className="mt-xs text-lg font-semibold text-card-foreground">{selected.name}</p>
          <Link href={`/destinations/${selected.slug}`} className="btn-secondary mt-md">
            Open {selected.name}
          </Link>
        </div>
      ) : null}

      {places.length === 0 ? (
        <p className="card text-muted-foreground">
          No destinations have been added yet. An admin can add them in the content editor.
        </p>
      ) : (
        <div
          role="region"
          aria-label="Map of admin-added destinations"
          className="overflow-hidden rounded-lg border border-border bg-card"
        >
          <svg
            viewBox={`0 0 ${MAP_BOUNDS.width} ${MAP_BOUNDS.height}`}
            className="block h-auto w-full"
            aria-describedby="map-summary"
          >
            <title>Destinations added by admins</title>
            <rect width={MAP_BOUNDS.width} height={MAP_BOUNDS.height} fill="var(--color-muted)" />
            <g stroke="var(--color-border)" strokeWidth="2" fill="none" aria-hidden="true">
              <path d="M40 470 C220 390 340 500 520 410 S820 330 960 400" />
              <path d="M40 520 C240 440 360 550 540 460 S840 380 960 450" />
              <path d="M40 570 C260 490 380 600 560 510 S860 430 960 500" />
            </g>
            {dots.map(({ place, point }) => (
              <g key={place.slug} transform={`translate(${point.x} ${point.y})`}>
                <Link href={`/destinations/${place.slug}`} aria-label={`Open ${place.name}`}>
                  <title>{place.name}</title>
                  <circle r={selected?.slug === place.slug ? 18 : 12} fill="var(--color-accent)" stroke="var(--color-card)" strokeWidth="3" />
                </Link>
                <text
                  aria-hidden="true"
                  y={30}
                  textAnchor="middle"
                  fill="var(--color-card-foreground)"
                  fontSize="13"
                  stroke="var(--color-card)"
                  strokeWidth="3"
                  paintOrder="stroke"
                >
                  {place.name}
                </text>
              </g>
            ))}
          </svg>
        </div>
      )}

      <p id="map-summary" className="text-sm text-muted-foreground">
        Coordinates are approximate and for discovery only. Verify access and permits before travel.
      </p>

      {places.length > 0 ? (
        <section aria-labelledby="map-list-heading" className="card">
          <h2 id="map-list-heading" className="text-lg font-semibold text-card-foreground">
            All destinations ({places.length})
          </h2>
          <ul className="mt-md grid gap-sm sm:grid-cols-2 lg:grid-cols-3">
            {places.map((place) => (
              <li key={place.slug}>
                <Link href={`/destinations/${place.slug}`} className="text-sm text-foreground underline-offset-2 hover:underline">
                  {place.name} — {districtById(place.district)?.name ?? place.district}, {provinceById(place.province)?.name ?? place.province}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

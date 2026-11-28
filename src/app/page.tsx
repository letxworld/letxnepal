import type { Metadata } from "next";
import Link from "next/link";
import { NepalBackdrop } from "@/components/landing/nepal-backdrop";
import { readContent } from "@/lib/content/file-store.server";
import { activeAlerts } from "@/lib/content/store";
import { DISTRICTS, PROVINCES } from "@/lib/nepal";

export const metadata: Metadata = {
  description:
    "letxNepal — a platform for discovering Nepal. Search by province and district, read the journal, explore the map and see current travel alerts.",
  alternates: { canonical: "/" },
};

export const dynamic = "force-dynamic";

/**
 * Landing page. There are no seeded destinations: everything shown here is
 * chosen by an admin in the content editor. The hierarchy Nepal → Province →
 * District → destination is the primary way in.
 */
export default function HomePage() {
  const state = readContent();
  const alerts = activeAlerts(state);
  const pinnedDestinations = state.pins.destinations
    .map((slug) => state.destinations.find((entry) => entry.slug === slug))
    .filter((entry) => entry !== undefined);
  const pinnedPackages = state.pins.packages
    .map((slug) => state.packages.find((entry) => entry.slug === slug))
    .filter((entry) => entry !== undefined);

  return (
    <div className="space-y-2xl">
      <section
        aria-labelledby="hero-heading"
        className="relative isolate min-h-[640px] overflow-hidden rounded-lg border border-border sm:min-h-[720px]"
      >
        <NepalBackdrop />

        <div className="relative flex min-h-[640px] flex-col justify-end px-md py-3xl sm:min-h-[720px] sm:px-xl">
          <p className="mb-xs text-sm font-medium uppercase tracking-wide text-foreground">
            Nepal · all seven provinces
          </p>
          <h1 id="hero-heading" className="max-w-3xl text-4xl font-semibold leading-tight text-foreground sm:text-6xl">
            Every place has a story. Find yours in Nepal.
          </h1>
          <p className="mt-md max-w-2xl text-base text-muted-foreground">
            Travel updates, stories and packages from across the country — start with the whole
            country, narrow to a province, then a district, then the place itself.
          </p>

          {/* Hierarchical search: Nepal -> Province -> District -> destination. */}
          <form
            action="/destinations"
            method="get"
            role="search"
            className="mt-lg grid max-w-4xl gap-sm rounded-lg border border-border bg-card/95 p-md shadow-lg backdrop-blur sm:grid-cols-4"
          >
            <div>
              <label htmlFor="country" className="label">Country</label>
              <input id="country" value="Nepal" readOnly className="input bg-muted" />
            </div>
            <div>
              <label htmlFor="province" className="label">Province</label>
              <select id="province" name="province" className="input" defaultValue="">
                <option value="">All of Nepal</option>
                {PROVINCES.map((province) => (
                  <option key={province.id} value={province.id}>
                    {province.name} · {province.nepaliName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="district" className="label">District</label>
              <select id="district" name="district" className="input" defaultValue="">
                <option value="">All districts</option>
                {DISTRICTS.map((district) => (
                  <option key={district.id} value={district.id}>
                    {district.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="place" className="label">Destination</label>
              <input id="place" name="q" type="search" className="input" placeholder="e.g. Pokhara" />
            </div>
            <button type="submit" className="btn-accent sm:col-span-4">
              Search destinations
            </button>
          </form>

          {alerts.length > 0 ? (
            <div className="mt-md max-w-4xl" role="status">
              {alerts.map((alert) => (
                <Link
                  key={alert.id}
                  href="/alert"
                  className="mb-xs block rounded-md border border-accent bg-card/95 px-md py-sm text-sm text-card-foreground"
                >
                  <span className="font-semibold text-accent">Alert:</span> {alert.title}
                </Link>
              ))}
            </div>
          ) : null}

          <div className="mt-lg flex flex-wrap gap-sm">
            <Link href="/blogs" className="btn-accent">Read the blogs</Link>
            <Link href="/map" className="btn-secondary">Open the map</Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="pinned-places-heading">
        <div className="mb-md flex flex-wrap items-end justify-between gap-sm">
          <div>
            <h2 id="pinned-places-heading" className="text-xl font-semibold text-foreground">
              Pinned destinations
            </h2>
            <p className="mt-xs text-sm text-muted-foreground">
              Chosen by our admins — the places we currently want you to see first.
            </p>
          </div>
          <Link href="/map" className="min-h-[44px] text-sm font-medium text-foreground underline-offset-4 hover:underline">
            See all on the map
          </Link>
        </div>
        {pinnedDestinations.length === 0 ? (
          <p className="card text-muted-foreground">
            Nothing pinned yet. An admin can choose destinations in the content editor.
          </p>
        ) : (
          <ul className="grid gap-md sm:grid-cols-2 lg:grid-cols-3">
            {pinnedDestinations.map((destination) => (
              <li key={destination.slug}>
                <Link
                  href={`/destinations/${destination.slug}`}
                  className="card block transition-colors hover:border-primary"
                >
                  <p className="text-lg font-semibold text-card-foreground">
                    {destination.name}{" "}
                    <span className="text-sm font-normal text-muted-foreground">{destination.nepaliName}</span>
                  </p>
                  <p className="mt-xs line-clamp-2 text-sm text-muted-foreground">{destination.summary}</p>
                  <p className="mt-sm text-xs text-muted-foreground">
                    {DISTRICTS.find((d) => d.id === destination.district)?.name ?? destination.district}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="pinned-packages-heading">
        <h2 id="pinned-packages-heading" className="mb-md text-xl font-semibold text-foreground">
          Pinned packages
        </h2>
        {pinnedPackages.length === 0 ? (
          <p className="card text-muted-foreground">
            Nothing pinned yet. An admin can choose packages in the content editor.
          </p>
        ) : (
          <ul className="grid gap-md sm:grid-cols-2 lg:grid-cols-3">
            {pinnedPackages.map((pkg) => (
              <li key={pkg.slug} className="card">
                <p className="text-lg font-semibold text-card-foreground">{pkg.title}</p>
                <p className="mt-xs text-sm text-muted-foreground">{pkg.summary}</p>
                <p className="mt-md text-sm font-medium text-card-foreground">
                  NPR {pkg.priceNpr.toLocaleString()} · {pkg.durationDays} days
                </p>
                <Link href="/packages" className="btn-secondary mt-md">
                  View package
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

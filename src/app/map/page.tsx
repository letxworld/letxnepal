import type { Metadata } from "next";
import Link from "next/link";
import { DestinationMap } from "@/components/public/destination-map";
import { PageBackdrop } from "@/components/public/page-backdrop";
import { Badge } from "@/components/ui/badge";
import { listDestinations } from "@/lib/destinations/repository";
import { parseDestinationFilter } from "@/lib/destinations/filter";
import { filtersToSearchParams, type Filters } from "@/lib/destinations/filter-model";
import { PROVINCES, isHiddenGem } from "@/lib/nepal";
import type { MapPoint } from "@/lib/map";

export const metadata: Metadata = {
  title: "Map explorer",
  description:
    "Explore Nepal's destinations on a text-accessible map. Filter by province and hidden gems, and follow every marker to its destination page.",
  alternates: { canonical: "/map" },
};

/**
 * The map explorer: mission goal 1 made spatial.
 *
 * Server-rendered from real coordinates. Filters are plain links in the query
 * string, so every map view is linkable, indexable and works without JavaScript.
 * Filter chips wrap rather than clip, per the ui-ux-pro-max reflow rule.
 */
export default async function MapPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const flat: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (typeof value === "string") flat[key] = value;
    else if (Array.isArray(value) && value.length) flat[key] = value[0]!;
  }

  let filter;
  try {
    filter = parseDestinationFilter({ ...flat, pageSize: 50 });
  } catch {
    filter = parseDestinationFilter({ pageSize: 50 });
  }

  const result = listDestinations({ ...filter, pageSize: 50 });
  const points: MapPoint[] = result.data.map((d) => ({
    slug: d.slug,
    name: d.name,
    latitude: d.latitude,
    longitude: d.longitude,
    province: d.province,
    district: d.district,
    hiddenGem: isHiddenGem(d.visitationLevel, d.hiddenGem),
    visitationLevel: d.visitationLevel,
    coordinatesVerified: d.coordinatesVerified,
  }));

  const activeProvince = typeof flat.province === "string" ? flat.province : "";
  const hiddenOnly = flat.hiddenGem === "true";

  function hrefFor(patch: Partial<Filters>): string {
    const params = filtersToSearchParams(
      {
        q: "",
        province: activeProvince,
        district: "",
        remoteness: [],
        accessLevel: [],
        visitationLevel: [],
        hiddenGem: hiddenOnly,
        permitRequired: false,
        bookable: false,
        sort: "name",
        ...patch,
      },
      1,
    );
    const qs = params.toString();
    return qs ? `/map?${qs}` : "/map";
  }

  // Drill-down links from a cluster need to carry the active filter prefix.
  const prefix = filtersToSearchParams(
    {
      q: "",
      province: activeProvince,
      district: "",
      remoteness: [],
      accessLevel: [],
      visitationLevel: [],
      hiddenGem: hiddenOnly,
      permitRequired: false,
      bookable: false,
      sort: "name",
    },
    1,
  ).toString();
  const filterPrefix = prefix ? `${prefix}&` : "";

  return (
    <div className="space-y-lg">
      <PageBackdrop />

      <header className="max-w-3xl">
        <p className="mb-xs text-sm font-medium uppercase tracking-wide text-card-foreground">
          Mission goal 1 · discovery
        </p>
        <h1 className="text-2xl font-semibold text-foreground">Map explorer</h1>
        <p className="mt-md text-base text-muted-foreground">
          See where the listed places are, and where the gaps are. Hidden gems appear as
          diamonds; every marker is a link and the list below the map carries the same
          information as text.
        </p>
      </header>

      {/* Filter chips wrap rather than clip (ux-guidelines: chip reflow). */}
      <nav aria-label="Map filters" className="flex flex-wrap gap-sm">
        <Link
          href={hrefFor({ hiddenGem: !hiddenOnly })}
          className={`inline-flex min-h-[44px] items-center rounded-md border px-md text-sm font-medium transition-colors ${
            hiddenOnly
              ? "border-accent bg-accent text-on-accent"
              : "border-border bg-card text-card-foreground hover:bg-muted"
          }`}
          aria-pressed={hiddenOnly}
        >
          {hiddenOnly ? "Showing hidden gems · clear" : "Hidden gems only"}
        </Link>
        {PROVINCES.map((province) => {
          const active = activeProvince === province.id;
          return (
            <Link
              key={province.id}
              href={hrefFor({ province: active ? "" : province.id })}
              className={`inline-flex min-h-[44px] items-center rounded-md border px-md text-sm font-medium transition-colors ${
                active
                  ? "border-primary bg-primary text-on-primary"
                  : "border-border bg-card text-card-foreground hover:bg-muted"
              }`}
              aria-pressed={active}
            >
              {province.name}
            </Link>
          );
        })}
      </nav>

      <div className="flex flex-wrap items-center gap-sm">
        <Badge tone="primary">{points.length} on map</Badge>
        {hiddenOnly ? <Badge tone="accent">Hidden gems only</Badge> : null}
        {activeProvince ? <Badge tone="outline">{activeProvince}</Badge> : null}
      </div>

      {points.length === 0 ? (
        <p className="card text-muted-foreground">
          No destinations match these filters. Clear a filter to see the map again.
        </p>
      ) : (
        <DestinationMap
          points={points}
          filterHref={filterPrefix}
          title={`Map of ${points.length} destinations${hiddenOnly ? " flagged as hidden gems" : ""}`}
        />
      )}
    </div>
  );
}

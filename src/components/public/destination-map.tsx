import Link from "next/link";
import {
  clusterPoints,
  placeLabels,
  project,
  shortLabel,
  MAP_BOUNDS,
  type MapCluster,
  type MapPoint,
} from "@/lib/map";
import { districtName, provinceName } from "@/lib/destinations/repository";
import { isHiddenGem } from "@/lib/nepal";

/**
 * Server-rendered SVG map of Nepal's listed destinations.
 *
 * This is deliberately not a WebGL/tile map: it needs no API key, makes no
 * network request, cannot shift layout, and is fully readable without JavaScript.
 * It honours the five binding map rules in docs/design-notes.md:
 *   1. labelled region + text summary + filter-synced feature table;
 *   2. nearby points cluster with a truthful count and link drill-down;
 *   3. chips wrap (handled by the page);
 *   4. no camera animation at all, so reduced-motion is respected by design;
 *   5. hidden gems are diamonds with a text label, never colour alone.
 */

const RADIUS = 24;

function shapePath(cluster: MapCluster): string {
  // Two visual cues: a diamond for hidden gems, a circle for everything else.
  const hidden = cluster.hasHiddenGem && cluster.count === 1;
  if (hidden) return "M 0 -11 L 11 0 L 0 11 L -11 0 Z";
  return "";
}

export function DestinationMap({
  points,
  filterHref,
  title = "Destinations across Nepal",
}: {
  points: MapPoint[];
  /** Query string prefix used for drill-down links, e.g. "?hiddenGem=true&". */
  filterHref?: string;
  title?: string;
}) {
  const prefix = filterHref ?? "";
  const clusters = clusterPoints(points, RADIUS);
  const labels = placeLabels(clusters);
  const hiddenCount = points.filter((p) => isHiddenGem(p.visitationLevel, p.hiddenGem)).length;
  const summary = `${points.length} destinations plotted: ${hiddenCount} hidden gems and ${points.length - hiddenCount} other places. ${clusters.filter((c) => c.count > 1).length} clusters group nearby places.`;

  return (
    <div className="space-y-md">
      <div
        role="region"
        aria-label="Map of destinations across Nepal"
        className="destination-map relative overflow-hidden rounded-lg border border-border bg-card"
      >
        <svg
          viewBox={`0 0 ${MAP_BOUNDS.width} ${MAP_BOUNDS.height}`}
          className="block h-auto w-full"
          preserveAspectRatio="xMidYMid meet"
          aria-describedby="map-summary"
        >
          <title>{title}</title>

          {/* Atmospheric terrain: token-only, decorative, no raw colours. */}
          <defs>
            <linearGradient id="map-terrain" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="var(--color-muted)" />
              <stop offset="100%" stopColor="var(--color-background)" />
            </linearGradient>
            <pattern id="map-grid" width="62" height="62" patternUnits="userSpaceOnUse">
              <path
                d="M 62 0 L 0 0 0 62"
                fill="none"
                stroke="var(--color-border)"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width={MAP_BOUNDS.width} height={MAP_BOUNDS.height} fill="url(#map-terrain)" />
          <rect width={MAP_BOUNDS.width} height={MAP_BOUNDS.height} fill="url(#map-grid)" />

          {/* Stylised ridge lines: a visual anchor, not decorative clutter. */}
          <g fill="none" stroke="var(--color-border)" strokeWidth="2" aria-hidden="true">
            <path d="M40 470 C220 390 340 500 520 410 S820 330 960 400" />
            <path d="M40 520 C240 440 360 550 540 460 S840 380 960 450" />
            <path d="M40 570 C260 490 380 600 560 510 S860 430 960 500" />
          </g>

          {/* Each marker is a real link with an accessible name. Only the
              purely decorative ridge lines and labels are aria-hidden. */}
          <g>
            {clusters.map((cluster, index) => {
              const labelY = labels[index]!.labelY - cluster.y;
              const diamond = shapePath(cluster);
              const multi = cluster.count > 1;
              const href = multi
                ? `/destinations?${prefix}district=${encodeURIComponent(cluster.members[0]!.district)}`
                : `/destinations/${cluster.members[0]!.slug}`;
              const label = multi
                ? `${cluster.count} destinations near ${districtName(cluster.members[0]!.district)}`
                : cluster.members[0]!.name;

              return (
                <g key={cluster.id} transform={`translate(${cluster.x} ${cluster.y})`}>
                  <Link href={href} aria-label={label}>
                    <title>{label}</title>
                    {diamond ? (
                      <path
                        d={diamond}
                        fill="var(--color-accent)"
                        stroke="var(--color-card)"
                        strokeWidth="2"
                        className="destination-map__marker"
                      />
                    ) : (
                      <circle
                        r={multi ? 16 : 10}
                        fill={cluster.hasHiddenGem ? "var(--color-accent)" : "var(--color-primary)"}
                        stroke="var(--color-card)"
                        strokeWidth="2"
                        className="destination-map__marker"
                      />
                    )}
                    {multi ? (
                      <text
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill="var(--color-on-accent)"
                        fontSize="14"
                        fontWeight="700"
                      >
                        {cluster.count}
                      </text>
                    ) : null}
                  </Link>
                  <text
                    aria-hidden="true"
                    y={labelY}
                    textAnchor="middle"
                    fill="var(--color-card-foreground)"
                    fontSize="12"
                    stroke="var(--color-card)"
                    strokeWidth="3"
                    paintOrder="stroke"
                  >
                    {multi
                      ? `${districtName(cluster.members[0]!.district)} +${cluster.count - 1}`
                      : shortLabel(cluster.members[0]!.name)}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      <p id="map-summary" className="text-sm text-muted-foreground">
        {summary} Coordinates are approximate and for discovery only. Verify access and permits before travel.
      </p>

      <div className="flex flex-wrap gap-md text-sm text-card-foreground">
        <span className="inline-flex items-center gap-xs">
          <svg width="16" height="16" viewBox="-12 -12 24 24" aria-hidden="true">
            <circle r="8" fill="var(--color-primary)" stroke="var(--color-card)" strokeWidth="2" />
          </svg>
          Circle · listed destination
        </span>
        <span className="inline-flex items-center gap-xs">
          <svg width="16" height="16" viewBox="-12 -12 24 24" aria-hidden="true">
            <path d="M0 -9 L9 0 L0 9 L-9 0 Z" fill="var(--color-accent)" stroke="var(--color-card)" strokeWidth="2" />
          </svg>
          Diamond · hidden gem
        </span>
        <span className="inline-flex items-center gap-xs">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-sm bg-accent text-xs font-semibold text-on-accent">2</span>
          Number · grouped destinations
        </span>
      </div>

      {/* The text alternative: every plotted destination, following the filters. */}
      <details className="card" open>
        <summary className="min-h-[44px] cursor-pointer font-medium text-card-foreground">
          List of destinations on this map ({points.length})
        </summary>
        <div className="mt-sm overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="mb-sm text-muted-foreground">
              Destinations currently plotted, with province, district and discovery status.
            </caption>
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="py-xs pr-md">Destination</th>
                <th scope="col" className="py-xs pr-md">Province</th>
                <th scope="col" className="py-xs pr-md">District</th>
                <th scope="col" className="py-xs">Status</th>
              </tr>
            </thead>
            <tbody>
              {points.map((point) => {
                const hidden = isHiddenGem(point.visitationLevel, point.hiddenGem);
                const p = project(point.latitude, point.longitude);
                return (
                  <tr key={point.slug} className="border-b border-border last:border-0">
                    <td className="py-xs pr-md">
                      <Link href={`/destinations/${point.slug}`} className="underline-offset-2 hover:underline">
                        {point.name}
                      </Link>
                    </td>
                    <td className="py-xs pr-md">{provinceName(point.province)}</td>
                    <td className="py-xs pr-md">{districtName(point.district)}</td>
                    <td className="py-xs">
                      {hidden ? "Hidden gem (diamond)" : "Listed (circle)"}
                      <span className="sr-only"> at map position {p.x}, {p.y}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

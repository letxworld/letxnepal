/**
 * Pure geometry for the map explorer.
 *
 * No React, no browser APIs, no client directive — this module is imported by
 * both the server-rendered SVG map and the public GeoJSON route. Keeping the
 * projection and clustering here means the visual map and the data API cannot
 * disagree about where a destination is.
 *
 * The bounds are Nepal's approximate rectangular extent, padded slightly so
 * markers never touch the viewport edge. Coordinates are declared approximate
 * in the product spec; this is placement for discovery, not navigation.
 */
import type { VisitationLevel } from "@/lib/nepal";

export const MAP_BOUNDS = {
  minLat: 26.3,
  maxLat: 30.1,
  minLng: 79.8,
  maxLng: 88.2,
  width: 1000,
  height: 620,
  padding: 32,
} as const;

export type MapPoint = {
  slug: string;
  name: string;
  latitude: number;
  longitude: number;
  province: string;
  district: string;
  hiddenGem: boolean;
  visitationLevel: VisitationLevel;
  coordinatesVerified: boolean;
};

export type ProjectedPoint = { x: number; y: number };

/**
 * Equirectangular projection clamped to the viewport and rounded to whole
 * pixels. Rounding makes server and client output identical for hydration and
 * keeps the SVG markup small and stable.
 */
export function project(latitude: number, longitude: number): ProjectedPoint {
  const { minLat, maxLat, minLng, maxLng, width, height, padding } = MAP_BOUNDS;
  const usableW = width - padding * 2;
  const usableH = height - padding * 2;
  const lngT = clamp((longitude - minLng) / (maxLng - minLng), 0, 1);
  const latT = clamp((latitude - minLat) / (maxLat - minLat), 0, 1);
  return {
    x: Math.round(padding + lngT * usableW),
    y: Math.round(padding + (1 - latT) * usableH),
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export type MapCluster = {
  id: string;
  x: number;
  y: number;
  count: number;
  hasHiddenGem: boolean;
  members: MapPoint[];
};

/**
 * Distance-based clustering in projected pixel space.
 *
 * With 23 seeded destinations there is no need for a WebGL map or a tile
 * provider. A simple greedy pass is deterministic, needs no API key, and
 * guarantees that every input point belongs to exactly one cluster — the
 * count label is therefore always truthful.
 */
export function clusterPoints(points: MapPoint[], radius = 24): MapCluster[] {
  const clusters: MapCluster[] = [];

  for (const point of points) {
    const { x, y } = project(point.latitude, point.longitude);
    const match = clusters.find(
      (cluster) => Math.hypot(cluster.x - x, cluster.y - y) <= radius,
    );
    if (match) {
      match.members.push(point);
      match.count = match.members.length;
      match.hasHiddenGem ||= isHidden(point);
      // Keep the cluster at its first member's position: stable across runs.
      continue;
    }
    clusters.push({
      id: point.slug,
      x,
      y,
      count: 1,
      hasHiddenGem: isHidden(point),
      members: [point],
    });
  }

  return clusters;
}

/**
 * A compact label for the SVG map. Full names remain in the link's accessible
 * name and in the feature table, so shortening never loses information.
 */
export function shortLabel(name: string): string {
  const beforeComma = name.split(",")[0] ?? name;
  return beforeComma
    .replace(/^Solukhumbu and Namche$/i, "Namche")
    .replace(/^Nar and Phu valleys$/i, "Nar & Phu")
    .replace(/^Jumla and the Karnali corridor$/i, "Jumla")
    .replace(/^Makalu Base Camp$/i, "Makalu BC")
    .trim();
}

export type PlacedLabel = {
  id: string;
  x: number;
  y: number;
  labelY: number;
};

/**
 * Resolve overlapping text labels in a deterministic pass.
 *
 * Visual review found three east-side labels stacked on top of each other.
 * Each label is pushed down until it clears previously placed labels that are
 * horizontally close. Input order is preserved so the SVG and the table stay
 * in the same order, and the input objects are never mutated.
 */
export function placeLabels(clusters: MapCluster[]): PlacedLabel[] {
  const placed: PlacedLabel[] = [];
  // 26 SVG units clears a 22px rendered label even when the SVG scales up.
  const minGap = 26;
  const horizontalRange = 120;

  for (const cluster of clusters) {
    let labelY = cluster.y + (cluster.count > 1 ? 30 : 26);
    let changed = true;
    while (changed) {
      changed = false;
      for (const other of placed) {
        if (Math.abs(other.x - cluster.x) > horizontalRange) continue;
        if (Math.abs(other.labelY - labelY) < minGap) {
          labelY = other.labelY + minGap;
          changed = true;
        }
      }
    }
    placed.push({ id: cluster.id, x: cluster.x, y: cluster.y, labelY });
  }

  return placed;
}

function isHidden(point: MapPoint): boolean {
  return point.hiddenGem || point.visitationLevel === "hidden";
}

export type GeoJsonFeature = {
  type: "Feature";
  geometry: { type: "Point"; coordinates: [number, number] };
  properties: {
    slug: string;
    name: string;
    province: string;
    district: string;
    hiddenGem: boolean;
    visitationLevel: VisitationLevel;
    coordinatesVerified: boolean;
  };
};

export type GeoJsonFeatureCollection = {
  type: "FeatureCollection";
  features: GeoJsonFeature[];
};

/** Lightweight GeoJSON for the documented public read-only map endpoint. */
export function toGeoJson(points: MapPoint[]): GeoJsonFeatureCollection {
  return {
    type: "FeatureCollection",
    features: points.map((point) => ({
      type: "Feature",
      geometry: {
        type: "Point",
        // GeoJSON is [longitude, latitude] — deliberately the reverse of the
        // lat/lng order used in the seed data and the SVG projection.
        coordinates: [point.longitude, point.latitude],
      },
      properties: {
        slug: point.slug,
        name: point.name,
        province: point.province,
        district: point.district,
        hiddenGem: isHidden(point),
        visitationLevel: point.visitationLevel,
        coordinatesVerified: point.coordinatesVerified,
      },
    })),
  };
}

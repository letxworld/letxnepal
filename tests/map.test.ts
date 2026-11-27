import { describe, expect, it } from "vitest";
import {
  clusterPoints,
  project,
  MAP_BOUNDS,
  toGeoJson,
  type MapPoint,
} from "@/lib/map";

/**
 * The map explorer's contract. Projection must be deterministic and bounded,
 * clustering must never drop a destination, and GeoJSON must stay read-only
 * data with the fields a lightweight client needs.
 */

function point(slug: string, lat: number, lng: number, hidden = false): MapPoint {
  return {
    slug,
    name: slug,
    latitude: lat,
    longitude: lng,
    province: "GANDAKI",
    district: "KASKI",
    hiddenGem: hidden,
    visitationLevel: hidden ? "hidden" : "established",
    coordinatesVerified: true,
  };
}

describe("projection", () => {
  it("keeps every real destination inside the viewport", async () => {
    const { DESTINATIONS } = await import("@/data/destinations");
    for (const d of DESTINATIONS) {
      const p = project(d.latitude, d.longitude);
      expect(p.x, `${d.slug} x`).toBeGreaterThanOrEqual(0);
      expect(p.x, `${d.slug} x`).toBeLessThanOrEqual(MAP_BOUNDS.width);
      expect(p.y, `${d.slug} y`).toBeGreaterThanOrEqual(0);
      expect(p.y, `${d.slug} y`).toBeLessThanOrEqual(MAP_BOUNDS.height);
    }
  });

  it("places north-west points above and left of south-east points", () => {
    const nw = project(29.5, 80.3);
    const se = project(26.7, 87.9);
    expect(nw.y).toBeLessThan(se.y);
    expect(nw.x).toBeLessThan(se.x);
  });

  it("rounds to stable same-day output for SSR hydration", () => {
    expect(project(28.2096, 83.9856)).toEqual(project(28.2096, 83.9856));
    expect(Number.isInteger(project(28.2096, 83.9856).x)).toBe(true);
  });
});

describe("clustering", () => {
  it("never drops a point", () => {
    const points = [
      point("a", 28.2, 83.9),
      point("b", 28.21, 83.91),
      point("c", 27.4, 85.3),
    ];
    const clusters = clusterPoints(points, 24);
    const rendered = clusters.reduce((sum, c) => sum + c.count, 0);
    expect(rendered).toBe(points.length);
  });

  it("groups nearby points into one cluster with a count", () => {
    const clusters = clusterPoints(
      [point("a", 28.2, 83.9), point("b", 28.201, 83.902)],
      24,
    );
    expect(clusters).toHaveLength(1);
    expect(clusters[0]!.count).toBe(2);
    expect(clusters[0]!.members.map((m) => m.slug).sort()).toEqual(["a", "b"]);
  });

  it("keeps isolated points as single markers", () => {
    const clusters = clusterPoints([point("a", 28.2, 83.9), point("b", 27.4, 85.3)], 24);
    expect(clusters.every((c) => c.count === 1)).toBe(true);
  });

  it("mixes hidden and non-hidden members in one cluster", () => {
    const clusters = clusterPoints(
      [point("a", 28.2, 83.9, true), point("b", 28.201, 83.902, false)],
      24,
    );
    expect(clusters[0]!.hasHiddenGem).toBe(true);
  });
});

describe("GeoJSON contract", () => {
  it("emits a FeatureCollection with point geometry in [lng, lat] order", () => {
    const geo = toGeoJson([point("a", 28.2, 83.9, true)]);
    expect(geo.type).toBe("FeatureCollection");
    expect(geo.features).toHaveLength(1);
    const feature = geo.features[0]!;
    expect(feature.geometry.type).toBe("Point");
    expect(feature.geometry.coordinates).toEqual([83.9, 28.2]);
    expect(feature.properties.hiddenGem).toBe(true);
    expect(feature.properties.coordinatesVerified).toBe(true);
    expect(feature.properties.slug).toBe("a");
  });

  it("marks unverified coordinates explicitly rather than hiding them", () => {
    const p = point("a", 28.2, 83.9);
    p.coordinatesVerified = false;
    expect(toGeoJson([p]).features[0]!.properties.coordinatesVerified).toBe(false);
  });
});

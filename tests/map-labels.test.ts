import { describe, expect, it } from "vitest";
import {
  clusterPoints,
  placeLabels,
  type MapPoint,
} from "@/lib/map";

function point(slug: string, lat: number, lng: number): MapPoint {
  return {
    slug,
    name: slug,
    latitude: lat,
    longitude: lng,
    province: "KOSHI",
    district: slug,
    hiddenGem: false,
    visitationLevel: "established",
    coordinatesVerified: true,
  };
}

describe("label placement", () => {
  it("does not mutate the input clusters", () => {
    const clusters = clusterPoints([point("a", 28.2, 83.9), point("b", 27.4, 85.3)], 24);
    const before = JSON.stringify(clusters);
    placeLabels(clusters);
    expect(JSON.stringify(clusters)).toBe(before);
  });

  it("keeps labels apart when markers are vertically close", () => {
    // Three markers within 24px horizontally but spread vertically enough not
    // to cluster — the exact east-side collision seen in the visual review.
    const clusters = clusterPoints(
      [point("a", 27.85, 86.25), point("b", 27.8, 86.25), point("c", 27.75, 86.25)],
      8,
    );
    const placed = placeLabels(clusters);
    const ys = placed.map((p) => p.labelY);
    expect(new Set(ys).size).toBe(ys.length);
    for (let i = 1; i < ys.length; i++) {
      expect(Math.abs(ys[i]! - ys[i - 1]!)).toBeGreaterThanOrEqual(26);
    }
  });

  it("preserves cluster order so the table and map agree", () => {
    const clusters = clusterPoints(
      [point("a", 28.2, 83.9), point("b", 28.21, 83.91), point("c", 27.4, 85.3)],
      24,
    );
    const placed = placeLabels(clusters);
    expect(placed.map((p) => p.id)).toEqual(clusters.map((c) => c.id));
  });

  it("keeps a single label near its marker", () => {
    const placed = placeLabels(clusterPoints([point("a", 28.2, 83.9)], 24));
    expect(placed[0]!.labelY).toBeGreaterThan(0);
  });
});

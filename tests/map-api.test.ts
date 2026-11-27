import { describe, expect, it } from "vitest";
import { readFileSync } from "./helpers/fs";

/** The map endpoint is read-only data for developers, under the public v1 namespace. */
const ROUTE = "src/app/api/v1/map/destinations/route.ts";

describe("map GeoJSON endpoint", () => {
  it("exists", () => {
    expect(readFileSync(ROUTE).length).toBeGreaterThan(0);
  });

  it("exports only GET or HEAD (public namespace is read-only)", () => {
    const source = readFileSync(ROUTE);
    const exported = [...source.matchAll(/export\s+(?:async\s+)?function\s+([A-Za-z_$][\w$]*)/g)].map(
      (m) => m[1]!,
    );
    expect(exported.length).toBeGreaterThan(0);
    expect(exported.every((name) => ["GET", "HEAD"].includes(name))).toBe(true);
  });

  it("reuses the shared GeoJSON builder and does not branch on HTTP method", () => {
    const source = readFileSync(ROUTE);
    expect(source).toMatch(/toGeoJson/);
    expect(source).not.toMatch(/request\.method/);
  });

  it("is documented in the public API docs", () => {
    expect(readFileSync("src/app/api-docs/page.tsx")).toMatch(/map\/destinations/);
  });
});

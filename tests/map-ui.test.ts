import { describe, expect, it } from "vitest";
import { readFileSync } from "./helpers/fs";

/**
 * Structural gates for the five binding map rules recorded in
 * docs/design-notes.md. These are cheap, permanent checks for defects that are
 * otherwise only caught by a manual accessibility audit.
 */
const MAP = readFileSync("src/components/public/destination-map.tsx");
const PAGE = readFileSync("src/app/map/page.tsx");
const CSS = readFileSync("src/app/globals.css");

describe("map text alternative", () => {
  it("labels the map region", () => {
    expect(MAP).toMatch(/role="region"/);
    expect(MAP).toMatch(/aria-label="/);
  });

  it("offers a text summary and a filter-synced feature list", () => {
    expect(MAP).toMatch(/<table/);
    expect(MAP).toMatch(/<caption/);
    expect(PAGE).toMatch(/hiddenGem: !hiddenOnly|province: activeProvince/);
  });
});

describe("cluster dense points", () => {
  it("renders a count label on multi-point clusters", () => {
    expect(MAP).toMatch(/cluster\.count > 1/);
    expect(MAP).toMatch(/<text/);
  });

  it("uses links for drill-down so keyboard and no-JS users can enter a cluster", () => {
    expect(MAP).toMatch(/<Link/);
  });
});

describe("map symbology not colour alone", () => {
  it("pairs a shape with a text label in a legend", () => {
    expect(MAP).toMatch(/<title/);
    expect(MAP).toMatch(/shape/);
    expect(MAP).toMatch(/aria-hidden="true"/);
  });

  it("declares a colour-blind-safe hidden-gem shape (diamond, not just colour)", () => {
    expect(MAP).toMatch(/M\s*0\s*-9/);
  });

  it("paints with design tokens, never raw hex", () => {
    expect(MAP).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(MAP).toMatch(/var\(--color-/);
  });
});

describe("map camera and motion", () => {
  it("uses no animation loop, fly-to or scroll-scrub", () => {
    expect(MAP).not.toMatch(/requestAnimationFrame|flyTo|setInterval/);
    expect(CSS).toMatch(/prefers-reduced-motion:\s*reduce/);
  });
});

describe("map layout", () => {
  it("uses a fixed aspect ratio so it cannot shift layout", () => {
    expect(MAP).toMatch(/viewBox=\{`0 0 \$\{MAP_BOUNDS.width\} \$\{MAP_BOUNDS.height\}`\}/);
    expect(CSS).toMatch(/\.destination-map/);
  });
});

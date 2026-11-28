import { describe, expect, it } from "vitest";
import { readFileSync } from "./helpers/fs";

/** Gates for the new, admin-driven landing page. */
const HOME = readFileSync("src/app/page.tsx");
const CSS = readFileSync("src/app/globals.css");
const NAV = readFileSync("src/components/layout/site-chrome.tsx");

describe("navigation", () => {
  it("has exactly the four requested tabs", () => {
    const labels = [...NAV.matchAll(/href: "\/([^"]+)", label: "([^"]+)"/g)].map((m) => m[2]);
    expect(labels).toEqual(["Blogs", "Packages", "Map", "Alert"]);
  });

  it("does not expose the removed destination tabs", () => {
    for (const tab of ["Destinations", "Hidden gems", "Trails", "Adventures", "Coverage"]) {
      expect(NAV).not.toContain(`label: "${tab}"`);
    }
  });
});

describe("animated landing", () => {
  it("uses a CSS/SVG animated Nepal backdrop rather than a static photo", () => {
    expect(HOME).toMatch(/NepalBackdrop|nepal-backdrop/);
    expect(CSS).toMatch(/@keyframes/);
    expect(CSS).toMatch(/prefers-reduced-motion:\s*reduce/);
  });

  it("holds no hard-coded destination data", () => {
    expect(HOME).not.toMatch(/getHomeSections|getHiddenGems|DESTINATIONS|SEED_/);
    // PROVINCES.map is intentional: the official taxonomy powers the hierarchy.
  });
});

describe("hierarchical search", () => {
  it("offers Nepal -> Province -> District -> destination", () => {
    expect(HOME).toMatch(/All of Nepal/);
    expect(HOME).toMatch(/<select/);
    expect(HOME).toMatch(/name="province"/);
    expect(HOME).toMatch(/name="district"/);
    expect(HOME).toMatch(/name="q"/);
  });

  it("routes search to a single destination results page", () => {
    expect(HOME).toMatch(/action="\/destinations"/);
  });
});

describe("admin pins", () => {
  it("renders pinned destinations and packages from the content store", () => {
    expect(HOME).toMatch(/readContent/);
    expect(HOME).toMatch(/pinnedDestinations/);
    expect(HOME).toMatch(/pinnedPackages/);
  });

  it("shows an honest empty state when nothing is pinned", () => {
    expect(HOME).toMatch(/Nothing pinned yet/);
  });
});

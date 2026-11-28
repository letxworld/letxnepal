import { describe, expect, it } from "vitest";
import { readFileSync } from "./helpers/fs";

/**
 * The homepage must read as an inviting travel publication, not a data table.
 * These gates keep the image-led structure honest: a full-bleed photographic
 * hero with protected text contrast, image-led rails, and licensed assets only.
 */
const HOME = readFileSync("src/app/page.tsx");
const CARD = readFileSync("src/components/public/destination-card.tsx");
const CSS = readFileSync("src/app/globals.css");
const PHOTOS = readFileSync("src/lib/photos.ts");

describe("photo-led hero", () => {
  it("uses a local licensed photograph as the hero backdrop", () => {
    expect(HOME).toMatch(/HERO_IMAGE/);
    expect(HOME).toMatch(/<Image/);
    expect(HOME).toMatch(/priority/);
    expect(PHOTOS).toMatch(/hero-himalaya\.webp/);
  });

  it("gives the hero image a real alt and hides a duplicate decorative layer", () => {
    expect(HOME).toMatch(/IMAGE_ALT/);
    expect(HOME).toMatch(/aria-hidden="true"/);
  });

  it("protects text contrast with a gradient scrim, not a flat wash", () => {
    expect(CSS).toMatch(/\.hero-scrim/);
    expect(CSS).toMatch(/linear-gradient/);
  });

  it("keeps the mission heading and the working search form", () => {
    expect(HOME).toMatch(/postcards/);
    expect(HOME).toMatch(/action="\/destinations"/);
    expect(HOME).toMatch(/name="q"/);
  });
});

describe("image-led sections", () => {
  it("shows photographs on destination cards", () => {
    expect(CARD).toMatch(/<Image/);
    expect(CARD).toMatch(/imageFor/);
  });

  it("adds an inspiration band and an events band like the reference site", () => {
    expect(HOME).toMatch(/Season highlights/i);
    expect(HOME).toMatch(/Events &amp; festivals|Events & festivals/i);
  });

  it("uses only locally credited images", () => {
    const used = [...PHOTOS.matchAll(/([\w-]+\.webp)/g)].map((m) => m[1]!);
    expect(used.length).toBeGreaterThan(0);
    const credits = readFileSync("public/images/credits.json");
    for (const file of used) expect(credits, `uncredited ${file}`).toContain(`/images/${file}`);
  });
});

describe("performance and accessibility", () => {
  it("prevents layout shift with fill inside an aspect-ratio box", () => {
    expect(CARD).toMatch(/aspect-\[16\/9\]/);
    expect(CARD).toMatch(/<Image[\s\S]*fill/);
  });

  it("keeps the reduced-motion and focus gates intact", () => {
    expect(CSS).toMatch(/prefers-reduced-motion:\s*reduce/);
    expect(CSS).toMatch(/:focus-visible/);
  });
});

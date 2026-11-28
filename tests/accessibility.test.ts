import { describe, expect, it } from "vitest";
import { readFileSync } from "./helpers/fs";

/**
 * Structural accessibility gates for the rebuilt platform. Cheap, permanent
 * checks for defects that are expensive to find by hand.
 */
const CSS = readFileSync("src/app/globals.css");
const LAYOUT = readFileSync("src/app/layout.tsx");
const CHROME = readFileSync("src/components/layout/site-chrome.tsx");
const HOME = readFileSync("src/app/page.tsx");

describe("document structure", () => {
  it("declares a language on the html element", () => {
    expect(LAYOUT).toMatch(/<html lang="en">/);
  });

  it("provides a skip link to the main content", () => {
    expect(LAYOUT).toMatch(/href="#main"/);
    expect(CHROME).toMatch(/id="main"/);
  });

  it("gives the landing page a single h1", () => {
    expect(HOME.match(/<h1[^>]*>/g) ?? []).toHaveLength(1);
  });
});

describe("focus visibility", () => {
  it("defines a visible focus style rather than removing outlines", () => {
    expect(CSS).toMatch(/:focus-visible/);
    expect(CSS).not.toMatch(/outline:\s*none\s*;/);
  });
});

describe("reduced motion", () => {
  it("respects prefers-reduced-motion for the animated backdrop", () => {
    expect(CSS).toMatch(/prefers-reduced-motion:\s*reduce/);
    expect(CSS).toMatch(/animation-duration:\s*0\.01ms/);
  });
});

describe("touch targets", () => {
  it("sets a 44px minimum on interactive classes", () => {
    expect(CSS).toMatch(/min-h-\[44px\]/);
  });
});

describe("base typography", () => {
  it("uses a 16px base font size and 1.5 line height", () => {
    expect(CSS).toMatch(/font-size:\s*16px/);
    expect(CSS).toMatch(/line-height:\s*1\.5/);
  });
});

describe("image and icon hygiene", () => {
  const sources = ["src/app/page.tsx", "src/components/landing/nepal-backdrop.tsx"];
  const emoji = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/u;

  for (const file of sources) {
    it(`${file} contains no emoji`, () => {
      expect(readFileSync(file)).not.toMatch(emoji);
    });
  }

  it("keeps decorative animation hidden from assistive tech", () => {
    const backdrop = readFileSync("src/components/landing/nepal-backdrop.tsx");
    expect(backdrop).toMatch(/aria-hidden="true"/);
    expect(CSS).toMatch(/\.nepal-backdrop\s*\{[^}]*pointer-events:\s*none/s);
  });
});

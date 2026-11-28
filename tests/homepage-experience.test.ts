import { describe, expect, it } from "vitest";
import { readFileSync } from "./helpers/fs";

/**
 * Homepage experience gates.
 *
 * The design system names "Aurora UI" and the discovery skill's
 * marketplace-directory pattern puts search in the hero. These tests keep both
 * decisions honest: a working search form with a real label, a decorative
 * backdrop built only from design tokens, and coverage numbers read from the
 * repository rather than invented social proof.
 */

function source(path: string): string {
  try {
    return readFileSync(path);
  } catch {
    return "";
  }
}

const HOME = source("src/app/page.tsx");
const AURORA = source("src/components/public/aurora-backdrop.tsx");
const CSS = source("src/app/globals.css");

describe("search-first hero", () => {
  it("submits a plain GET search to the destinations index", () => {
    expect(HOME).toMatch(/<form[^>]*action="\/destinations"[^>]*method="get"/);
    expect(HOME).toMatch(/<input[^>]*name="q"/);
  });

  it("gives the search input a real label, not a placeholder alone", () => {
    expect(HOME).toMatch(/<label[^>]*htmlFor="[^"]+"/);
    expect(HOME).toMatch(/id="[^"]+"[^>]*name="q"/);
  });

  it("keeps the single mission heading and the postcards hook", () => {
    expect(HOME.match(/<h1[^>]*>/g) ?? []).toHaveLength(1);
    expect(HOME).toMatch(/postcards/);
  });

  it("uses high-contrast white text on the photo scrim, not pale primary", () => {
    // The hero is now a full-bleed photograph with a dark token-derived scrim,
    // so white (card) text is the high-contrast choice. Primary sky blue on a
    // light background was the old 2.6:1 failure this guard originally caught.
    expect(HOME).toMatch(/tracking-wide text-card/);
    expect(HOME).not.toMatch(/tracking-wide text-primary/);
    expect(HOME).toMatch(/hero-scrim/);
    // Visual review found /90 body copy too faint over the photo. Full card
    // white on the 92% foreground scrim is the readable, AA-safe choice.
    expect(HOME).not.toMatch(/text-card\/(70|80|90)/);
  });
});

describe("coverage proof strip", () => {
  it("renders the real repository totals in a definition list", () => {
    expect(HOME).toMatch(/<dl[^>]*aria-label="[^"]*coverage[^"]*"/i);
    for (const field of [
      "destinations",
      "hiddenGems",
      "provincesCovered",
      "districtsCovered",
    ]) {
      expect(HOME, `missing live coverage field: ${field}`).toContain(
        `coverage.totals.${field}`,
      );
    }
  });

  it("does not hardcode coverage counts in the hero", () => {
    expect(HOME).not.toMatch(/>23</);
    expect(HOME).not.toMatch(/>15</);
  });
});

describe("aurora backdrop", () => {
  it("exists as a dedicated component", () => {
    expect(AURORA.length).toBeGreaterThan(0);
  });

  it("is decorative: hidden from assistive tech and out of the pointer path", () => {
    expect(AURORA).toMatch(/aria-hidden="true"/);
    expect(AURORA).toMatch(/pointer-events-none/);
  });

  it("uses design tokens only, never raw colours", () => {
    expect(AURORA).toMatch(/var\(--color-/);
    expect(AURORA).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(CSS).toMatch(/\.aurora-backdrop/);
    expect(CSS).toMatch(/color-mix\(in srgb, var\(--color-/);
  });

  it("does not shift layout: it is absolutely positioned inside its section", () => {
    expect(CSS).toMatch(/\.aurora-backdrop\s*\{[^}]*position:\s*absolute/s);
    expect(HOME).toMatch(/relative isolate/);
  });
});

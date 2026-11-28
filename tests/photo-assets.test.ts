import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

/** Photo assets must be real WebP files with full attribution metadata. */
const IMAGES = join(process.cwd(), "public/images");

function webpDimensions(path: string): { width: number; height: number } | null {
  const buf = readFileSync(path);
  if (buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WEBP") return null;
  const chunk = buf.toString("ascii", 12, 16);
  if (chunk === "VP8X") {
    return {
      width: buf.readUIntLE(24, 3) + 1,
      height: buf.readUIntLE(27, 3) + 1,
    };
  }
  if (chunk === "VP8 ") {
    // Lossy VP8: 14-bit width/height at offsets 26/28 (sync code at 23-25).
    return {
      width: buf.readUInt16LE(26) & 0x3fff,
      height: buf.readUInt16LE(28) & 0x3fff,
    };
  }
  if (chunk === "VP8L") {
    const bits = buf.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
  }
  return null;
}

describe("photo assets", () => {
  const credits = JSON.parse(readFileSync(join(IMAGES, "credits.json"), "utf8")) as Array<{
    file: string;
    alt: string;
    license: string;
    source: string;
  }>;

  it("ships at least eight photographs", () => {
    expect(credits.length).toBeGreaterThanOrEqual(8);
  });

  it.each(credits)("$file is a real WebP within the hero size budget", (credit) => {
    const path = join(IMAGES, credit.file.replace("/images/", ""));
    expect(existsSync(path), `${credit.file} missing`).toBe(true);
    const dims = webpDimensions(path);
    expect(dims, `${credit.file} is not WebP`).not.toBeNull();
    expect(dims!.height).toBeGreaterThan(400);
    expect(readFileSync(path).length).toBeLessThan(1_500_000);
  });

  it.each(credits)("$file credits a free licence and a source", (credit) => {
    expect(credit.license).toMatch(/CC BY|CC0|public domain/i);
    expect(credit.source).toMatch(/^https:\/\/commons.wikimedia.org\//);
    expect(credit.alt.length).toBeGreaterThan(10);
  });

  it("documents the licence decision in a human-readable credits file", () => {
    const md = readFileSync(join(IMAGES, "CREDITS.md"), "utf8");
    expect(md).toMatch(/Wikimedia Commons/);
    expect(md).toMatch(/ntb.gov.np/);
  });

  it("keeps all asset files referenced by credits", () => {
    const files = readdirSync(IMAGES).filter((f) => f.endsWith(".webp"));
    const credited = new Set(credits.map((c) => c.file.replace("/images/", "")));
    expect(files.filter((f) => !credited.has(f))).toEqual([]);
  });
});

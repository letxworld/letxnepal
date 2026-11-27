import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * The CI workflow runs `npm run lint` on every push. It must be non-interactive
 * and backed by a committed config, otherwise CI hangs or silently skips lint.
 */
const root = process.cwd();

describe("lint configuration", () => {
  it("ships an ESLint flat config", () => {
    expect(existsSync(join(root, "eslint.config.mjs"))).toBe(true);
  });

  it("uses the ESLint CLI, not the deprecated interactive next lint", () => {
    const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as {
      scripts: Record<string, string>;
    };
    expect(pkg.scripts.lint).toMatch(/eslint/);
    expect(pkg.scripts.lint).not.toMatch(/next lint/);
  });

  it("lints the app, components, lib and tests", () => {
    const config = readFileSync(join(root, "eslint.config.mjs"), "utf8");
    for (const dir of ["src", "tests"]) {
      expect(config, `config does not include ${dir}`).toContain(dir);
    }
  });
});

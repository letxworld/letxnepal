/**
 * JSON-file blog store for local development and pre-database deployments.
 *
 * Writes are atomic (write temp, rename) so a crash cannot leave a truncated
 * file. In production this is replaced by a Postgres-backed BlogStore; the
 * interface in ./store is the seam.
 */
import { readFileSync, writeFileSync, renameSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import type { BlogPost, BlogStore } from "./store";

const DATA_DIR = join(process.cwd(), ".data");
const FILE = join(DATA_DIR, "blog-posts.json");

function readAll(): BlogPost[] {
  if (!existsSync(FILE)) return [];
  try {
    const parsed: unknown = JSON.parse(readFileSync(FILE, "utf8"));
    return Array.isArray(parsed) ? (parsed as BlogPost[]) : [];
  } catch {
    return [];
  }
}

function writeAll(posts: BlogPost[]): void {
  mkdirSync(DATA_DIR, { recursive: true });
  const temp = `${FILE}.${process.pid}.tmp`;
  writeFileSync(temp, JSON.stringify(posts, null, 2) + "\n", "utf8");
  renameSync(temp, FILE);
}

/** Server-only singleton. Do not import from a client component. */
let instance: BlogStore | undefined;

export function fileBlogStore(): BlogStore {
  if (instance) return instance;
  instance = {
    get: (slug) => readAll().find((post) => post.slug === slug),
    set: (post) => {
      const posts = readAll();
      const index = posts.findIndex((entry) => entry.slug === post.slug);
      if (index >= 0) posts[index] = post;
      else posts.push(post);
      writeAll(posts);
    },
    delete: (slug) => writeAll(readAll().filter((post) => post.slug !== slug)),
    all: () => readAll(),
  };
  return instance;
}

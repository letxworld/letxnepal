/**
 * JSON file store for admin-authored content. Atomic writes; no seeds.
 * Replace with Postgres behind the same interface when available.
 */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { ContentState } from "./store";

const DIR = join(process.cwd(), ".data");
const FILE = join(DIR, "content.json");

export function emptyContent(): ContentState {
  return { destinations: [], packages: [], alerts: [], pins: { destinations: [], packages: [] } };
}

function read<T>(file: string, fallback: T): T {
  if (!existsSync(file)) return fallback;
  try {
    return JSON.parse(readFileSync(file, "utf8")) as T;
  } catch {
    return fallback;
  }
}

function write<T>(file: string, value: T): void {
  mkdirSync(DIR, { recursive: true });
  const temp = `${file}.${process.pid}.tmp`;
  writeFileSync(temp, JSON.stringify(value, null, 2) + "\n", "utf8");
  renameSync(temp, file);
}

export function readContent(): ContentState {
  const stored = read<ContentState>(FILE, emptyContent());
  return { ...emptyContent(), ...stored };
}

export function writeContent(state: ContentState): void {
  write(FILE, state);
}

export function updateContent(mutate: (state: ContentState) => ContentState): ContentState {
  const next = mutate(readContent());
  writeContent(next);
  return next;
}


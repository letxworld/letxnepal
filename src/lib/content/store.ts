/**
 * Admin-authored content domain.
 *
 * The platform ships with NO destinations. Everything shown publicly — places,
 * packages, alerts and the landing-page pins — is added by an admin. This module
 * is pure: validation and authorisation live here, I/O lives in the file store.
 * The province/district taxonomy remains the factual spine for search.
 */
import { authorize, type Actor } from "@/lib/auth/roles";
import { districtById, provinceById } from "@/lib/nepal";

export type Destination = {
  slug: string;
  name: string;
  nepaliName: string;
  province: string;
  district: string;
  summary: string;
  latitude: number;
  longitude: number;
};

export type Package = {
  slug: string;
  title: string;
  summary: string;
  priceNpr: number;
  durationDays: number;
};

export type Alert = {
  id: string;
  title: string;
  message: string;
  expiresAt: string;
};

export type Pins = { destinations: string[]; packages: string[] };

export type ContentState = {
  destinations: Destination[];
  packages: Package[];
  alerts: Alert[];
  pins: Pins;
};

export type DestinationInput = Omit<Destination, "slug">;
export type PackageInput = Omit<Package, "slug">;
export type AlertInput = Omit<Alert, "id">;

type Result<T> = { ok: true; item: T } | { ok: false; error: string };

function canWrite(actor: Actor, capability: "blog:write" | "hotel:create" = "blog:write"): boolean {
  return authorize(actor, capability).allowed;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\p{Letter}\p{Number}]+/gu, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

export function createDestination(actor: Actor, state: ContentState, input: DestinationInput): Result<Destination> {
  if (!canWrite(actor)) return { ok: false, error: "Not authorised to add destinations." };
  const name = input.name?.trim() ?? "";
  if (name.length < 2) return { ok: false, error: "A destination name is required." };
  const province = provinceById(input.province);
  if (!province) return { ok: false, error: "Choose a province from the official list." };
  const district = districtById(input.district);
  if (!district || district.province !== province.id) {
    return { ok: false, error: "Choose a district that belongs to that province." };
  }
  if (!Number.isFinite(input.latitude) || !Number.isFinite(input.longitude)) {
    return { ok: false, error: "Valid coordinates are required for the map." };
  }
  const slug = slugify(name);
  if (state.destinations.some((entry) => entry.slug === slug)) {
    return { ok: false, error: "A destination with that name already exists." };
  }
  return {
    ok: true,
    item: {
      slug,
      name,
      nepaliName: input.nepaliName?.trim() ?? "",
      province: province.id,
      district: district.id,
      summary: input.summary?.trim() ?? "",
      latitude: input.latitude,
      longitude: input.longitude,
    },
  };
}

export function createPackage(actor: Actor, state: ContentState, input: PackageInput): Result<Package> {
  if (!canWrite(actor)) return { ok: false, error: "Not authorised to add packages." };
  const title = input.title?.trim() ?? "";
  if (title.length < 3) return { ok: false, error: "A package title is required." };
  if (!Number.isFinite(input.priceNpr) || input.priceNpr < 0) {
    return { ok: false, error: "A valid price is required." };
  }
  if (!Number.isInteger(input.durationDays) || input.durationDays < 1) {
    return { ok: false, error: "Duration must be at least one day." };
  }
  const slug = slugify(title);
  if (state.packages.some((entry) => entry.slug === slug)) {
    return { ok: false, error: "A package with that title already exists." };
  }
  return {
    ok: true,
    item: {
      slug,
      title,
      summary: input.summary?.trim() ?? "",
      priceNpr: input.priceNpr,
      durationDays: input.durationDays,
    },
  };
}

export function setAlert(actor: Actor, _state: ContentState, input: AlertInput): Result<Alert> {
  if (!canWrite(actor)) return { ok: false, error: "Not authorised to set alerts." };
  const title = input.title?.trim() ?? "";
  if (title.length < 3) return { ok: false, error: "An alert title is required." };
  if (Number.isNaN(Date.parse(input.expiresAt))) {
    return { ok: false, error: "A valid expiry date is required." };
  }
  return {
    ok: true,
    item: {
      id: slugify(title) || "alert",
      title,
      message: input.message?.trim() ?? "",
      expiresAt: new Date(input.expiresAt).toISOString(),
    },
  };
}

export function setPins(actor: Actor, state: ContentState, pins: Pins): Result<Pins> {
  if (!canWrite(actor)) return { ok: false, error: "Not authorised to pin content." };
  const validDestinations = new Set(state.destinations.map((entry) => entry.slug));
  const validPackages = new Set(state.packages.map((entry) => entry.slug));
  if (!pins.destinations.every((slug) => validDestinations.has(slug))) {
    return { ok: false, error: "Pinned destinations must already exist." };
  }
  if (!pins.packages.every((slug) => validPackages.has(slug))) {
    return { ok: false, error: "Pinned packages must already exist." };
  }
  return { ok: true, item: pins };
}

/** Active alerts only: expired warnings never appear publicly. */
export function activeAlerts(state: ContentState, now = new Date()): Alert[] {
  return state.alerts.filter((alert) => Date.parse(alert.expiresAt) > now.getTime());
}

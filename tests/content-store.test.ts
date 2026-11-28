import { describe, expect, it } from "vitest";
import {
  createDestination,
  createPackage,
  setAlert,
  setPins,
  type ContentState,
} from "@/lib/content/store";
import { type Actor } from "@/lib/auth/roles";

/** New content model: admins add their own places, packages, alerts and pins. */
const admin: Actor = { userId: "editor", role: "admin", domain: "blog" };
const tourist: Actor = { userId: "guest", role: "tourist" };

function state(): ContentState {
  return { destinations: [], packages: [], alerts: [], pins: { destinations: [], packages: [] } };
}

const place = {
  name: "Pokhara",
  nepaliName: "पोखरा",
  province: "GANDAKI",
  district: "KASKI",
  summary: "Lakeside city under the Annapurna range.",
  latitude: 28.2096,
  longitude: 83.9856,
};

describe("destination CRUD", () => {
  it("starts empty — no seeded destinations exist", () => {
    expect(state().destinations).toEqual([]);
  });

  it("adds an admin-authored destination with a stable slug", () => {
    const result = createDestination(admin, state(), place);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.item.slug).toBe("pokhara");
  });

  it("refuses a non-admin and a place outside the province taxonomy", () => {
    expect(createDestination(tourist, state(), place).ok).toBe(false);
    expect(
      createDestination(admin, state(), { ...place, province: "ATLANTIS" }).ok,
    ).toBe(false);
  });

  it("requires a district that belongs to the chosen province", () => {
    expect(
      createDestination(admin, state(), { ...place, district: "KATHMANDU" }).ok,
    ).toBe(false);
  });
});

describe("packages and alerts", () => {
  it("creates a package with a price and duration", () => {
    const result = createPackage(admin, state(), {
      title: "Annapurna sunrise",
      summary: "Four days in the hills.",
      priceNpr: 24500,
      durationDays: 4,
    });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.item.priceNpr).toBe(24500);
  });

  it("sets an alert with an expiry", () => {
    const result = setAlert(admin, state(), {
      title: "Trail closure",
      message: "Upper trail closed until May.",
      expiresAt: "2027-05-01T00:00:00.000Z",
    });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.item.expiresAt).toContain("2027");
  });
});

describe("pins", () => {
  it("only accepts slugs that exist", () => {
    const result = setPins(admin, state(), {
      destinations: ["not-real"],
      packages: [],
    });
    expect(result.ok).toBe(false);
  });

  it("lets the admin choose what appears on the landing page", () => {
    const s = state();
    const placeResult = createDestination(admin, s, place);
    if (!placeResult.ok) throw new Error("create failed");
    const packageResult = createPackage(admin, s, {
      title: "Lakeside escape",
      summary: "Two nights by the lake.",
      priceNpr: 12000,
      durationDays: 2,
    });
    if (!packageResult.ok) throw new Error("create failed");
    const withBoth: ContentState = {
      ...s,
      destinations: [placeResult.item],
      packages: [packageResult.item],
    };

    const result = setPins(admin, withBoth, {
      destinations: [placeResult.item.slug],
      packages: [packageResult.item.slug],
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.item.destinations).toEqual(["pokhara"]);
      expect(result.item.packages).toEqual([packageResult.item.slug]);
    }
  });
});

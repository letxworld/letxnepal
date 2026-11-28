import { NextResponse } from "next/server";
import { z } from "zod";
import { requireBlogWrite } from "@/lib/blog/auth.server";
import { readContent, updateContent } from "@/lib/content/file-store.server";
import {
  createDestination,
  createPackage,
  setAlert,
  setPins,
  activeAlerts,
} from "@/lib/content/store";

export const dynamic = "force-dynamic";

const destinationSchema = z.object({
  action: z.literal("destination"),
  name: z.string().min(2).max(120),
  nepaliName: z.string().max(120).default(""),
  province: z.string().min(1),
  district: z.string().min(1),
  summary: z.string().max(500).default(""),
  latitude: z.number().min(26).max(31),
  longitude: z.number().min(79).max(89),
});

const packageSchema = z.object({
  action: z.literal("package"),
  title: z.string().min(3).max(160),
  summary: z.string().max(500).default(""),
  priceNpr: z.number().int().min(0).max(100_000_000),
  durationDays: z.number().int().min(1).max(90),
});

const alertSchema = z.object({
  action: z.literal("alert"),
  title: z.string().min(3).max(160),
  message: z.string().max(1000).default(""),
  expiresAt: z.string().datetime(),
});

const pinsSchema = z.object({
  action: z.literal("pins"),
  destinations: z.array(z.string()),
  packages: z.array(z.string()),
});

const deleteSchema = z.object({
  action: z.literal("delete"),
  kind: z.enum(["destination", "package", "alert"]),
  id: z.string().min(1),
});

const schema = z.discriminatedUnion("action", [
  destinationSchema,
  packageSchema,
  alertSchema,
  pinsSchema,
  deleteSchema,
]);

function denied(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

/** GET /api/admin/content — current state for the editor. */
export async function GET(request: Request) {
  const auth = requireBlogWrite(request);
  if (!auth.ok) return denied(auth.error, auth.status);
  return NextResponse.json({ state: readContent(), activeAlerts: activeAlerts(readContent()) });
}

/** POST /api/admin/content — add content or choose what is pinned. */
export async function POST(request: Request) {
  const auth = requireBlogWrite(request);
  if (!auth.ok) return denied(auth.error, auth.status);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return denied("Invalid JSON body.", 400);
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return denied("Invalid content payload.", 422);

  const input = parsed.data;
  const actor = auth.actor;
  let error: string | null = null;

  updateContent((state) => {
    switch (input.action) {
      case "destination": {
        const result = createDestination(actor, state, input);
        if (!result.ok) { error = result.error; return state; }
        return { ...state, destinations: [...state.destinations, result.item] };
      }
      case "package": {
        const result = createPackage(actor, state, input);
        if (!result.ok) { error = result.error; return state; }
        return { ...state, packages: [...state.packages, result.item] };
      }
      case "alert": {
        const result = setAlert(actor, state, input);
        if (!result.ok) { error = result.error; return state; }
        const others = state.alerts.filter((alert) => alert.id !== result.item.id);
        return { ...state, alerts: [...others, result.item] };
      }
      case "pins": {
        const result = setPins(actor, state, {
          destinations: input.destinations,
          packages: input.packages,
        });
        if (!result.ok) { error = result.error; return state; }
        return { ...state, pins: result.item };
      }
      case "delete": {
        const key = input.kind === "alert" ? "id" : "slug";
        const list = input.kind === "destination" ? "destinations" : input.kind === "package" ? "packages" : "alerts";
        const next = state[list].filter((item) => (item as Record<string, string>)[key] !== input.id);
        return { ...state, [list]: next } as typeof state;
      }
    }
  });

  if (error) return denied(error, 400);
  return NextResponse.json({ ok: true, state: readContent() });
}

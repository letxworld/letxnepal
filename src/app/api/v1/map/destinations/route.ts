import { NextResponse } from "next/server";
import { DESTINATIONS } from "@/data/destinations";
import { toGeoJson, type MapPoint } from "@/lib/map";
import { isHiddenGem } from "@/lib/nepal";

export const dynamic = "force-dynamic";

/**
 * GET /api/v1/map/destinations — lightweight GeoJSON for map clients.
 *
 * Public v1 is read-only by contract. The same toGeoJson builder powers the
 * server-rendered map, so the visual map and this API can never disagree about
 * a destination's coordinates or hidden status.
 */
export async function GET() {
  const points: MapPoint[] = DESTINATIONS.map((d) => ({
    slug: d.slug,
    name: d.name,
    latitude: d.latitude,
    longitude: d.longitude,
    province: d.province,
    district: d.district,
    hiddenGem: isHiddenGem(d.visitationLevel, d.hiddenGem),
    visitationLevel: d.visitationLevel,
    coordinatesVerified: d.coordinatesVerified,
  }));

  return NextResponse.json(toGeoJson(points), {
    headers: {
      "Cache-Control": "public, max-age=300, stale-while-revalidate=1800",
      "Content-Type": "application/geo+json; charset=utf-8",
    },
  });
}

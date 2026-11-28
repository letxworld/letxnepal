import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
import { readContent } from "@/lib/content/file-store.server";
import { districtById, provinceById, DISTRICTS, PROVINCES } from "@/lib/nepal";

export const metadata: Metadata = {
  title: "Destinations",
  description: "Find admin-authored destinations by province, district and place name.",
  alternates: { canonical: "/destinations" },
};

export const dynamic = "force-dynamic";

/**
 * The one destination search surface. A query for "Pokhara" must find places
 * whose name, Nepali name, district or province matches — and the result is
 * always the exact destination page, never a vague category.
 */
export default async function DestinationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const value = (key: string) => {
    const raw = params[key];
    return typeof raw === "string" ? raw : Array.isArray(raw) ? raw[0] ?? "" : "";
  };
  const province = value("province");
  const district = value("district");
  const q = value("q").trim().toLowerCase();

  const state = readContent();
  const results = state.destinations.filter((entry) => {
    if (province && entry.province !== province) return false;
    if (district && entry.district !== district) return false;
    if (!q) return true;
    const haystack = [
      entry.name,
      entry.nepaliName,
      entry.summary,
      districtById(entry.district)?.name ?? "",
      provinceById(entry.province)?.name ?? "",
    ].join(" ").toLowerCase();
    return haystack.includes(q);
  });

  const provinceName = provinceById(province)?.name;
  const districtName = districtById(district)?.name;

  return (
    <div className="space-y-lg">
      <header className="max-w-3xl">
        <p className="mb-xs text-sm font-medium uppercase tracking-wide text-foreground">
          Nepal {provinceName ? `→ ${provinceName}` : ""} {districtName ? `→ ${districtName}` : ""}
        </p>
        <h1 className="text-3xl font-semibold text-foreground">Destinations</h1>
        <p className="mt-md text-base text-muted-foreground">
          {results.length} {results.length === 1 ? "place" : "places"} found
          {q ? <> for “{q}”</> : null}. Every result links to the exact destination page.
        </p>
      </header>

      <form action="/destinations" method="get" role="search" className="card grid gap-sm sm:grid-cols-4">
        <div>
          <label htmlFor="province" className="label">Province</label>
          <select id="province" name="province" className="input" defaultValue={province}>
            <option value="">All of Nepal</option>
            {PROVINCES.map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="district" className="label">District</label>
          <select id="district" name="district" className="input" defaultValue={district}>
            <option value="">All districts</option>
            {DISTRICTS.map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="q" className="label">Destination</label>
          <input id="q" name="q" type="search" className="input" defaultValue={q} placeholder="e.g. Pokhara" />
        </div>
        <div className="flex items-end">
          <button type="submit" className="btn-accent w-full">Search</button>
        </div>
      </form>

      {results.length === 0 ? (
        <EmptyState
          title="No destinations match"
          description="No admin has added a place here yet. Try a wider search, or explore the map."
          action={<Link href="/map" className="btn-secondary">Open the map</Link>}
        />
      ) : (
        <ul className="grid gap-md sm:grid-cols-2 lg:grid-cols-3">
          {results.map((entry) => (
            <li key={entry.slug}>
              <Link href={`/destinations/${entry.slug}`} className="card block transition-colors hover:border-primary">
                <p className="text-lg font-semibold text-card-foreground">
                  {entry.name}{" "}
                  <span className="text-sm font-normal text-muted-foreground">{entry.nepaliName}</span>
                </p>
                <p className="mt-xs line-clamp-3 text-sm text-muted-foreground">{entry.summary}</p>
                <p className="mt-sm text-xs text-muted-foreground">
                  {districtById(entry.district)?.name ?? entry.district} ·{" "}
                  {provinceById(entry.province)?.name ?? entry.province}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

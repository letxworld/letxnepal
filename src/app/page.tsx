import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { DestinationRail } from "@/components/public/destination-rail";
import { getCoverage, getHomeSections, getHiddenGems, getPriorityProvinces } from "@/lib/destinations/repository";
import { HERO_IMAGE, IMAGE_ALT, INSPIRATION_IMAGES, PLACE_IMAGES } from "@/lib/photos";
import { PROVINCES } from "@/lib/nepal";

export const metadata: Metadata = {
  // Do not set a page title here: the root layout template appends "| letxNepal",
  // so the site name stays visible in the tab and in search results.
  description:
    "A national platform for Nepal tourism. Iconic destinations and hidden, remote places across all seven provinces, with access, permit and community information.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  const sections = getHomeSections();
  const coverage = getCoverage();
  const priority = getPriorityProvinces().filter((p) => p.destinations > 0).slice(0, 3);
  const hidden = getHiddenGems(3);

  return (
    <div className="space-y-2xl">
      <section
        aria-labelledby="hero-heading"
        className="relative isolate min-h-[560px] overflow-hidden rounded-lg border border-border bg-foreground sm:min-h-[640px]"
      >
        {/* Full-bleed licensed photograph. It is content, so it carries alt text;
            the decorative aurora layer is hidden from assistive technology. */}
        <Image
          src={HERO_IMAGE}
          alt={IMAGE_ALT[HERO_IMAGE.src] ?? "Himalayan sunrise over Nepal"}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="hero-scrim" aria-hidden="true" />
        <div className="aurora-backdrop pointer-events-none" aria-hidden="true" />

        <div className="relative flex min-h-[560px] flex-col justify-end px-md py-3xl sm:min-h-[640px] sm:px-xl">
          <p className="mb-xs text-sm font-medium uppercase tracking-wide text-card">
            Nepal · all seven provinces
          </p>
          <h1 id="hero-heading" className="max-w-3xl text-4xl font-semibold leading-tight text-card sm:text-5xl">
            Find the places Nepal has not yet put on the postcards.
          </h1>
          <p className="mt-md max-w-2xl text-base text-card">
            {coverage.totals.destinations} destinations across {coverage.totals.provincesCovered} of{" "}
            {coverage.totals.provincesTotal} provinces, including {coverage.totals.hiddenGems} hidden gems.
            Every listing carries access, permit and community information so you can go there responsibly.
          </p>

          {/* Search-first discovery: a plain GET form, linkable and no client JS. */}
          <form
            action="/destinations"
            method="get"
            role="search"
            className="mt-lg flex max-w-2xl flex-col gap-sm sm:flex-row"
          >
            <label htmlFor="hero-search" className="label text-card">
              Search destinations, districts or communities
            </label>
            <input
              id="hero-search"
              name="q"
              type="search"
              className="input"
              placeholder="Where do you want to go?"
            />
            <button type="submit" className="btn-accent shrink-0">
              Search
            </button>
          </form>

          {/* Real numbers from the repository — no invented social proof. */}
          <dl aria-label="Coverage across Nepal" className="mt-lg grid grid-cols-2 gap-xs text-sm text-card sm:grid-cols-4">
            <div>
              <dt className="text-xs text-card">Destinations</dt>
              <dd className="text-lg font-semibold text-card">{coverage.totals.destinations}</dd>
            </div>
            <div>
              <dt className="text-xs text-card">Hidden gems</dt>
              <dd className="text-lg font-semibold text-card">{coverage.totals.hiddenGems}</dd>
            </div>
            <div>
              <dt className="text-xs text-card">Provinces covered</dt>
              <dd className="text-lg font-semibold text-card">
                {coverage.totals.provincesCovered}/{coverage.totals.provincesTotal}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-card">Districts covered</dt>
              <dd className="text-lg font-semibold text-card">
                {coverage.totals.districtsCovered}/{coverage.totals.districtsTotal}
              </dd>
            </div>
          </dl>

          <div className="mt-lg flex flex-wrap gap-sm">
            <Link href="/destinations/hidden" className="btn-accent">
              Explore hidden gems
            </Link>
            <Link href="/destinations" className="btn-secondary">
              All destinations
            </Link>
          </div>
        </div>
      </section>

      {/* NTB-inspired editorial bands: places, seasons and festivals, using
          locally licensed photography and real destination links. */}
      <section aria-labelledby="places-heading">
        <div className="mb-md flex flex-wrap items-end justify-between gap-sm">
          <div>
            <h2 id="places-heading" className="text-xl font-semibold text-foreground">Places to go</h2>
            <p className="mt-xs text-sm text-muted-foreground">
              From the valley temples to the high Himalaya.
            </p>
          </div>
          <Link href="/destinations" className="min-h-[44px] text-sm font-medium text-foreground underline-offset-4 hover:underline">
            See all destinations
          </Link>
        </div>
        <ul className="grid gap-md sm:grid-cols-2 lg:grid-cols-4">
          {PLACE_IMAGES.map((photo, index) => {
            const link = ["/destinations/kathmandu-valley", "/destinations/pokhara", "/destinations", "/destinations/lumbini"][index]!;
            return (
              <li key={photo.src}>
                <Link href={link} className="group card block overflow-hidden p-0 transition-colors hover:border-primary">
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
                    <Image src={photo} alt={IMAGE_ALT[photo.src] ?? "Nepal"} fill sizes="(max-width: 640px) 100vw, 25vw" className="object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
                  </div>
                  <p className="p-md text-base font-medium text-card-foreground">
                    {["Kathmandu valley", "Pokhara & the lakes", "Wild Chitwan", "Lumbini"][index]}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="inspiration-heading">
        <h2 id="inspiration-heading" className="mb-md text-xl font-semibold text-foreground">Season highlights</h2>
        <ul className="grid gap-md sm:grid-cols-3">
          {INSPIRATION_IMAGES.map((photo, index) => (
            <li key={photo.src} className="relative isolate min-h-[280px] overflow-hidden rounded-lg bg-foreground">
              <Image src={photo} alt={IMAGE_ALT[photo.src] ?? "Nepal"} fill sizes="(max-width: 640px) 100vw, 33vw" className="object-cover" />
              <div className="hero-scrim" aria-hidden="true" />
              <div className="relative flex min-h-[280px] flex-col justify-end p-md">
                <p className="text-lg font-semibold text-card">
                  {["Karnali&apos;s quiet lakes", "Festival season", "Trails less walked"][index]}
                </p>
                <p className="mt-xs text-sm text-card">
                  {["Rara Lake and the far west", "Indra Jatra in Kathmandu", "Hidden valleys in the Himalaya"][index]}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="events-heading" className="card">
        <h2 id="events-heading" className="text-xl font-semibold text-foreground">Events &amp; festivals</h2>
        <p className="mt-md text-base text-muted-foreground">
          Nepal&apos;s calendar is full of living traditions. Follow the journal for the stories behind the
          places, and check a destination&apos;s best season before you go.
        </p>
        <ul className="mt-md flex flex-wrap gap-sm">
          {hidden.map((destination) => (
            <li key={destination.slug}>
              <Link href={`/destinations/${destination.slug}`} className="btn-secondary">
                {destination.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {sections.map((section) => (
        <DestinationRail
          key={section.key}
          title={section.title}
          description={section.description}
          destinations={section.destinations}
          href={section.key === "hidden" ? "/destinations/hidden" : "/destinations"}
        />
      ))}

      <section aria-labelledby="coverage-heading">
        <div className="mb-md flex flex-wrap items-end justify-between gap-sm">
          <div>
            <h2 id="coverage-heading" className="text-xl font-semibold text-foreground">
              Coverage across Nepal
            </h2>
            <p className="mt-xs text-sm text-muted-foreground">
              {coverage.totals.districtsCovered} of {coverage.totals.districtsTotal} districts have a
              listed destination. The rest are the opportunity.
            </p>
          </div>
          <Link
            href="/coverage"
            className="min-h-[44px] text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            See the full gap list
          </Link>
        </div>

        <ol className="grid gap-md sm:grid-cols-2 lg:grid-cols-3">
          {priority.map((province) => (
            <li key={province.id} className="card">
              <p className="text-sm text-muted-foreground">
                Province {province.number} · {province.region}
              </p>
              <p className="text-base font-semibold text-card-foreground">
                {province.name} <span className="ml-xs font-normal">{province.nepaliName}</span>
              </p>
              <p className="mt-xs text-sm text-muted-foreground">
                {province.destinations} destinations · {province.hiddenGems} hidden ·{" "}
                {province.districtsCovered}/{province.districtsTotal} districts
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="provinces-heading">
        <h2 id="provinces-heading" className="mb-md text-xl font-semibold text-foreground">
          Browse by province
        </h2>
        <ul className="grid gap-sm sm:grid-cols-2 lg:grid-cols-4">
          {PROVINCES.map((province) => (
            <li key={province.id}>
              <Link
                href={`/destinations?province=${province.id}`}
                className="card block transition-colors hover:border-primary"
              >
                <span className="text-base font-medium text-card-foreground">
                  {province.number}. {province.name}
                </span>
                <span className="ml-xs text-sm text-muted-foreground">{province.nepaliName}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

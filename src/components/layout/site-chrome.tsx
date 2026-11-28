import Link from "next/link";
import type { ReactNode } from "react";

const NAV = [
  { href: "/blogs", label: "Blogs" },
  { href: "/packages", label: "Packages" },
  { href: "/map", label: "Map" },
  { href: "/alert", label: "Alert" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur">
      <div className="container-page flex min-h-[64px] flex-wrap items-center justify-between gap-sm py-sm">
        <Link
          href="/"
          className="flex min-h-[44px] items-center gap-xs text-lg font-semibold text-foreground"
        >
          letx<span className="text-primary">Nepal</span>
        </Link>

        <nav aria-label="Primary">
          <ul className="flex flex-wrap items-center gap-xs">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="inline-flex min-h-[44px] items-center rounded-md px-sm text-sm font-medium text-card-foreground hover:bg-muted"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="container-page grid gap-lg py-lg sm:grid-cols-3">
        <div>
          <p className="text-base font-semibold text-foreground">letxNepal</p>
          <p className="mt-xs text-sm text-muted-foreground">
            A platform for discovering Nepal, built around the places our admins choose to share.
          </p>
        </div>
        <nav aria-label="Footer">
          <p className="mb-xs text-sm font-medium text-foreground">Explore</p>
          <ul className="space-y-xs text-sm text-muted-foreground">
            <li><Link href="/blogs">Blogs</Link></li>
            <li><Link href="/packages">Packages</Link></li>
            <li><Link href="/map">Map</Link></li>
            <li><Link href="/alert">Travel alerts</Link></li>
          </ul>
        </nav>
        <nav aria-label="Administration">
          <p className="mb-xs text-sm font-medium text-foreground">Manage</p>
          <ul className="space-y-xs text-sm text-muted-foreground">
            <li><Link href="/admin/blogs">Blog editor</Link></li>
            <li><Link href="/admin/content">Content editor</Link></li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-border py-sm">
        <p className="container-page text-xs text-muted-foreground">
          Coordinates are approximate and for trip planning only. Verify access and permits before travel.
        </p>
      </div>
    </footer>
  );
}

export function PageShell({
  children,
  wide = false,
}: {
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main" className={`flex-1 ${wide ? "" : "container-page"} py-lg`}>
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}

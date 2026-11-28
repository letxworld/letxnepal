import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
import { readContent } from "@/lib/content/file-store.server";
import { activeAlerts } from "@/lib/content/store";

export const metadata: Metadata = {
  title: "Alert",
  description: "Current travel alerts for Nepal, published by our admins.",
  alternates: { canonical: "/alert" },
};

export const dynamic = "force-dynamic";

export default function AlertPage() {
  const alerts = activeAlerts(readContent());

  return (
    <div className="space-y-lg">
      <header className="max-w-3xl">
        <p className="mb-xs text-sm font-medium uppercase tracking-wide text-foreground">Travel updates</p>
        <h1 className="text-3xl font-semibold text-foreground">Alert</h1>
        <p className="mt-md text-base text-muted-foreground">
          Time-sensitive notices from our admins. Expired alerts are hidden automatically.
        </p>
      </header>

      {alerts.length === 0 ? (
        <EmptyState
          title="No active alerts"
          description="There are no current travel alerts. Check conditions locally before you go."
          action={<Link href="/" className="btn-secondary">Back to the homepage</Link>}
        />
      ) : (
        <ul className="space-y-md">
          {alerts.map((alert) => (
            <li key={alert.id} className="card border-l-4 border-l-accent">
              <h2 className="text-lg font-semibold text-card-foreground">{alert.title}</h2>
              <p className="mt-xs text-sm text-muted-foreground">{alert.message}</p>
              <p className="mt-sm text-xs text-muted-foreground">
                Until {new Date(alert.expiresAt).toLocaleDateString("en-GB")}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

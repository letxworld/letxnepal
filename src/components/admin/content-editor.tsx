"use client";

import { useState } from "react";
import type { ContentState } from "@/lib/content/store";
import { DISTRICTS, PROVINCES } from "@/lib/nepal";

/**
 * Admin content editor. The token is a development stand-in for a real session,
 * held only in component state. All writes go through the fail-closed API.
 */
type Status = { kind: "idle" } | { kind: "ok"; message: string } | { kind: "error"; message: string };

export function ContentEditor({ initial }: { initial: ContentState }) {
  const [token, setToken] = useState("");
  const [state, setState] = useState(initial);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [busy, setBusy] = useState(false);

  // Destination form
  const [name, setName] = useState("");
  const [nepaliName, setNepaliName] = useState("");
  const [province, setProvince] = useState<string>(PROVINCES[0]?.id ?? "");
  const [district, setDistrict] = useState("");
  const [summary, setSummary] = useState("");
  const [latitude, setLatitude] = useState("28.2");
  const [longitude, setLongitude] = useState("83.9");

  // Package form
  const [packageTitle, setPackageTitle] = useState("");
  const [packageSummary, setPackageSummary] = useState("");
  const [price, setPrice] = useState("15000");
  const [days, setDays] = useState("3");

  // Alert form
  const [alertTitle, setAlertTitle] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  const [expires, setExpires] = useState("2027-12-31T23:59:59.000Z");

  const [pins, setPins] = useState(initial.pins);

  async function send(body: Record<string, unknown>) {
    setBusy(true);
    setStatus({ kind: "idle" });
    try {
      const response = await fetch("/api/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-token": token },
        body: JSON.stringify(body),
      });
      const data = (await response.json()) as { error?: string; state?: ContentState };
      if (!response.ok || !data.state) {
        setStatus({ kind: "error", message: data.error ?? `Save failed (${response.status}).` });
        return;
      }
      setState(data.state);
      setPins(data.state.pins);
      setStatus({ kind: "ok", message: "Saved. Public pages now reflect this change." });
      setName(""); setNepaliName(""); setSummary(""); setPackageTitle(""); setPackageSummary("");
      setAlertTitle(""); setAlertMessage("");
    } catch (error) {
      setStatus({
        kind: "error",
        message: `Save failed — ${error instanceof Error ? error.message : "network error"}.`,
      });
      console.error("Content save failed", error);
    } finally {
      setBusy(false);
    }
  }

  const availableDistricts = DISTRICTS.filter((entry) => entry.province === province);

  return (
    <div className="space-y-lg">
      <section className="card">
        <h2 className="text-lg font-semibold text-card-foreground">Admin token</h2>
        <label htmlFor="token" className="label mt-md">Development token</label>
        <input
          id="token"
          type="password"
          value={token}
          onChange={(event) => setToken(event.target.value)}
          className="input"
          autoComplete="off"
        />
        <p className="mt-xs text-xs text-muted-foreground">
          Stands in for a session. Never saved in the browser. Set BLOG_ADMIN_TOKEN on the server.
        </p>
      </section>

      {status.kind !== "idle" ? (
        <div role="status" className={`card border-2 ${status.kind === "error" ? "border-destructive" : "border-primary"}`}>
          <p className="font-medium">{status.message}</p>
        </div>
      ) : null}

      <section className="card" aria-labelledby="destinations-heading">
        <h2 id="destinations-heading" className="text-lg font-semibold text-card-foreground">
          Add a destination
        </h2>
        <div className="mt-md grid gap-md sm:grid-cols-2">
          <div>
            <label htmlFor="name" className="label">Name</label>
            <input id="name" value={name} onChange={(e) => setName(e.target.value)} className="input" placeholder="Pokhara" />
          </div>
          <div>
            <label htmlFor="nepaliName" className="label">Nepali name</label>
            <input id="nepaliName" value={nepaliName} onChange={(e) => setNepaliName(e.target.value)} className="input" placeholder="पोखरा" />
          </div>
          <div>
            <label htmlFor="province" className="label">Province</label>
            <select id="province" value={province} onChange={(e) => { setProvince(e.target.value); setDistrict(""); }} className="input">
              {PROVINCES.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="district" className="label">District</label>
            <select id="district" value={district} onChange={(e) => setDistrict(e.target.value)} className="input">
              <option value="">Choose a district</option>
              {availableDistricts.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="summary" className="label">Summary</label>
            <textarea id="summary" value={summary} onChange={(e) => setSummary(e.target.value)} className="input" rows={2} />
          </div>
          <div>
            <label htmlFor="latitude" className="label">Latitude</label>
            <input id="latitude" type="number" step="any" value={latitude} onChange={(e) => setLatitude(e.target.value)} className="input" />
          </div>
          <div>
            <label htmlFor="longitude" className="label">Longitude</label>
            <input id="longitude" type="number" step="any" value={longitude} onChange={(e) => setLongitude(e.target.value)} className="input" />
          </div>
        </div>
        <button
          type="button"
          className="btn-primary mt-md"
          disabled={busy || !token || !name || !district}
          onClick={() => send({
            action: "destination", name, nepaliName, province, district, summary,
            latitude: Number(latitude), longitude: Number(longitude),
          })}
        >
          Add destination
        </button>
        <p className="mt-sm text-xs text-muted-foreground">{state.destinations.length} destinations added.</p>
      </section>

      <section className="card" aria-labelledby="packages-heading">
        <h2 id="packages-heading" className="text-lg font-semibold text-card-foreground">Add a package</h2>
        <div className="mt-md grid gap-md sm:grid-cols-2">
          <div>
            <label htmlFor="packageTitle" className="label">Title</label>
            <input id="packageTitle" value={packageTitle} onChange={(e) => setPackageTitle(e.target.value)} className="input" />
          </div>
          <div>
            <label htmlFor="packageSummary" className="label">Summary</label>
            <input id="packageSummary" value={packageSummary} onChange={(e) => setPackageSummary(e.target.value)} className="input" />
          </div>
          <div>
            <label htmlFor="price" className="label">Price (NPR)</label>
            <input id="price" type="number" value={price} onChange={(e) => setPrice(e.target.value)} className="input" />
          </div>
          <div>
            <label htmlFor="days" className="label">Duration (days)</label>
            <input id="days" type="number" value={days} onChange={(e) => setDays(e.target.value)} className="input" />
          </div>
        </div>
        <button
          type="button"
          className="btn-primary mt-md"
          disabled={busy || !token || !packageTitle}
          onClick={() => send({
            action: "package", title: packageTitle, summary: packageSummary,
            priceNpr: Number(price), durationDays: Number(days),
          })}
        >
          Add package
        </button>
      </section>

      <section className="card" aria-labelledby="alerts-heading">
        <h2 id="alerts-heading" className="text-lg font-semibold text-card-foreground">Set an alert</h2>
        <div className="mt-md grid gap-md sm:grid-cols-2">
          <div>
            <label htmlFor="alertTitle" className="label">Title</label>
            <input id="alertTitle" value={alertTitle} onChange={(e) => setAlertTitle(e.target.value)} className="input" />
          </div>
          <div>
            <label htmlFor="expires" className="label">Expires at (ISO)</label>
            <input id="expires" value={expires} onChange={(e) => setExpires(e.target.value)} className="input" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="alertMessage" className="label">Message</label>
            <textarea id="alertMessage" value={alertMessage} onChange={(e) => setAlertMessage(e.target.value)} className="input" rows={2} />
          </div>
        </div>
        <button
          type="button"
          className="btn-primary mt-md"
          disabled={busy || !token || !alertTitle}
          onClick={() => send({ action: "alert", title: alertTitle, message: alertMessage, expiresAt: expires })}
        >
          Set alert
        </button>
      </section>

      <section className="card" aria-labelledby="pins-heading">
        <h2 id="pins-heading" className="text-lg font-semibold text-card-foreground">Pin to the landing page</h2>
        <p className="mt-xs text-sm text-muted-foreground">
          Choose which destinations and packages appear on the homepage.
        </p>
        <div className="mt-md grid gap-md sm:grid-cols-2">
          <div>
            <label htmlFor="pin-destinations" className="label">Pinned destinations</label>
            <select
              id="pin-destinations"
              multiple
              value={pins.destinations}
              onChange={(e) => setPins({
                ...pins,
                destinations: Array.from(e.target.selectedOptions, (option) => option.value),
              })}
              className="input h-40"
            >
              {state.destinations.map((item) => (
                <option key={item.slug} value={item.slug}>{item.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="pin-packages" className="label">Pinned packages</label>
            <select
              id="pin-packages"
              multiple
              value={pins.packages}
              onChange={(e) => setPins({
                ...pins,
                packages: Array.from(e.target.selectedOptions, (option) => option.value),
              })}
              className="input h-40"
            >
              {state.packages.map((item) => (
                <option key={item.slug} value={item.slug}>{item.title}</option>
              ))}
            </select>
          </div>
        </div>
        <button
          type="button"
          className="btn-primary mt-md"
          disabled={busy || !token}
          onClick={() => send({ action: "pins", destinations: pins.destinations, packages: pins.packages })}
        >
          Save pins
        </button>
      </section>
    </div>
  );
}

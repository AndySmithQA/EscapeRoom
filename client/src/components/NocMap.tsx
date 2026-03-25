import { useState } from "react";
import type { RegionHealth } from "../types";

function RegionPath({
  id,
  d,
  health,
}: {
  id: string;
  d: string;
  health: number;
}) {
  const bad = health < 0.45;
  const mid = health < 0.75 && !bad;
  const fill = bad
    ? "rgba(240,93,94,0.55)"
    : mid
      ? "rgba(240,180,41,0.4)"
      : "rgba(62,203,157,0.35)";
  const stroke = bad
    ? "var(--bad)"
    : mid
      ? "var(--warn)"
      : "var(--accent)";
  return (
    <path
      id={`region-${id}`}
      d={d}
      fill={fill}
      stroke={stroke}
      strokeWidth={bad ? 2 : 1}
      style={{
        transition: "fill 0.4s ease, stroke 0.4s ease",
        animation: bad ? "pulse 2s ease infinite" : undefined,
      }}
    />
  );
}

export function NocMap({
  regions,
  variant = "default",
}: {
  regions: RegionHealth[];
  variant?: "default" | "embedded";
}) {
  const [tip, setTip] = useState<string | null>(null);
  const embedded = variant === "embedded";

  const byId = Object.fromEntries(regions.map((r) => [r.id, r])) as Record<
    string,
    RegionHealth | undefined
  >;

  const meanSat =
    (regions.reduce((s, r) => s + r.satisfaction01, 0) / regions.length) *
    100;

  const mapSvg = (
    <svg
      viewBox="0 0 360 220"
      role="img"
      aria-label="Logical regions map"
      style={{
        width: "100%",
        maxHeight: embedded ? 160 : undefined,
        background: "#0a0e14",
        borderRadius: embedded ? 4 : 8,
        border: embedded ? "1px solid #1a2838" : "1px solid var(--border)",
        display: "block",
      }}
    >
      <title>NOC map</title>
      <RegionPath
        id="search"
        d="M 20 40 L 120 20 L 150 90 L 40 110 Z"
        health={byId.search?.health01 ?? 0.8}
      />
      <RegionPath
        id="auth"
        d="M 130 25 L 210 10 L 230 85 L 155 95 Z"
        health={byId.auth?.health01 ?? 0.8}
      />
      <RegionPath
        id="checkout"
        d="M 50 120 L 160 100 L 200 180 L 70 200 Z"
        health={byId.checkout?.health01 ?? 0.8}
      />
      <RegionPath
        id="payments"
        d="M 170 105 L 300 95 L 330 190 L 190 195 Z"
        health={byId.payments?.health01 ?? 0.8}
      />
      <text x="55" y="70" fill="#8b9cb3" fontSize="11" fontFamily="IBM Plex Sans">
        Search
      </text>
      <text x="155" y="58" fill="#8b9cb3" fontSize="11" fontFamily="IBM Plex Sans">
        Auth
      </text>
      <text x="105" y="165" fill="#8b9cb3" fontSize="11" fontFamily="IBM Plex Sans">
        Checkout
      </text>
      <text x="235" y="155" fill="#8b9cb3" fontSize="11" fontFamily="IBM Plex Sans">
        Payments
      </text>
      <rect x="10" y="205" width="340" height="8" rx="2" fill="#1f2a38" />
      <rect
        x="10"
        y="205"
        width={
          340 *
          (regions.reduce((s, r) => s + r.satisfaction01, 0) / regions.length)
        }
        height="8"
        rx="2"
        fill="var(--accent)"
        style={{ transition: "width 0.5s ease" }}
      />
    </svg>
  );

  if (embedded) {
    return (
      <div className="noc-map noc-map--embedded">
        {mapSvg}
        <div className="noc-map__embedded-bar">
          <span className="mono">CSAT ≈ {meanSat.toFixed(0)}%</span>
          <span className="noc-map__chips">
            {regions.map((r) => (
              <button
                key={r.id}
                type="button"
                className="noc-map__chip"
                onClick={() => setTip(r.customerBlurb)}
              >
                {r.label}
              </button>
            ))}
          </span>
        </div>
        {tip ? <p className="noc-map__tip">{tip}</p> : null}
      </div>
    );
  }

  return (
    <div className="card">
      <h3>Service topology — customer impact</h3>
      <p style={{ color: "var(--muted)", fontSize: "0.88rem", marginTop: 0 }}>
        Click a domain to read support snippets. Darker red means more pain for
        users — the goal is to restore satisfaction, not just silence alerts.
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
        {mapSvg}
        <div style={{ flex: "1 1 220px", fontSize: "0.88rem" }}>
          <p className="mono" style={{ marginTop: 0 }}>
            Mean CSAT (synthetic)
          </p>
          <p style={{ fontSize: "1.6rem", margin: "0.25rem 0" }}>
            {meanSat.toFixed(0)}
            <small style={{ fontSize: "0.9rem", color: "var(--muted)" }}>%</small>
          </p>
          <div style={{ display: "grid", gap: "0.35rem", marginTop: "0.75rem" }}>
            {regions.map((r) => (
              <button
                key={r.id}
                type="button"
                className="btn-ghost"
                style={{
                  textAlign: "left",
                  fontSize: "0.8rem",
                  padding: "0.35rem 0.5rem",
                  borderStyle: "dashed",
                }}
                onClick={() => setTip(r.customerBlurb)}
              >
                {r.label}: sat {(r.satisfaction01 * 100).toFixed(0)}% — inspect
              </button>
            ))}
          </div>
          {tip ? (
            <p
              style={{
                marginTop: "0.75rem",
                padding: "0.6rem",
                background: "var(--bg2)",
                borderRadius: 6,
                border: "1px solid var(--border)",
              }}
            >
              {tip}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

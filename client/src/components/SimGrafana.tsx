import type { ReactNode } from "react";
import type { AlertRow, DerivedMetrics } from "../types";

function Panel({
  title,
  value,
  unit,
  subplot,
}: {
  title: string;
  value: string;
  unit?: string;
  subplot?: ReactNode;
}) {
  return (
    <div
      className="card"
      style={{
        background: "#111821",
        marginBottom: "0.65rem",
      }}
    >
      <div
        style={{
          fontSize: "0.72rem",
          color: "#8b9cb3",
          textTransform: "uppercase",
          letterSpacing: "0.06em",
        }}
      >
        {title}
      </div>
      <div style={{ fontSize: "1.35rem", marginTop: 4 }}>
        {value}
        {unit ? (
          <span style={{ fontSize: "0.85rem", color: "#8b9cb3" }}> {unit}</span>
        ) : null}
      </div>
      {subplot}
    </div>
  );
}

function SparkFromVals({ vals }: { vals: number[] }) {
  const max = Math.max(...vals, 1e-6);
  return (
    <div className="spark" aria-hidden>
      {vals.map((v, i) => (
        <span
          key={i}
          style={{ height: `${Math.max(8, (v / max) * 100)}%` }}
        />
      ))}
    </div>
  );
}

export function SimGrafana({
  metrics,
  alerts,
}: {
  metrics: DerivedMetrics;
  alerts: AlertRow[];
}) {
  const p99 = metrics.checkoutP99LatencyMs;
  const err = metrics.http5xxRate * 100;
  const cpu = metrics.cpuSaturationCheckout * 100;
  const pay = metrics.paymentsErrorRate * 100;

  const mk = (base: number) =>
    Array.from({ length: 12 }, (_, i) =>
      Math.max(0, base * (1 + Math.sin(i / 2) * 0.08)),
    );

  const firing = alerts.filter((a) => a.state === "firing");

  return (
    <div className="mono" style={{ fontSize: "0.82rem" }}>
      <div
        style={{
          padding: "0.35rem 0",
          borderBottom: "1px solid var(--border)",
          marginBottom: "0.5rem",
          color: "#8b9cb3",
        }}
      >
        Incident / Golden signals (simulated Grafana)
      </div>
      <Panel
        title="Checkout p99 latency"
        value={p99.toFixed(0)}
        unit="ms"
        subplot={<SparkFromVals vals={mk(p99)} />}
      />
      <Panel
        title="HTTP 5xx ratio (edge)"
        value={err.toFixed(2)}
        unit="%"
        subplot={<SparkFromVals vals={mk(err)} />}
      />
      <Panel
        title="CPU saturation — checkout fleet"
        value={cpu.toFixed(1)}
        unit="%"
        subplot={<SparkFromVals vals={mk(cpu)} />}
      />
      <Panel
        title="Payments error ratio"
        value={pay.toFixed(2)}
        unit="%"
        subplot={<SparkFromVals vals={mk(pay)} />}
      />
      <div
        className="card"
        style={{ background: "#111821", marginTop: "0.65rem" }}
      >
        <div
          style={{
            fontSize: "0.72rem",
            color: "#8b9cb3",
            marginBottom: 6,
            textTransform: "uppercase",
          }}
        >
          Active alerts
        </div>
        {firing.length === 0 ? (
          <div style={{ color: "var(--accent)" }}>No firing alerts 🎉</div>
        ) : (
          <ul style={{ margin: 0, paddingLeft: "1.1rem" }}>
            {firing.map((a) => (
              <li key={a.name} style={{ marginBottom: "0.35rem" }}>
                <strong style={{ color: "var(--bad)" }}>{a.name}</strong>
                <div style={{ color: "#8b9cb3" }}>{a.summary}</div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

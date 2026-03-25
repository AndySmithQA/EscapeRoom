import { useState } from "react";
import { useGame } from "../game/GameContext";

function Spark({ points }: { points: [number, number][] }) {
  const ys = points.map((p) => p[1]);
  const max = Math.max(...ys, 1e-9);
  const min = Math.min(...ys);
  const range = max - min || 1;
  return (
    <svg
      viewBox="0 0 120 40"
      style={{ width: "100%", maxWidth: 280, marginTop: 6 }}
      preserveAspectRatio="none"
    >
      <polyline
        fill="none"
        stroke="var(--cyan)"
        strokeWidth="1.5"
        points={points
          .map((p, i) => {
            const x = (i / Math.max(points.length - 1, 1)) * 120;
            const y = 38 - ((p[1] - min) / range) * 34;
            return `${x},${y}`;
          })
          .join(" ")}
      />
    </svg>
  );
}

export function SimPrometheus({ help }: { help: string[] }) {
  const { requestPromQuery } = useGame();
  const [query, setQuery] = useState("http_5xx_ratio");
  const [result, setResult] = useState<string | null>(null);
  const [series, setSeries] = useState<
    { labels: Record<string, string>; points: [number, number][] }[] | null
  >(null);
  const [running, setRunning] = useState(false);

  const run = async () => {
    setRunning(true);
    setResult(null);
    setSeries(null);
    const res = await requestPromQuery(query.trim());
    setRunning(false);
    if (res) {
      setResult(res.result);
      setSeries(res.series ?? null);
    } else {
      setResult("No response — check connection.");
    }
  };

  return (
    <div className="mono" style={{ fontSize: "0.82rem" }}>
      <div style={{ color: "#8b9cb3", marginBottom: "0.5rem" }}>
        Prometheus console (whitelisted queries only)
      </div>
      <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap" }}>
        <input
          className="field"
          style={{
            flex: "1 1 200px",
            padding: "0.45rem 0.5rem",
            borderRadius: 6,
            border: "1px solid var(--border)",
            background: "var(--bg2)",
            color: "var(--text)",
            fontFamily: "inherit",
          }}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && run()}
        />
        <button type="button" className="btn-primary" onClick={run} disabled={running}>
          {running ? "…" : "Execute"}
        </button>
      </div>
      <div style={{ marginTop: "0.5rem", color: "#8b9cb3", fontSize: "0.75rem" }}>
        Try: {help.join(", ")}
      </div>
      {result ? (
        <div
          style={{
            marginTop: "0.75rem",
            padding: "0.6rem",
            background: "#111821",
            borderRadius: 6,
            border: "1px solid var(--border)",
            whiteSpace: "pre-wrap",
          }}
        >
          {result}
        </div>
      ) : null}
      {series?.map((s, i) => (
        <div key={i} style={{ marginTop: "0.65rem" }}>
          <div style={{ color: "#8b9cb3" }}>
            {Object.entries(s.labels)
              .map(([k, v]) => `${k}="${v}"`)
              .join(", ")}
          </div>
          <Spark points={s.points} />
        </div>
      ))}
    </div>
  );
}

import type { DerivedMetrics } from "./types.js";

export interface PromSeriesPoint {
  labels: Record<string, string>;
  points: [number, number][];
}

/** Generate ~12 points ending at endTs for sparkline display. */
function wavePoints(
  endTs: number,
  base: number,
  amplitude: number,
  seed: number,
): [number, number][] {
  const out: [number, number][] = [];
  const step = 30_000;
  for (let i = 11; i >= 0; i--) {
    const ts = endTs - i * step;
    const jitter = Math.sin(seed + i * 0.7) * amplitude;
    out.push([ts, Math.max(0, base + jitter)]);
  }
  return out;
}

export function evaluatePromQuery(
  query: string,
  metrics: DerivedMetrics,
  now: number,
): { text: string; series: PromSeriesPoint[] } {
  const q = query.trim();
  const series: PromSeriesPoint[] = [];

  if (q === "http_requests_total") {
    const v = metrics.httpRequestsTotal;
    series.push({
      labels: { job: "edge", handler: "/api/checkout" },
      points: wavePoints(now, v / 12, 40, 1),
    });
    return {
      text: `http_requests_total{handler="/api/checkout"} = ${v}`,
      series,
    };
  }

  if (q === "http_request_duration_seconds") {
    const sec = metrics.checkoutP99LatencyMs / 1000;
    series.push({
      labels: { quantile: "0.99", service: "checkout" },
      points: wavePoints(now, sec, 0.12, 2),
    });
    return {
      text: `http_request_duration_seconds{quantile="0.99",service="checkout"} ≈ ${sec.toFixed(3)}s`,
      series,
    };
  }

  if (q === "http_5xx_ratio") {
    series.push({
      labels: { service: "checkout" },
      points: wavePoints(now, metrics.http5xxRate, 0.003, 3),
    });
    return {
      text: `http_5xx_ratio{service="checkout"} ≈ ${(metrics.http5xxRate * 100).toFixed(2)}%`,
      series,
    };
  }

  if (
    q === 'service:error_rate{service="payments"}' ||
    q === "service:error_rate{service=\"payments\"}"
  ) {
    series.push({
      labels: { service: "payments" },
      points: wavePoints(now, metrics.paymentsErrorRate, 0.002, 4),
    });
    return {
      text: `service:error_rate{service="payments"} ≈ ${(metrics.paymentsErrorRate * 100).toFixed(2)}%`,
      series,
    };
  }

  if (
    q === 'process_cpu_saturation{service="checkout"}' ||
    q === "process_cpu_saturation{service=\"checkout\"}"
  ) {
    series.push({
      labels: { service: "checkout" },
      points: wavePoints(now, metrics.cpuSaturationCheckout, 0.02, 5),
    });
    return {
      text: `process_cpu_saturation{service="checkout"} ≈ ${(metrics.cpuSaturationCheckout * 100).toFixed(1)}%`,
      series,
    };
  }

  return {
    text: `Unknown or unsupported query. Try one of the documented metrics (see prom.help on snapshot).`,
    series: [],
  };
}

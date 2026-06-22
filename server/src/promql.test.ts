import { describe, expect, it } from "vitest";
import { evaluatePromQuery } from "./promql.js";
import type { DerivedMetrics } from "./types.js";

const metrics: DerivedMetrics = {
  httpRequestsTotal: 12_400,
  http5xxRate: 0.042,
  checkoutP99LatencyMs: 1120,
  cpuSaturationCheckout: 0.88,
  paymentsErrorRate: 0.031,
  errorBudgetRemaining01: 0.18,
  sloBurnRatePerHour: 4.8,
};

describe("evaluatePromQuery", () => {
  const now = 1_700_000_000_000;

  it("returns checkout request totals", () => {
    const { text, series } = evaluatePromQuery("http_requests_total", metrics, now);
    expect(text).toContain("http_requests_total");
    expect(text).toContain("12400");
    expect(series).toHaveLength(1);
    expect(series[0].points).toHaveLength(12);
  });

  it("returns p99 latency in seconds", () => {
    const { text } = evaluatePromQuery(
      "http_request_duration_seconds",
      metrics,
      now,
    );
    expect(text).toContain("1.120");
  });

  it("handles labeled payments error rate queries", () => {
    const { text } = evaluatePromQuery(
      'service:error_rate{service="payments"}',
      metrics,
      now,
    );
    expect(text).toContain("payments");
    expect(text).toContain("3.10%");
  });

  it("returns guidance for unknown metrics", () => {
    const { text, series } = evaluatePromQuery("up", metrics, now);
    expect(text).toContain("Unknown or unsupported");
    expect(series).toHaveLength(0);
  });
});

import type { RoomSlug } from "../rooms";

export type FactId =
  | "impact_path"
  | "use_dependency"
  | "culprit_release"
  | "alert_discipline"
  | "customer_north_star"
  | "automation_poster";

export const FACT_CATALOG: Record<
  FactId,
  {
    roomSlug: RoomSlug;
    boardTitle: string;
    whiteboardLines: string[];
  }
> = {
  impact_path: {
    roomSlug: "noc",
    boardTitle: "Shift handoff — 09:00",
    whiteboardLines: [
      "BLAST RADIUS: Checkout → Payments (not search/auth)",
      "Symptom: p99 checkout latency · payments errors climbing",
      "Error budget: burning fast on checkout-availability SLO",
      "Action: correlate traces + deploy train before paging more",
    ],
  },
  use_dependency: {
    roomSlug: "server-room",
    boardTitle: "DC floor · runbook excerpt",
    whiteboardLines: [
      "USE recap: Utilization · Saturation · Errors",
      "If CPU hot BUT latency still bad → look OUTSIDE the rack",
      "Check dependency timeouts before ordering new metal",
      "Saturation without healthy queue drain = suspect upstream",
    ],
  },
  culprit_release: {
    roomSlug: "dev-office",
    boardTitle: "Release train whiteboard",
    whiteboardLines: [
      "09:14Z — promoted v2.4.1 (checkout bundle)",
      "Includes: payments risk-scorer · feature.risk_strict_mode",
      "SLO review: ⚠ sign-off rushed — prod only",
      "Rollback buddy: v2.4.0 last fully green on golden signals",
    ],
  },
  alert_discipline: {
    roomSlug: "oncall",
    boardTitle: "Binder · Alert philosophy",
    whiteboardLines: [
      "Page on customer-visible pain + correlated signals",
      "Retries alone ≠ new incident — graph first, pager second",
      "Tune noisy checks after firefight — debt becomes outages",
    ],
  },
  customer_north_star: {
    roomSlug: "bridge",
    boardTitle: "War-room · leadership notes",
    whiteboardLines: [
      "North star: CSAT + honest ETAs (not internal green dashboards)",
      "Comms: what broke, who is affected, when it is safe again",
      "Do not promise green until SLO graph agrees",
    ],
  },
  automation_poster: {
    roomSlug: "reliability-lab",
    boardTitle: "Posters on the wall",
    whiteboardLines: [
      "Error budgets connect velocity to safety",
      "Automate boring rollback — toil kills reliability",
      "Post-incident: codify what worked, delete what failed",
    ],
  },
};

export const FACT_ORDER: FactId[] = [
  "impact_path",
  "use_dependency",
  "culprit_release",
  "alert_discipline",
  "customer_north_star",
  "automation_poster",
];

import type {
  AlertRow,
  DerivedMetrics,
  GamePhase,
  GameState,
  PipelineStage,
  PlayerInfo,
  PublicSnapshot,
  Puzzles,
  RegionHealth,
} from "./types.js";


const ROOM_TTL_MS = 3 * 60 * 60 * 1000;

export const BAD_VERSION = "v2.4.1";
export const GOOD_VERSION = "v2.4.0";

const initialPuzzles = (): Puzzles => ({
  nocBriefingViewed: false,
  serverRunbookRead: false,
  devWhiteboardRead: false,
  oncallBinderRead: false,
  bridgeScreenRead: false,
  labPosterRead: false,
});

export function createInitialGameState(now: number): GameState {
  return {
    phase: "investigating",
    puzzles: initialPuzzles(),
    knobs: {
      badDeployActive: true,
      roomCreatedAt: now,
      timeScale: 12,
    },
    sloBreachAt: now + 15 * 60 * 1000,
    terminalLines: [
      "[incident-bot] Welcome. Type `help` for supported commands.",
      "[hint] Correlation beats guessing — use metrics, logs, and change data together.",
    ],
    rollbackAttempts: 0,
    openUiHint: "none",
    knownFacts: [],
    factGatesSolved: [],
  };
}

export function derivePipeline(state: GameState): PipelineStage[] {
  const bad = state.knobs.badDeployActive;
  return [
    {
      id: "vcs",
      name: "Git · main",
      status: "success",
      detail: `Merge train promoted bundle containing payments risk-scorer (${BAD_VERSION} marker).`,
    },
    {
      id: "ci",
      name: "CI — build / tests",
      status: "success",
      detail: "GitHub Actions · unit + integration green · artifact northwind-checkout@sha-a3f9",
    },
    {
      id: "canary",
      name: "Deploy — canary",
      status: bad ? "failed" : "success",
      detail: bad
        ? "Canary halted: payments p99 + error budget burn — auto-stop triggered"
        : "Canary absorbed traffic; SLOs flat",
    },
    {
      id: "prod",
      name: "Deploy — production",
      status: bad ? "failed" : "success",
      detail: bad
        ? `Prod received ${BAD_VERSION} config · checkout + payments correlated red metrics`
        : `Stable on ${GOOD_VERSION}`,
    },
    {
      id: "observe",
      name: "Observe — SLO gates",
      status: bad ? "failed" : "success",
      detail: bad
        ? "Error budget consumption > policy · paging incident-4412"
        : "Golden signals within SLO",
    },
  ];
}

export function resolutionBriefFromState(state: GameState): string | null {
  if (state.phase !== "investigating") return null;
  const hasCulprit = state.knownFacts.includes("culprit_release");
  const hasImpact = state.knownFacts.includes("impact_path");
  if (!hasCulprit) return null;
  const parts = [
    "Playbook: (1) Confirm golden signals in Mission Console — payments errors & checkout latency.",
    `(2) \`deploy list\` → safe baseline is ${GOOD_VERSION}.`,
    "(3) `logs --service payments` → ties strict-mode config to the bad release.",
  ];
  if (hasImpact) {
    parts.push(
      `(4) Execute \`rollback ${GOOD_VERSION}\` with consensus — change record cites culprit on the team board.`,
    );
  } else {
    parts.push("(4) Log the NOC impact fact, then run rollback when ready.");
  }
  return parts.join(" ");
}

function gameNowMs(state: GameState, realNow: number): number {
  const elapsed = realNow - state.knobs.roomCreatedAt;
  return state.knobs.roomCreatedAt + elapsed * state.knobs.timeScale;
}

export function deriveMetrics(state: GameState, realNow: number): DerivedMetrics {
  const t = gameNowMs(state, realNow);
  const wave = (freq: number, amp: number) =>
    amp * Math.sin(t / (60_000 / freq) / 1000);
  const bad = state.knobs.badDeployActive;

  const base5xx = bad ? 0.042 + wave(1, 0.008) : 0.0012 + wave(1, 0.0002);
  const checkoutP99 = bad ? 1120 + wave(0.7, 80) : 180 + wave(0.7, 25);
  const cpuSat = bad ? 0.88 + wave(1.2, 0.05) : 0.34 + wave(1.2, 0.06);
  const payErr = bad ? 0.031 + wave(0.9, 0.004) : 0.001 + wave(0.9, 0.0003);
  const budget = bad
    ? Math.max(0, 0.18 - (realNow - state.knobs.roomCreatedAt) / (15 * 60_000) * 0.2)
    : Math.min(1, 0.55 + (realNow % 30_000) / 60_000);

  return {
    httpRequestsTotal: Math.floor(12_400 + (t / 1000) * 64),
    http5xxRate: Math.min(0.15, Math.max(0, base5xx)),
    checkoutP99LatencyMs: Math.max(40, checkoutP99),
    cpuSaturationCheckout: Math.min(0.995, Math.max(0.05, cpuSat)),
    paymentsErrorRate: Math.min(0.12, Math.max(0, payErr)),
    errorBudgetRemaining01: budget,
    sloBurnRatePerHour: bad ? 4.8 + wave(0.5, 0.4) : 0.35 + wave(0.5, 0.05),
  };
}

function deriveAlerts(metrics: DerivedMetrics): AlertRow[] {
  const rows: AlertRow[] = [];
  if (metrics.checkoutP99LatencyMs > 850) {
    rows.push({
      name: "HighLatencyCheckout",
      state: "firing",
      summary: "Checkout p99 latency above SLO (850ms) for 5m",
      labels: { service: "checkout", severity: "page" },
    });
  } else {
    rows.push({
      name: "HighLatencyCheckout",
      state: "resolved",
      summary: "Checkout latency within SLO",
      labels: { service: "checkout", severity: "page" },
    });
  }
  if (metrics.paymentsErrorRate > 0.02) {
    rows.push({
      name: "ElevatedErrorRatePayments",
      state: "firing",
      summary: "Payments error ratio above 2% budgeted threshold",
      labels: { service: "payments", severity: "ticket" },
    });
  } else {
    rows.push({
      name: "ElevatedErrorRatePayments",
      state: "resolved",
      summary: "Payments errors normalized",
      labels: { service: "payments", severity: "ticket" },
    });
  }
  if (metrics.errorBudgetRemaining01 < 0.08) {
    rows.push({
      name: "ErrorBudgetBurnHigh",
      state: "firing",
      summary: "Error budget consumption accelerating — freeze risky changes",
      labels: { slo: "checkout-availability", severity: "warn" },
    });
  } else {
    rows.push({
      name: "ErrorBudgetBurnHigh",
      state: "resolved",
      summary: "Error budget healthy",
      labels: { slo: "checkout-availability", severity: "warn" },
    });
  }
  return rows;
}

function deriveRegions(
  state: GameState,
  metrics: DerivedMetrics,
): RegionHealth[] {
  const bad = state.knobs.badDeployActive;
  const base = (health: number, sat: number, blurb: string) => ({
    health01: health,
    satisfaction01: sat,
    customerBlurb: blurb,
  });
  return [
    {
      id: "checkout",
      label: "Checkout",
      ...base(
        bad ? 0.28 + metrics.errorBudgetRemaining01 * 0.2 : 0.92,
        bad ? 0.35 : 0.88,
        "“Payment spinner won’t finish.” — Enterprise buyer on chat",
      ),
    },
    {
      id: "payments",
      label: "Payments",
      ...base(
        bad ? 0.22 : 0.9,
        bad ? 0.3 : 0.86,
        "“Cards decline randomly — finance is furious.” — Support wrap-up",
      ),
    },
    {
      id: "search",
      label: "Search",
      ...base(0.88, 0.82, "“Search is fine; stop blaming the catalog.” — Eng thread"),
    },
    {
      id: "auth",
      label: "Auth",
      ...base(0.91, 0.84, "“Login works; issue is downstream.” — IdP dashboard note"),
    },
  ];
}

export function appendTerminal(state: GameState, line: string): void {
  state.terminalLines.push(line);
  if (state.terminalLines.length > 200) {
    state.terminalLines.splice(0, state.terminalLines.length - 200);
  }
}

export function setPhase(state: GameState, phase: GamePhase): void {
  state.phase = phase;
  if (phase === "won") {
    state.knobs.badDeployActive = false;
  }
}

export function buildSnapshot(
  state: GameState,
  players: PlayerInfo[],
  realNow: number,
): PublicSnapshot {
  const metrics = deriveMetrics(state, realNow);
  const alerts = deriveAlerts(metrics);
  const regions = deriveRegions(state, metrics);
  const secondsToBreach = Math.floor((state.sloBreachAt - realNow) / 1000);
  return {
    state,
    metrics,
    alerts,
    regions,
    players,
    secondsToBreach,
    promHelp: [
      "http_requests_total",
      "http_request_duration_seconds",
      "http_5xx_ratio",
      "service:error_rate{service=\"payments\"}",
      "process_cpu_saturation{service=\"checkout\"}",
    ],
    pipeline: derivePipeline(state),
    resolutionBrief: resolutionBriefFromState(state),
  };
}

export function checkTimeout(state: GameState, realNow: number): boolean {
  if (state.phase !== "investigating") return false;
  if (realNow >= state.sloBreachAt) {
    setPhase(state, "lost");
    appendTerminal(
      state,
      "[SRE] SLO breach committed — leadership has declared incident SEV-0. Game over.",
    );
    return true;
  }
  return false;
}

export { ROOM_TTL_MS };

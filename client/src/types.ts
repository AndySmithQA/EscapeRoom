export type GamePhase = "investigating" | "won" | "lost";

export type RegionId = "checkout" | "payments" | "search" | "auth";

export interface RegionHealth {
  id: RegionId;
  label: string;
  health01: number;
  satisfaction01: number;
  customerBlurb: string;
}

export interface Puzzles {
  nocBriefingViewed: boolean;
  serverRunbookRead: boolean;
  devWhiteboardRead: boolean;
  oncallBinderRead: boolean;
  bridgeScreenRead: boolean;
  labPosterRead: boolean;
}

export interface IncidentKnobs {
  badDeployActive: boolean;
  roomCreatedAt: number;
  timeScale: number;
}

export interface PlayerInfo {
  id: string;
  name: string;
}

export interface GameState {
  phase: GamePhase;
  puzzles: Puzzles;
  knobs: IncidentKnobs;
  sloBreachAt: number;
  terminalLines: string[];
  rollbackAttempts: number;
  openUiHint: "none" | "grafana" | "prometheus" | "console";
  knownFacts: string[];
  factGatesSolved: string[];
}

export interface PipelineStage {
  id: string;
  name: string;
  status: "success" | "running" | "failed" | "pending";
  detail: string;
}

export interface DerivedMetrics {
  httpRequestsTotal: number;
  http5xxRate: number;
  checkoutP99LatencyMs: number;
  cpuSaturationCheckout: number;
  paymentsErrorRate: number;
  errorBudgetRemaining01: number;
  sloBurnRatePerHour: number;
}

export interface AlertRow {
  name: string;
  state: "firing" | "resolved";
  summary: string;
  labels: Record<string, string>;
}

export interface PublicSnapshot {
  state: GameState;
  metrics: DerivedMetrics;
  alerts: AlertRow[];
  regions: RegionHealth[];
  players: PlayerInfo[];
  secondsToBreach: number;
  promHelp: string[];
  pipeline: PipelineStage[];
  resolutionBrief: string | null;
}

export type ClientMessage =
  | { type: "join"; roomCode: string; playerName: string }
  | { type: "terminal"; command: string }
  | { type: "puzzle"; action: "interact"; target: string }
  | { type: "request_snapshot" }
  | { type: "ui"; open: "grafana" | "prometheus" | "console" | "none" }
  | { type: "log_fact"; factId: string; roomSlug: string }
  | {
      type: "solve_fact_gate";
      factId: string;
      roomSlug: string;
      answer: string;
    }
  | { type: "prom_query"; query: string; requestId: string };

export type ServerMessage =
  | { type: "snapshot"; snapshot: PublicSnapshot }
  | { type: "error"; message: string }
  | {
      type: "prom_result";
      query: string;
      requestId: string;
      result: string;
      series?: { labels: Record<string, string>; points: [number, number][] }[];
    };

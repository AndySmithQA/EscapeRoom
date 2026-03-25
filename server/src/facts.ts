import { appendTerminal, BAD_VERSION } from "./gameState.js";
import type { GameState } from "./types.js";

export const FACT_IDS = [
  "impact_path",
  "use_dependency",
  "culprit_release",
  "alert_discipline",
  "customer_north_star",
  "automation_poster",
] as const;

export type FactId = (typeof FACT_IDS)[number];

export const FACT_ALLOWED_ROOM: Record<FactId, string> = {
  impact_path: "noc",
  use_dependency: "server-room",
  culprit_release: "dev-office",
  alert_discipline: "oncall",
  customer_north_star: "bridge",
  automation_poster: "reliability-lab",
};

/** Log a discovered fact; idempotent. Returns whether it was newly added. */
export function tryLogFact(
  state: GameState,
  factId: string,
  roomSlug: string,
  playerName: string,
): boolean {
  if (!FACT_IDS.includes(factId as FactId)) return false;
  const id = factId as FactId;
  const line = `[${playerName}]`;
  if (FACT_ALLOWED_ROOM[id] !== roomSlug) return false;
  if (state.knownFacts.includes(factId)) return false;
  if (!state.factGatesSolved.includes(factId)) {
    appendTerminal(
      state,
      `${line} Whiteboard is locked — finish the shift puzzle on the stand in this room first.`,
    );
    return false;
  }

  state.knownFacts.push(factId);
  const p = state.puzzles;

  switch (id) {
    case "impact_path":
      p.nocBriefingViewed = true;
      appendTerminal(
        state,
        `${line} Team board: noted customer impact path (Checkout → Payments) + burning error budget.`,
      );
      break;
    case "use_dependency":
      p.serverRunbookRead = true;
      appendTerminal(
        state,
        `${line} Team board: noted USE framing — saturation without explanation → suspect dependency/config.`,
      );
      break;
    case "culprit_release":
      p.devWhiteboardRead = true;
      appendTerminal(
        state,
        `${line} Team board: locked suspect release ${BAD_VERSION} (payments risk-scorer strict mode). Rollback policy unlocked.`,
      );
      break;
    case "alert_discipline":
      p.oncallBinderRead = true;
      appendTerminal(
        state,
        `${line} Team board: noted alert hygiene — correlate symptoms before paging the world.`,
      );
      break;
    case "customer_north_star":
      p.bridgeScreenRead = true;
      appendTerminal(
        state,
        `${line} Team board: noted exec / CSAT pressure — customer story drives priority.`,
      );
      break;
    case "automation_poster":
      p.labPosterRead = true;
      appendTerminal(
        state,
        `${line} Team board: noted post-incident goal — automate safe rollback, kill toil.`,
      );
      break;
  }
  return true;
}

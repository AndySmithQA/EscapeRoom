import { appendTerminal } from "./gameState.js";
import { FACT_ALLOWED_ROOM, FACT_IDS, type FactId } from "./facts.js";
import type { GameState } from "./types.js";

function norm(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, " ");
}

/** Server-validated puzzles; must unlock before logging the matching fact. */
export function trySolveFactGate(
  state: GameState,
  factId: string,
  roomSlug: string,
  answerRaw: string,
  playerName: string,
): { ok: true } | { ok: false; message: string } {
  if (!FACT_IDS.includes(factId as FactId)) {
    return { ok: false, message: "Unknown board puzzle." };
  }
  const id = factId as FactId;
  if (FACT_ALLOWED_ROOM[id] !== roomSlug) {
    return { ok: false, message: "That puzzle belongs to another space." };
  }
  if (state.factGatesSolved.includes(factId)) {
    return { ok: false, message: "This stand is already unlocked." };
  }

  const a = norm(answerRaw);
  let valid = false;

  switch (id) {
    case "impact_path": {
      // 99.9% monthly ≈ 43.2 min budget; burned 28.8 → 14.4 min left
      const n = parseFloat(a.replace(/minutes|min|m\b/gi, "").trim());
      valid = !Number.isNaN(n) && Math.abs(n - 14.4) < 0.11;
      break;
    }
    case "use_dependency": {
      valid =
        a === "saturation" ||
        a === "s" ||
        (a.includes("saturation") && !a.includes("utilization"));
      break;
    }
    case "culprit_release": {
      valid =
        a === "v2.4.1" ||
        a === "2.4.1" ||
        (a.includes("2.4.1") && !a.includes("2.4.0"));
      break;
    }
    case "alert_discipline": {
      valid =
        a.includes("retry") ||
        a.includes("noise") ||
        a.includes("duplicate") ||
        a.includes("flap");
      break;
    }
    case "customer_north_star": {
      const n = parseInt(a.replace(/[^\d-]/g, ""), 10);
      valid = n === 76;
      break;
    }
    case "automation_poster": {
      const n = parseFloat(a.replace(/,/g, ""));
      valid =
        (!Number.isNaN(n) && Math.abs(n - 0.8) < 0.02) || a === ".8";
      break;
    }
  }

  if (!valid) {
    return { ok: false, message: "Not quite — double-check the scenario." };
  }

  state.factGatesSolved.push(factId);
  appendTerminal(
    state,
    `[${playerName}] Shift puzzle solved — whiteboard unlocked for this room.`,
  );
  return { ok: true };
}

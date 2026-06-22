import { describe, expect, it } from "vitest";
import { tryLogFact } from "./facts.js";
import { createInitialGameState } from "./gameState.js";

describe("tryLogFact", () => {
  const now = 1_700_000_000_000;

  it("logs a fact after its gate is solved", () => {
    const state = createInitialGameState(now);
    state.factGatesSolved.push("culprit_release");

    const added = tryLogFact(
      state,
      "culprit_release",
      "dev-office",
      "Jordan",
    );

    expect(added).toBe(true);
    expect(state.knownFacts).toContain("culprit_release");
    expect(state.puzzles.devWhiteboardRead).toBe(true);
  });

  it("blocks logging when the gate is still locked", () => {
    const state = createInitialGameState(now);

    const added = tryLogFact(
      state,
      "culprit_release",
      "dev-office",
      "Jordan",
    );

    expect(added).toBe(false);
    expect(state.knownFacts).toHaveLength(0);
    expect(state.terminalLines.some((l) => l.includes("locked"))).toBe(true);
  });

  it("is idempotent for facts already on the board", () => {
    const state = createInitialGameState(now);
    state.factGatesSolved.push("alert_discipline");
    state.knownFacts.push("alert_discipline");

    const added = tryLogFact(
      state,
      "alert_discipline",
      "oncall",
      "Sam",
    );

    expect(added).toBe(false);
    expect(state.knownFacts).toHaveLength(1);
  });
});

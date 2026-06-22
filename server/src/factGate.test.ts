import { describe, expect, it } from "vitest";
import { trySolveFactGate } from "./factGate.js";
import { createInitialGameState } from "./gameState.js";

describe("trySolveFactGate", () => {
  const now = 1_700_000_000_000;

  it("accepts a correct error-budget answer in the NOC room", () => {
    const state = createInitialGameState(now);
    const result = trySolveFactGate(
      state,
      "impact_path",
      "noc",
      "14.4",
      "Alex",
    );
    expect(result).toEqual({ ok: true });
    expect(state.factGatesSolved).toContain("impact_path");
  });

  it("rejects wrong answers", () => {
    const state = createInitialGameState(now);
    const result = trySolveFactGate(
      state,
      "impact_path",
      "noc",
      "99.9",
      "Alex",
    );
    expect(result.ok).toBe(false);
    expect(state.factGatesSolved).toHaveLength(0);
  });

  it("rejects puzzles solved in the wrong room", () => {
    const state = createInitialGameState(now);
    const result = trySolveFactGate(
      state,
      "impact_path",
      "bridge",
      "14.4",
      "Alex",
    );
    expect(result).toEqual({
      ok: false,
      message: "That puzzle belongs to another space.",
    });
  });

  it("rejects already-unlocked gates", () => {
    const state = createInitialGameState(now);
    state.factGatesSolved.push("use_dependency");
    const result = trySolveFactGate(
      state,
      "use_dependency",
      "server-room",
      "saturation",
      "Alex",
    );
    expect(result).toEqual({
      ok: false,
      message: "This stand is already unlocked.",
    });
  });
});

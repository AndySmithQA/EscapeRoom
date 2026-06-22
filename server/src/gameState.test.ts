import { describe, expect, it } from "vitest";
import {
  BAD_VERSION,
  GOOD_VERSION,
  checkTimeout,
  createInitialGameState,
  derivePipeline,
  resolutionBriefFromState,
} from "./gameState.js";

describe("createInitialGameState", () => {
  it("starts in investigating phase with empty fact boards", () => {
    const state = createInitialGameState(1_700_000_000_000);
    expect(state.phase).toBe("investigating");
    expect(state.knownFacts).toEqual([]);
    expect(state.factGatesSolved).toEqual([]);
    expect(state.knobs.badDeployActive).toBe(true);
  });
});

describe("derivePipeline", () => {
  it("marks deploy stages failed while bad deploy is active", () => {
    const state = createInitialGameState(0);
    const pipeline = derivePipeline(state);
    expect(pipeline.find((s) => s.id === "canary")?.status).toBe("failed");
    expect(pipeline.find((s) => s.id === "prod")?.detail).toContain(BAD_VERSION);
  });

  it("marks deploy stages successful after rollback", () => {
    const state = createInitialGameState(0);
    state.knobs.badDeployActive = false;
    const pipeline = derivePipeline(state);
    expect(pipeline.find((s) => s.id === "prod")?.detail).toContain(
      GOOD_VERSION,
    );
    expect(pipeline.find((s) => s.id === "observe")?.status).toBe("success");
  });
});

describe("resolutionBriefFromState", () => {
  it("returns null until culprit release is known", () => {
    const state = createInitialGameState(0);
    expect(resolutionBriefFromState(state)).toBeNull();
  });

  it("includes rollback guidance once culprit is logged", () => {
    const state = createInitialGameState(0);
    state.knownFacts.push("culprit_release", "impact_path");
    const brief = resolutionBriefFromState(state);
    expect(brief).toContain(`rollback ${GOOD_VERSION}`);
  });
});

describe("checkTimeout", () => {
  it("ends the game when the SLO breach time is reached", () => {
    const now = 1_000;
    const state = createInitialGameState(now);
    state.sloBreachAt = now;

    const timedOut = checkTimeout(state, now);

    expect(timedOut).toBe(true);
    expect(state.phase).toBe("lost");
  });
});

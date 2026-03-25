import { appendTerminal, GOOD_VERSION, BAD_VERSION, setPhase } from "../gameState.js";
import type { GameState } from "../types.js";

function tokenize(line: string): string[] {
  return line
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((t) => t.replace(/^["']|["']$/g, ""));
}

export function runTerminalCommand(
  state: GameState,
  raw: string,
  playerName: string,
): void {
  const args = tokenize(raw);
  if (args.length === 0) return;
  const cmd = args[0].toLowerCase();
  const logPrefix = `[${playerName}]`;

  if (cmd === "help") {
    appendTerminal(
      state,
      `${logPrefix} help | status | logs [--service name] | deploy list | rollback <version> | flag set payments=<on|off> | open console | open grafana | open prometheus`,
    );
    return;
  }

  if (cmd === "status") {
    appendTerminal(
      state,
      `${logPrefix} status: deploy_active=${state.knobs.badDeployActive} phase=${state.phase} rollback_attempts=${state.rollbackAttempts}`,
    );
    return;
  }

  if (cmd === "logs") {
    let svc = "checkout";
    const idx = args.indexOf("--service");
    if (idx !== -1 && args[idx + 1]) svc = args[idx + 1].toLowerCase();
    if (svc === "payments") {
      appendTerminal(
        state,
        `${logPrefix} payments-7f3b1: upstream timeout contacting risk-scorer; retry storm (last 5m)`,
      );
      appendTerminal(
        state,
        `${logPrefix} payments-7f3b1: config feature.risk_strict_mode toggled true at deploy ${BAD_VERSION}`,
      );
    } else if (svc === "checkout") {
      appendTerminal(
        state,
        `${logPrefix} checkout-2aa9: p99 latency elevated; dependency payments latency correlates (Pearson ~0.82)`,
      );
    } else {
      appendTerminal(state, `${logPrefix} logs: no recent errors for ${svc} (try payments)`);
    }
    return;
  }

  if (cmd === "deploy") {
    if (args[1]?.toLowerCase() === "list") {
      appendTerminal(state, `${logPrefix} ${GOOD_VERSION}  stable  2025-03-09`);
      appendTerminal(state, `${logPrefix} ${BAD_VERSION}  canary→prod  09:14Z (checkout bundle + payments config)`);
      appendTerminal(state, `${logPrefix} v2.4.2-rc1  blocked  pending QA`);
    } else {
      appendTerminal(state, `${logPrefix} deploy: try 'deploy list'`);
    }
    return;
  }

  if (cmd === "rollback") {
    const ver = args[1];
    if (!ver) {
      appendTerminal(state, `${logPrefix} rollback: usage rollback <version>`);
      return;
    }
    state.rollbackAttempts += 1;
    if (!state.knownFacts.includes("culprit_release")) {
      appendTerminal(
        state,
        `${logPrefix} rollback: denied — log the suspect release on the team board (Dev office whiteboard → “Add to what we know”).`,
      );
      return;
    }
    if (ver !== GOOD_VERSION) {
      appendTerminal(
        state,
        `${logPrefix} rollback: ${ver} is not the safe baseline — compare with Dev office board / deploy list.`,
      );
      return;
    }
    setPhase(state, "won");
    appendTerminal(
      state,
      `${logPrefix} rollback ${GOOD_VERSION}: success. Autoscaler draining bad pods; SLO recovery trending green.`,
    );
    appendTerminal(
      state,
      "[SRE] Incident resolved. Customer satisfaction recovering on the NOC map. Great teamwork.",
    );
    return;
  }

  if (cmd === "flag") {
    if (args[1]?.toLowerCase() === "set" && args[2]) {
      const m = args[2].match(/^payments=(on|off)$/i);
      if (!m) {
        appendTerminal(state, `${logPrefix} flag: try 'flag set payments=off'`);
        return;
      }
      const on = m[1].toLowerCase() === "on";
      if (!on && state.knobs.badDeployActive) {
        appendTerminal(
          state,
          `${logPrefix} payments risk strict-mode mitigated via flag — error rates dropping (still prefer rollback for clean state).`,
        );
        state.knobs.badDeployActive = false;
        appendTerminal(
          state,
          "[automation] Canary automation opened ticket REL-4412: permanent fix = rollback to stable bundle.",
        );
      } else {
        appendTerminal(state, `${logPrefix} flag set payments=${on ? "on" : "off"}`);
      }
      return;
    }
    appendTerminal(state, `${logPrefix} flag: usage 'flag set payments=off'`);
    return;
  }

  if (cmd === "open") {
    const what = args[1]?.toLowerCase();
    if (what === "grafana") {
      state.openUiHint = "grafana";
      appendTerminal(state, `${logPrefix} opening Grafana incident board (synced to all operators).`);
      return;
    }
    if (what === "prometheus") {
      state.openUiHint = "prometheus";
      appendTerminal(
        state,
        `${logPrefix} opening Prometheus console — stick to golden signals + SLO dashboards.`,
      );
      return;
    }
    if (what === "mission-console" || what === "console") {
      state.openUiHint = "console";
      appendTerminal(
        state,
        `${logPrefix} opening Mission Console — pipelines, metrics tabs, and playbook.`,
      );
      return;
    }
  }

  appendTerminal(state, `${logPrefix} Unknown command. Type 'help'.`);
}

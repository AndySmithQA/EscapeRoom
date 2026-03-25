import { useEffect, useState } from "react";
import { useGame } from "../game/GameContext";
import { PipelineView } from "./PipelineView";
import { SimGrafana } from "./SimGrafana";
import { SimPrometheus } from "./SimPrometheus";

type Tab = "brief" | "pipeline" | "grafana" | "prometheus";

export function MissionDrawer() {
  const { snapshot, setDashboard, sendTerminal } = useGame();
  const hint = snapshot?.state.openUiHint ?? "none";
  const [tab, setTab] = useState<Tab>("brief");
  const [manualOpen, setManualOpen] = useState(false);

  useEffect(() => {
    if (hint === "grafana") {
      setTab("grafana");
      setManualOpen(true);
    }
    if (hint === "prometheus") {
      setTab("prometheus");
      setManualOpen(true);
    }
    if (hint === "console") {
      setTab("brief");
      setManualOpen(true);
    }
  }, [hint]);

  const open = manualOpen || hint !== "none";
  if (!snapshot) return null;

  const setTabAndHint = (t: Tab) => {
    setTab(t);
    if (t === "grafana") setDashboard("grafana");
    else if (t === "prometheus") setDashboard("prometheus");
    else if (t === "brief" || t === "pipeline") setDashboard("console");
  };

  return (
    <>
      <div className="mission-launcher">
        <button
          type="button"
          className="btn-primary mono mission-launcher__btn"
          onClick={() => {
            setManualOpen(true);
            sendTerminal("open console");
          }}
        >
          Mission Console
        </button>
        <button
          type="button"
          className="btn-ghost mono mission-launcher__btn"
          onClick={() => {
            setManualOpen(true);
            setTabAndHint("grafana");
          }}
        >
          Metrics ▶
        </button>
      </div>
      <div
        className={`mission-drawer ${open ? "mission-drawer--open" : ""}`}
        role="dialog"
        aria-label="Mission console"
      >
        <div className="mission-drawer__tabs">
          {(
            [
              ["brief", "Brief"],
              ["pipeline", "Pipeline"],
              ["grafana", "Grafana"],
              ["prometheus", "Prometheus"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={tab === id ? "active" : ""}
              onClick={() => setTabAndHint(id)}
            >
              {label}
            </button>
          ))}
          <button
            type="button"
            className="mission-drawer__close"
            onClick={() => {
              setManualOpen(false);
              setDashboard("none");
            }}
            aria-label="Close"
          >
            ✕
          </button>
        </div>
        <div className="mission-drawer__body">
          {tab === "brief" ? (
            <div className="mission-brief mono">
              <h4>How good SREs close this class of incident</h4>
              <ol className="mission-brief__ol">
                <li>
                  <strong>Observe</strong> — golden signals + customer view (map,
                  CSAT).
                </li>
                <li>
                  <strong>Correlate</strong> — change event + dependency logs +
                  metrics time-aligned.
                </li>
                <li>
                  <strong>Decide</strong> — error budget + risk → rollback, flag, or
                  forward fix.
                </li>
                <li>
                  <strong>Execute</strong> — scripted rollback to a known-good
                  (here: <code>rollback v2.4.0</code> after culprit is on the board).
                </li>
              </ol>
              {snapshot.resolutionBrief ? (
                <div className="mission-brief__playbook">{snapshot.resolutionBrief}</div>
              ) : (
                <p className="mission-brief__wait">
                  Log <em>culprit_release</em> from the Dev office whiteboard to unlock
                  the numbered playbook below.
                </p>
              )}
            </div>
          ) : null}
          {tab === "pipeline" ? (
            <PipelineView stages={snapshot.pipeline} />
          ) : null}
          {tab === "grafana" ? (
            <SimGrafana metrics={snapshot.metrics} alerts={snapshot.alerts} />
          ) : null}
          {tab === "prometheus" ? (
            <SimPrometheus help={snapshot.promHelp} />
          ) : null}
        </div>
      </div>
    </>
  );
}

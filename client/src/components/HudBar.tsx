import { useGame } from "../game/GameContext";

export function HudBar() {
  const { snapshot, connected } = useGame();
  if (!snapshot) return null;

  const { phase, knobs } = snapshot.state;
  const breach = snapshot.secondsToBreach;
  const burn = snapshot.metrics.sloBurnRatePerHour.toFixed(1);

  let dotClass = "ok";
  let statusLabel = "Investigating";
  if (phase === "won") {
    dotClass = "ok";
    statusLabel = "Resolved";
  } else if (phase === "lost") {
    dotClass = "bad";
    statusLabel = "SLO breached";
  } else if (knobs.badDeployActive && breach < 300) {
    dotClass = "warn";
  } else if (knobs.badDeployActive) {
    dotClass = "warn";
  }

  const mm = Math.floor(Math.max(0, breach) / 60);
  const ss = Math.max(0, breach) % 60;

  return (
    <header className="hud-bar mono">
      <span>
        <span className={`hud-dot ${dotClass}`} />
        {statusLabel}
      </span>
      {phase === "investigating" ? (
        <span>
          Error budget remaining ≈{" "}
          {(snapshot.metrics.errorBudgetRemaining01 * 100).toFixed(1)}%
        </span>
      ) : null}
      <span>SLO burn ~{burn}×</span>
      {phase === "investigating" ? (
        <span style={{ color: breach < 180 ? "var(--bad)" : undefined }}>
          Time to breach ~{mm}:{ss.toString().padStart(2, "0")}
        </span>
      ) : null}
      <span style={{ marginLeft: "auto", opacity: 0.85 }}>
        {connected ? "● live sync" : "○ reconnecting…"}
      </span>
    </header>
  );
}

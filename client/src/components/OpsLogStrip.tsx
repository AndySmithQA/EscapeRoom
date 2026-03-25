import { useEffect, useRef } from "react";
import { useGame } from "../game/GameContext";

/** Last lines of the shared session log — same data as the ops terminal (all rooms). */
export function OpsLogStrip() {
  const { snapshot } = useGame();
  const endRef = useRef<HTMLDivElement>(null);
  const lines = snapshot?.state.terminalLines ?? [];

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [lines.length]);

  if (!snapshot || lines.length === 0) return null;

  const tail = lines.slice(-5);

  return (
    <aside className="ops-log-strip" aria-label="Shared ops log">
      <div className="ops-log-strip__head mono">
        Shared ops log
        <span className="ops-log-strip__sub">clicks & commands appear here for the whole team</span>
      </div>
      <div className="ops-log-strip__body mono">
        {tail.map((line, i) => (
          <div key={`${lines.length}-${i}`} className="ops-log-strip__line">
            {line}
          </div>
        ))}
        <div ref={endRef} />
      </div>
    </aside>
  );
}

import { FACT_CATALOG, FACT_ORDER, type FactId } from "../content/factsCatalog";
import { useGame } from "../game/GameContext";

export function WhatWeKnowBoard() {
  const { snapshot } = useGame();
  const known = new Set(snapshot?.state.knownFacts ?? []);

  if (!snapshot) return null;

  return (
    <section className="what-we-know" aria-label="What we know">
      <h2 className="what-we-know__title mono">What we know</h2>
      <p className="what-we-know__sub">
        In each room, solve the <strong>shift puzzle</strong> on the whiteboard stand to reveal
        the clue, then move it here. Use <strong>Mission Console</strong> for pipelines + metrics,
        and the ops terminal for <kbd className="mono">deploy</kbd> /{" "}
        <kbd className="mono">rollback</kbd>.
      </p>
      <ul className="what-we-know__grid">
        {FACT_ORDER.map((id) => {
          const meta = FACT_CATALOG[id as FactId];
          const on = known.has(id);
          return (
            <li
              key={id}
              className={`what-we-know__card${on ? " what-we-know__card--on" : ""}`}
            >
              <span className="what-we-know__card-title">{meta.boardTitle}</span>
              <span className="what-we-know__room mono">{meta.roomSlug}</span>
              <span className="what-we-know__status">
                {on ? "Captured" : "—"}
              </span>
            </li>
          );
        })}
      </ul>
      {snapshot.resolutionBrief ? (
        <div className="what-we-know__playbook mono">{snapshot.resolutionBrief}</div>
      ) : (
        <p className="what-we-know__hint mono">
          Log the <strong>Release train whiteboard</strong> (culprit release) to unlock
          the remediation playbook.
        </p>
      )}
    </section>
  );
}

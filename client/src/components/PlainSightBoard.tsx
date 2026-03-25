import { FACT_CATALOG, type FactId } from "../content/factsCatalog";
import type { RoomSlug } from "../rooms";
import { useGame } from "../game/GameContext";
import { FactGatePuzzle } from "./FactGatePuzzle";

type Props = {
  factId: FactId;
  roomSlug: RoomSlug;
};

export function PlainSightBoard({ factId, roomSlug }: Props) {
  const { snapshot, logFact } = useGame();
  const meta = FACT_CATALOG[factId];
  const known = snapshot?.state.knownFacts.includes(factId) ?? false;
  const gateSolved =
    snapshot?.state.factGatesSolved.includes(factId) ?? false;

  return (
    <div className="whiteboard-stand">
      <div className="whiteboard-stand__frame">
        <div className="whiteboard-stand__metal" aria-hidden />
        <div className="whiteboard-paper">
          {!gateSolved ? (
            <FactGatePuzzle factId={factId} roomSlug={roomSlug} />
          ) : (
            <>
              <header className="whiteboard-paper__head">
                <span className="whiteboard-paper__pin" aria-hidden />
                <h3 className="whiteboard-paper__title">{meta.boardTitle}</h3>
              </header>
              <ul className="whiteboard-paper__list">
                {meta.whiteboardLines.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
              <footer className="whiteboard-paper__actions">
                {known ? (
                  <span className="whiteboard-paper__logged mono">On team board</span>
                ) : (
                  <button
                    type="button"
                    className="btn-log-fact mono"
                    onClick={() => logFact(factId, roomSlug)}
                  >
                    Add to “What we know”
                  </button>
                )}
              </footer>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

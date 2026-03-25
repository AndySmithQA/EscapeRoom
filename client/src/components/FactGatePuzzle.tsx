import { useState, type FormEvent } from "react";
import { FACT_GATE_COPY } from "../content/factGates";
import type { FactId } from "../content/factsCatalog";
import type { RoomSlug } from "../rooms";
import { useGame } from "../game/GameContext";

type Props = {
  factId: FactId;
  roomSlug: RoomSlug;
};

export function FactGatePuzzle({ factId, roomSlug }: Props) {
  const { solveFactGate } = useGame();
  const copy = FACT_GATE_COPY[factId];
  const [value, setValue] = useState("");
  const [localErr, setLocalErr] = useState<string | null>(null);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setLocalErr(null);
    const v = value.trim();
    if (!v) {
      setLocalErr("Enter an answer.");
      return;
    }
    solveFactGate(factId, roomSlug, v);
    setValue("");
  };

  return (
    <div className="fact-gate">
      <div className="fact-gate__banner mono">Shift puzzle — unlock the whiteboard</div>
      <h4 className="fact-gate__title">{copy.title}</h4>
      <p className="fact-gate__prompt">{copy.prompt}</p>
      {copy.hint ? (
        <p className="fact-gate__hint mono">
          <span className="fact-gate__hint-label">Hint:</span> {copy.hint}
        </p>
      ) : null}
      <form className="fact-gate__form" onSubmit={onSubmit}>
        <input
          type="text"
          inputMode={copy.inputKind === "number" ? "decimal" : "text"}
          className="fact-gate__input mono"
          placeholder={copy.placeholder}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          autoComplete="off"
          aria-label="Puzzle answer"
        />
        {localErr ? (
          <span className="fact-gate__local-err mono" role="alert">
            {localErr}
          </span>
        ) : null}
        <button type="submit" className="fact-gate__submit btn-primary mono">
          Unlock whiteboard
        </button>
      </form>
    </div>
  );
}

import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { apiCreateRoom, useGame } from "../game/GameContext";

export function Home() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { connect, lastError } = useGame();
  const [name, setName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const j = searchParams.get("join");
    if (j) setJoinCode(j.toUpperCase());
  }, [searchParams]);

  const persist = (code: string, displayName: string) => {
    sessionStorage.setItem(
      "nw_operator",
      JSON.stringify({ code, name: displayName }),
    );
  };

  const goPlay = (code: string, displayName: string) => {
    const n = displayName.trim() || "Operator";
    persist(code.toUpperCase(), n);
    connect(code, n);
    navigate(`/play/${code.toUpperCase()}/noc`);
  };

  const onCreate = async () => {
    setBusy(true);
    try {
      const { roomCode } = await apiCreateRoom();
      goPlay(roomCode, name);
    } finally {
      setBusy(false);
    }
  };

  const onJoin = () => {
    const c = joinCode.trim().toUpperCase();
    if (c.length < 4) return;
    goPlay(c, name);
  };

  return (
    <div className="home-hero">
      <h1>Northwind Reliability — live incident</h1>
      <p>
        A deploy has poisoned the payments path. Four operators can enter the same
        room code, explore environments, read the metrics wall (G key opens Grafana
        drawer), and use the shared terminal to execute a safe rollback — before the
        error budget is gone.
      </p>
      <div className="field">
        <label htmlFor="op-name">Call sign (shown in terminal)</label>
        <input
          id="op-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Neo"
          maxLength={24}
          autoComplete="off"
        />
      </div>
      {lastError ? (
        <p style={{ color: "var(--bad)", fontSize: "0.9rem" }}>{lastError}</p>
      ) : null}
      <div className="row-btns">
        <button
          type="button"
          className="btn-primary"
          disabled={busy}
          onClick={onCreate}
        >
          {busy ? "Creating…" : "Create room"}
        </button>
      </div>
      <div className="field" style={{ marginTop: "1.5rem" }}>
        <label htmlFor="join-code">Join with room code</label>
        <input
          id="join-code"
          value={joinCode}
          onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
          placeholder="6-character code"
          maxLength={8}
          autoComplete="off"
        />
      </div>
      <div className="row-btns">
        <button type="button" className="btn-ghost" onClick={onJoin}>
          Join room
        </button>
      </div>
    </div>
  );
}

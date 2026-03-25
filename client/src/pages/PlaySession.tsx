import { useEffect } from "react";
import { Navigate, Outlet, useParams } from "react-router-dom";
import { useGame } from "../game/GameContext";

export function PlaySession() {
  const { roomCode: paramCode } = useParams<{ roomCode: string }>();
  const { requestSnapshot, connected, connect, roomCode, snapshot } = useGame();

  useEffect(() => {
    if (!paramCode) return;
    const raw = sessionStorage.getItem("nw_operator");
    if (!raw) return;
    try {
      const { code, name } = JSON.parse(raw) as {
        code: string;
        name: string;
      };
      if (
        code === paramCode.toUpperCase() &&
        roomCode !== paramCode.toUpperCase()
      ) {
        connect(paramCode, name || "Operator");
      }
    } catch {
      /* ignore */
    }
  }, [paramCode, connect, roomCode]);

  useEffect(() => {
    if (!connected) return;
    const id = window.setInterval(() => requestSnapshot(), 2800);
    return () => window.clearInterval(id);
  }, [connected, requestSnapshot]);

  if (!paramCode) {
    return <Navigate to="/" replace />;
  }

  if (!sessionStorage.getItem("nw_operator")) {
    return (
      <Navigate to={`/?join=${encodeURIComponent(paramCode)}`} replace />
    );
  }

  if (!connected && !snapshot) {
    return (
      <div className="home-hero">
        <p className="mono">Connecting to incident channel…</p>
        <p style={{ color: "var(--muted)", fontSize: "0.9rem" }}>
          If this hangs, return home and join again with the same room code.
        </p>
      </div>
    );
  }

  if (connected && !snapshot) {
    return (
      <div className="home-hero">
        <p className="mono">Syncing game state…</p>
      </div>
    );
  }

  return <Outlet />;
}

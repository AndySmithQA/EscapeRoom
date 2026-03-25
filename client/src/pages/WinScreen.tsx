import { useNavigate, useParams } from "react-router-dom";
import { useGame } from "../game/GameContext";

export function WinScreen() {
  const { roomCode } = useParams<{ roomCode: string }>();
  const navigate = useNavigate();
  const { snapshot, disconnect } = useGame();

  if (snapshot && snapshot.state.phase !== "won") {
    return (
      <div className="home-hero">
        <p>No victory yet — keep investigating.</p>
        <button type="button" className="btn-ghost" onClick={() => navigate(`/play/${roomCode}/noc`)}>
          Back to NOC
        </button>
      </div>
    );
  }

  return (
    <div className="end-screen home-hero">
      <h2 style={{ color: "var(--accent)" }}>Incident contained</h2>
      <p>
        You traced user pain to the payments path, correlated configuration change
        with golden signals, and executed a documented rollback — textbook SRE
        teamwork.
      </p>
      <p style={{ color: "var(--muted)", fontSize: "0.9rem" }}>
        Share a new room code for another run, or tweak the scenario in code.
      </p>
      <div className="row-btns" style={{ justifyContent: "center" }}>
        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            disconnect();
            sessionStorage.removeItem("nw_operator");
            navigate("/");
          }}
        >
          Return to lobby
        </button>
      </div>
    </div>
  );
}

import { useNavigate, useParams } from "react-router-dom";
import { useGame } from "../game/GameContext";

export function LostScreen() {
  const { roomCode } = useParams<{ roomCode: string }>();
  const navigate = useNavigate();
  const { snapshot, disconnect } = useGame();

  if (snapshot && snapshot.state.phase !== "lost") {
    return (
      <div className="home-hero">
        <p>You have not breached yet.</p>
        <button type="button" className="btn-ghost" onClick={() => navigate(`/play/${roomCode}/noc`)}>
          Back to NOC
        </button>
      </div>
    );
  }

  return (
    <div className="end-screen home-hero">
      <h2 style={{ color: "var(--bad)" }}>Error budget exhausted</h2>
      <p>
        Leadership accepted customer-visible failure. In production you would pivot
        to a full incident review: tighten rollouts, improve observability signals,
        and rehearse automated rollback.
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

import { useNavigate, useParams } from "react-router-dom";
import { OfficeFloorPlan } from "./OfficeFloorPlan";
import { nextSlug, prevSlug, ROOM_SLUGS, roomIndex } from "../rooms";

export function RoomNav() {
  const { roomCode, roomSlug } = useParams<{
    roomCode: string;
    roomSlug: string;
  }>();
  const navigate = useNavigate();
  const slug = roomSlug || ROOM_SLUGS[0];
  const i = roomIndex(slug);

  return (
    <div className="room-nav-wrap">
      <OfficeFloorPlan />
      <nav className="room-nav mono" aria-label="Room navigation">
        <button
          type="button"
          onClick={() => navigate(`/play/${roomCode}/${prevSlug(slug)}`)}
        >
          ← Back
        </button>
        <span className="room-nav-dots">
          Space {i + 1} of {ROOM_SLUGS.length} · ← → keys
        </span>
        <button
          type="button"
          onClick={() => navigate(`/play/${roomCode}/${nextSlug(slug)}`)}
        >
          Forward →
        </button>
      </nav>
    </div>
  );
}

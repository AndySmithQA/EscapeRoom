import { useNavigate, useParams } from "react-router-dom";
import { ROOM_SLUGS, type RoomSlug } from "../rooms";

const NODE_META: Record<
  RoomSlug,
  { short: string; abbr: string }
> = {
  noc: { short: "NOC", abbr: "Ops floor" },
  "server-room": { short: "DC", abbr: "Data hall" },
  "dev-office": { short: "Dev", abbr: "Engineering" },
  oncall: { short: "Ops", abbr: "On-call" },
  bridge: { short: "Bridge", abbr: "War room" },
  "reliability-lab": { short: "Lab", abbr: "Reliability" },
};

export function OfficeFloorPlan() {
  const { roomCode, roomSlug } = useParams<{
    roomCode: string;
    roomSlug: string;
  }>();
  const navigate = useNavigate();
  const active = (roomSlug || ROOM_SLUGS[0]) as RoomSlug;

  return (
    <div className="floor-plan" aria-label="Office suite map — click a space to move">
      <span className="floor-plan__title mono">Suite layout</span>
      <div className="floor-plan__corridor">
        {ROOM_SLUGS.map((slug, idx) => {
          const isHere = slug === active;
          const meta = NODE_META[slug];
          return (
            <div key={slug} className="floor-plan__segment">
              {idx > 0 ? <span className="floor-plan__hall" aria-hidden /> : null}
              <button
                type="button"
                className={`floor-plan__node${isHere ? " floor-plan__node--here" : ""}`}
                onClick={() => navigate(`/play/${roomCode}/${slug}`)}
                title={meta.abbr}
              >
                <span className="floor-plan__node-abbr">{meta.short}</span>
                <span className="floor-plan__node-hint">{meta.abbr}</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

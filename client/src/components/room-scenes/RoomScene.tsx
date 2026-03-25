import type { CSSProperties, ReactNode } from "react";

export type RoomHotspot = {
  id: string;
  /** Percent strings e.g. "12%", "8%" */
  left: string;
  top: string;
  width: string;
  height: string;
  label: string;
  hint: string;
  onActivate: () => void;
};

type RoomSceneProps = {
  /** Full-bleed illustration (usually SVG) */
  art: ReactNode;
  /** Optional HTML slot (e.g. live map) framed like a wall display */
  embed?: ReactNode;
  embedStyle?: CSSProperties;
  hotspots: RoomHotspot[];
  footnote?: ReactNode;
};

export function RoomScene({
  art,
  embed,
  embedStyle,
  hotspots,
  footnote,
}: RoomSceneProps) {
  return (
    <div className="room-scene">
      <div className="room-scene__viewport">
        <div className="room-scene__art" aria-hidden>
          {art}
        </div>
        {embed ? (
          <div
            className="room-scene__embed"
            style={embedStyle}
            data-testid="room-embed"
          >
            {embed}
          </div>
        ) : null}
        <div className="room-scene__hotspots">
          {hotspots.map((h) => (
            <button
              key={h.id}
              type="button"
              className="room-hotspot"
              style={{
                left: h.left,
                top: h.top,
                width: h.width,
                height: h.height,
              }}
              title={h.hint}
              aria-label={`${h.label}. ${h.hint}`}
              onClick={h.onActivate}
            >
              <span className="room-hotspot__pulse" />
              <span className="room-hotspot__label">{h.label}</span>
            </button>
          ))}
        </div>
      </div>
      {footnote ? (
        <div className="room-scene__footnote">{footnote}</div>
      ) : (
        <p className="room-scene__footnote mono">
          Pulsing cyan outlines are clickable — clues post to the shared ops log below
          (same feed as the terminal in the Lab).
        </p>
      )}
    </div>
  );
}

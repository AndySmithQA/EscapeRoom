import { useEffect, type ReactNode } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useGame } from "../game/GameContext";
import { ROOM_META, ROOM_SLUGS, type RoomSlug } from "../rooms";
import { HudBar } from "./HudBar";
import { MissionDrawer } from "./MissionDrawer";
import { OpsLogStrip } from "./OpsLogStrip";
import { RoomNav } from "./RoomNav";
import { WhatWeKnowBoard } from "./WhatWeKnowBoard";

export function RoomLayout({
  roomSlug,
  children,
}: {
  roomSlug: RoomSlug;
  children: ReactNode;
}) {
  const meta = ROOM_META[roomSlug];
  const { roomCode } = useParams<{ roomCode: string }>();
  const navigate = useNavigate();
  const { snapshot, sendTerminal } = useGame();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === "ArrowLeft") {
        const i = ROOM_SLUGS.indexOf(roomSlug);
        const next = ROOM_SLUGS[i <= 0 ? ROOM_SLUGS.length - 1 : i - 1];
        navigate(`/play/${roomCode}/${next}`);
      }
      if (e.key === "ArrowRight") {
        const i = ROOM_SLUGS.indexOf(roomSlug);
        const next = ROOM_SLUGS[i >= ROOM_SLUGS.length - 1 ? 0 : i + 1];
        navigate(`/play/${roomCode}/${next}`);
      }
      if (e.key.toLowerCase() === "g") {
        sendTerminal("open grafana");
      }
      if (e.key.toLowerCase() === "c") {
        sendTerminal("open console");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [roomCode, roomSlug, navigate, sendTerminal]);

  useEffect(() => {
    if (snapshot?.state.phase === "won") {
      navigate(`/play/${roomCode}/won`);
    }
    if (snapshot?.state.phase === "lost") {
      navigate(`/play/${roomCode}/lost`);
    }
  }, [snapshot?.state.phase, roomCode, navigate]);

  return (
    <div className="room-shell">
      <HudBar />
      <main className="room-main">
        <h1 className="room-title">{meta.title}</h1>
        <p className="room-sub">{meta.subtitle}</p>
        <WhatWeKnowBoard />
        {children}
        <OpsLogStrip />
      </main>
      <RoomNav />
      <MissionDrawer />
    </div>
  );
}

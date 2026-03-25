import { Navigate, useParams } from "react-router-dom";
import { GraphicRoomShell } from "../components/GraphicRoomShell";
import { NocMap } from "../components/NocMap";
import { OpsTerminal } from "../components/OpsTerminal";
import { PlainSightBoard } from "../components/PlainSightBoard";
import { RoomLayout } from "../components/RoomLayout";
import { RoomScene } from "../components/room-scenes/RoomScene";
import { SceneBackgroundArt } from "../components/room-scenes/sceneArt";
import { useGame } from "../game/GameContext";
import { ROOM_SLUGS, type RoomSlug } from "../rooms";

export function RoomRoute() {
  const { roomSlug, roomCode } = useParams<{
    roomSlug: string;
    roomCode: string;
  }>();
  const { snapshot, interact } = useGame();

  if (!ROOM_SLUGS.includes(roomSlug as RoomSlug)) {
    return <Navigate to={`/play/${roomCode}/noc`} replace />;
  }

  const slug = roomSlug as RoomSlug;
  const regions = snapshot?.regions;

  return (
    <RoomLayout roomSlug={slug}>
      {slug === "noc" && regions && regions.length > 0 ? (
        <GraphicRoomShell slug="noc">
          <RoomScene
            art={<SceneBackgroundArt slug="noc" />}
            embed={<NocMap regions={regions} variant="embedded" />}
            embedStyle={{
              left: "5%",
              top: "9%",
              width: "58%",
              height: "62%",
            }}
            hotspots={[]}
            footnote={
              <p className="room-scene__footnote mono">
                Video wall shows live topology. Add the handoff board to “What we know” when the team agrees.
              </p>
            }
          />
          <PlainSightBoard factId="impact_path" roomSlug="noc" />
        </GraphicRoomShell>
      ) : slug === "noc" ? (
        <p className="mono" style={{ color: "var(--muted)" }}>
          Loading NOC wall…
        </p>
      ) : null}

      {slug === "server-room" ? (
        <GraphicRoomShell slug="server-room">
          <RoomScene
            art={<SceneBackgroundArt slug="server-room" />}
            hotspots={[
              {
                id: "rack-led",
                left: "14%",
                top: "14%",
                width: "52%",
                height: "48%",
                label: "Rack fascia",
                hint: "LED column — thermal OK usually means look upstream.",
                onActivate: () => interact("server_rack"),
              },
            ]}
          />
          <PlainSightBoard factId="use_dependency" roomSlug="server-room" />
        </GraphicRoomShell>
      ) : null}

      {slug === "dev-office" ? (
        <GraphicRoomShell slug="dev-office">
          <RoomScene
            art={<SceneBackgroundArt slug="dev-office" />}
            hotspots={[
              {
                id: "eng-monitors",
                left: "8%",
                top: "48%",
                width: "24%",
                height: "26%",
                label: "Dual monitors",
                hint: "Pipeline green ≠ prod healthy",
                onActivate: () => interact("dev_monitors"),
              },
            ]}
          />
          <PlainSightBoard factId="culprit_release" roomSlug="dev-office" />
        </GraphicRoomShell>
      ) : null}

      {slug === "oncall" ? (
        <GraphicRoomShell slug="oncall">
          <RoomScene
            art={<SceneBackgroundArt slug="oncall" />}
            hotspots={[
              {
                id: "laptop",
                left: "38%",
                top: "40%",
                width: "28%",
                height: "26%",
                label: "Laptop · queue",
                hint: "Triage view — filter duplicate pages.",
                onActivate: () => interact("oncall_laptop"),
              },
            ]}
          />
          <PlainSightBoard factId="alert_discipline" roomSlug="oncall" />
        </GraphicRoomShell>
      ) : null}

      {slug === "bridge" ? (
        <GraphicRoomShell slug="bridge">
          <RoomScene
            art={<SceneBackgroundArt slug="bridge" />}
            hotspots={[
              {
                id: "table-center",
                left: "38%",
                top: "58%",
                width: "28%",
                height: "20%",
                label: "Incident notes pad",
                hint: "Jot customer-facing wording.",
                onActivate: () => interact("bridge_notes"),
              },
            ]}
          />
          <PlainSightBoard factId="customer_north_star" roomSlug="bridge" />
        </GraphicRoomShell>
      ) : null}

      {slug === "reliability-lab" ? (
        <GraphicRoomShell slug="reliability-lab">
          <RoomScene
            art={<SceneBackgroundArt slug="reliability-lab" />}
            hotspots={[
              {
                id: "workstation",
                left: "58%",
                top: "36%",
                width: "38%",
                height: "34%",
                label: "Workstation · shell",
                hint: "Scrolls to shared terminal.",
                onActivate: () => {
                  document
                    .getElementById("ops-terminal-anchor")
                    ?.scrollIntoView({ behavior: "smooth", block: "center" });
                },
              },
            ]}
          />
          <PlainSightBoard factId="automation_poster" roomSlug="reliability-lab" />
          <div id="ops-terminal-anchor">
            <OpsTerminal />
          </div>
          <div className="card op-hints" style={{ fontSize: "0.88rem", marginTop: "1rem" }}>
            <h3 className="op-hints__title">Operator rhythm</h3>
            <ul style={{ margin: 0, paddingLeft: "1.2rem", color: "var(--muted)" }}>
              <li>
                <kbd className="mono">C</kbd> — Mission Console (pipelines + metrics)
              </li>
              <li>
                <kbd className="mono">G</kbd> — Grafana tab
              </li>
              <li>
                <kbd className="mono">help</kbd> in shell — includes{" "}
                <code>open console</code>
              </li>
              <li>
                Log the <strong>culprit release</strong> on the board before{" "}
                <kbd className="mono">rollback v2.4.0</kbd>.
              </li>
            </ul>
          </div>
        </GraphicRoomShell>
      ) : null}
    </RoomLayout>
  );
}

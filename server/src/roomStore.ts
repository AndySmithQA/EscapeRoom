import { customAlphabet } from "nanoid";
import {
  appendTerminal,
  BAD_VERSION,
  buildSnapshot,
  checkTimeout,
  createInitialGameState,
  ROOM_TTL_MS,
} from "./gameState.js";
import { trySolveFactGate } from "./factGate.js";
import { tryLogFact } from "./facts.js";
import { runTerminalCommand } from "./commands/runCommand.js";
import { evaluatePromQuery } from "./promql.js";
import type { ClientMessage, PlayerInfo, ServerMessage } from "./types.js";
import type { WebSocket } from "ws";

const codeAlphabet = customAlphabet("ABCDEFGHJKLMNPQRSTUVWXYZ23456789", 6);
export const MAX_PLAYERS_PER_ROOM = 4;

export type ClientConn = {
  socket: WebSocket;
  playerId: string;
  playerName: string;
  roomCode: string | null;
};

export type Room = {
  code: string;
  createdAt: number;
  state: import("./types.js").GameState;
  clients: Map<WebSocket, ClientConn>;
};

const rooms = new Map<string, Room>();

function pruneExpired(now: number): void {
  for (const [code, room] of rooms) {
    if (now - room.createdAt > ROOM_TTL_MS && room.clients.size === 0) {
      rooms.delete(code);
    }
  }
}

export function createRoom(now: number): Room {
  pruneExpired(now);
  let code = codeAlphabet();
  while (rooms.has(code)) code = codeAlphabet();
  const room: Room = {
    code,
    createdAt: now,
    state: createInitialGameState(now),
    clients: new Map(),
  };
  rooms.set(code, room);
  return room;
}

export function getRoom(code: string): Room | undefined {
  return rooms.get(code.toUpperCase());
}

function broadcast(room: Room, message: ServerMessage): void {
  const payload = JSON.stringify(message);
  for (const { socket } of room.clients.values()) {
    if (socket.readyState === 1) socket.send(payload);
  }
}

function playersInRoom(room: Room): PlayerInfo[] {
  const out: PlayerInfo[] = [];
  for (const c of room.clients.values()) {
    out.push({ id: c.playerId, name: c.playerName });
  }
  return out;
}

export function sendSnapshotToSocket(
  room: Room,
  socket: WebSocket,
  now: number,
): void {
  checkTimeout(room.state, now);
  const snap = buildSnapshot(room.state, playersInRoom(room), now);
  const msg: ServerMessage = { type: "snapshot", snapshot: snap };
  if (socket.readyState === 1) socket.send(JSON.stringify(msg));
}

export function snapshotForRoom(room: Room, now: number) {
  checkTimeout(room.state, now);
  return buildSnapshot(room.state, playersInRoom(room), now);
}

function handlePuzzle(room: Room, target: string, playerName: string, now: number): void {
  const { state } = room;
  const p = state.puzzles;
  const line = `[${playerName}]`;
  switch (target) {
    case "noc_briefing":
      p.nocBriefingViewed = true;
      appendTerminal(
        state,
        `${line} NOC briefing: Customer-visible failures concentrated in Checkout → Payments path. Error budget burning.`,
      );
      break;
    case "server_runbook":
      p.serverRunbookRead = true;
      appendTerminal(
        state,
        `${line} Runbook scrap: “USE for resources; if CPU saturated but latency still bad, it’s likely dependency / config — check logs and traces.”`,
      );
      break;
    case "dev_whiteboard":
      p.devWhiteboardRead = true;
      appendTerminal(
        state,
        `${line} Whiteboard: Deploy ${BAD_VERSION} promoted 09:14Z — bundled payments risk-scorer strict mode. (Photo taken)`,
      );
      break;
    case "dev_monitors":
      appendTerminal(
        state,
        `${line} Engineering monitors: pipeline green; golden signals red on payments edge — trust production SLOs over CI.`,
      );
      break;
    case "oncall_binder":
      p.oncallBinderRead = true;
      appendTerminal(
        state,
        `${line} Oncall binder: Alert tuning note — “Paging on symptom spikes is fine; don’t page on retries alone — correlate first.”`,
      );
      break;
    case "oncall_laptop":
      appendTerminal(
        state,
        `${line} Laptop: paging storm filtered — three correlated graphs firing, not three separate incidents.`,
      );
      break;
    case "bridge_screen":
      p.bridgeScreenRead = true;
      appendTerminal(
        state,
        `${line} War-room screen: CSAT widget dropping; exec asks for ETA to restore “green path checkout”.`,
      );
      break;
    case "bridge_notes":
      appendTerminal(
        state,
        `${line} Scribbled on the pad: “Tell customers what broke and when it’s safe — honesty preserves trust.”`,
      );
      break;
    case "server_rack":
      appendTerminal(
        state,
        `${line} Rack readout: power and thermals nominal — saturation smells like software + dependency waits.`,
      );
      break;
    case "lab_poster":
      p.labPosterRead = true;
      appendTerminal(
        state,
        `${line} Poster: “Automate safe rollbacks; toil is a reliability risk.”`,
      );
      break;
    default:
      appendTerminal(state, `${line} Nothing new here.`);
  }
  checkTimeout(state, now);
  broadcast(room, {
    type: "snapshot",
    snapshot: buildSnapshot(room.state, playersInRoom(room), now),
  });
}

export function tryJoinRoom(
  socket: WebSocket,
  roomCode: string,
  playerName: string,
  playerId: string,
  now: number,
): { ok: true; room: Room } | { ok: false; message: string } {
  const room = getRoom(roomCode);
  if (!room) return { ok: false, message: "Room not found. Check the code." };
  if (room.clients.size >= MAX_PLAYERS_PER_ROOM) {
    return { ok: false, message: "Room is full (max 4 operators)." };
  }
  const conn: ClientConn = { socket, playerId, playerName, roomCode: room.code };
  room.clients.set(socket, conn);
  sendSnapshotToSocket(room, socket, now);
  broadcast(room, {
    type: "snapshot",
    snapshot: buildSnapshot(room.state, playersInRoom(room), now),
  });
  return { ok: true, room };
}

export function handleClientMessage(
  socket: WebSocket,
  raw: string,
  getConn: () => ClientConn | undefined,
  now: number,
): void {
  let msg: ClientMessage;
  try {
    msg = JSON.parse(raw) as ClientMessage;
  } catch {
    return;
  }
  const conn = getConn();
  if (!conn?.roomCode) {
    if (msg.type === "join") {
      // handled in index before room attached
      return;
    }
    return;
  }
  const room = getRoom(conn.roomCode);
  if (!room) return;

  if (msg.type === "request_snapshot") {
    sendSnapshotToSocket(room, socket, now);
    return;
  }

  if (msg.type === "terminal") {
    const trimmed = msg.command.trim().toLowerCase();
    const isOpen = trimmed.startsWith("open ");
    runTerminalCommand(room.state, msg.command, conn.playerName);
    if (!isOpen) room.state.openUiHint = "none";
    checkTimeout(room.state, now);
    broadcast(room, {
      type: "snapshot",
      snapshot: buildSnapshot(room.state, playersInRoom(room), now),
    });
    return;
  }

  if (msg.type === "puzzle" && msg.action === "interact") {
    handlePuzzle(room, msg.target, conn.playerName, now);
    return;
  }

  if (msg.type === "solve_fact_gate") {
    const r = trySolveFactGate(
      room.state,
      msg.factId,
      msg.roomSlug,
      msg.answer,
      conn.playerName,
    );
    if (!r.ok) {
      appendTerminal(
        room.state,
        `[${conn.playerName}] ${r.message}`,
      );
    }
    checkTimeout(room.state, now);
    broadcast(room, {
      type: "snapshot",
      snapshot: buildSnapshot(room.state, playersInRoom(room), now),
    });
    return;
  }

  if (msg.type === "log_fact") {
    tryLogFact(room.state, msg.factId, msg.roomSlug, conn.playerName);
    checkTimeout(room.state, now);
    broadcast(room, {
      type: "snapshot",
      snapshot: buildSnapshot(room.state, playersInRoom(room), now),
    });
    return;
  }

  if (msg.type === "ui") {
    room.state.openUiHint = msg.open;
    broadcast(room, {
      type: "snapshot",
      snapshot: buildSnapshot(room.state, playersInRoom(room), now),
    });
    return;
  }

  if (msg.type === "prom_query") {
    const metrics = buildSnapshot(room.state, playersInRoom(room), now).metrics;
    const { text, series } = evaluatePromQuery(msg.query, metrics, now);
    const out: ServerMessage = {
      type: "prom_result",
      query: msg.query,
      requestId: msg.requestId,
      result: text,
      series,
    };
    if (socket.readyState === 1) socket.send(JSON.stringify(out));
    return;
  }
}

export function disconnectClient(socket: WebSocket, getConn: () => ClientConn | undefined): void {
  const conn = getConn();
  if (!conn?.roomCode) return;
  const room = getRoom(conn.roomCode);
  if (!room) return;
  room.clients.delete(socket);
  broadcast(room, {
    type: "snapshot",
    snapshot: buildSnapshot(room.state, playersInRoom(room), Date.now()),
  });
}

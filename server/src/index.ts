import cors from "@fastify/cors";
import Fastify from "fastify";
import websocket from "@fastify/websocket";
import { randomUUID } from "node:crypto";
import {
  createRoom,
  disconnectClient,
  getRoom,
  handleClientMessage,
  MAX_PLAYERS_PER_ROOM,
  tryJoinRoom,
} from "./roomStore.js";
import type { ClientConn } from "./roomStore.js";
import type { WebSocket } from "ws";

const fastify = Fastify({ logger: true });

await fastify.register(cors, { origin: true });
await fastify.register(websocket);

fastify.get("/health", async () => ({ ok: true }));

fastify.post("/api/rooms", async (_req, reply) => {
  const room = createRoom(Date.now());
  return reply.send({ roomCode: room.code, maxPlayers: MAX_PLAYERS_PER_ROOM });
});

fastify.get("/api/rooms/:code", async (req, reply) => {
  const code = (req.params as { code: string }).code.toUpperCase();
  const room = getRoom(code);
  if (!room) return reply.code(404).send({ error: "not_found" });
  return reply.send({
    roomCode: room.code,
    players: room.clients.size,
    maxPlayers: MAX_PLAYERS_PER_ROOM,
  });
});

const socketAttachment = new WeakMap<WebSocket, ClientConn>();

fastify.get("/ws", { websocket: true }, (socketRaw, req) => {
  const socket = socketRaw as WebSocket;
  const conn: ClientConn = {
    socket,
    playerId: randomUUID(),
    playerName: "Operator",
    roomCode: null,
  };
  socketAttachment.set(socket, conn);

  socket.on("message", (buf) => {
    const now = Date.now();
    const text = buf.toString();
    let msg: { type?: string };
    try {
      msg = JSON.parse(text) as { type?: string };
    } catch {
      return;
    }

    if (msg.type === "join") {
      const body = JSON.parse(text) as {
        type: "join";
        roomCode: string;
        playerName?: string;
      };
      const name = (body.playerName || "Operator").slice(0, 24);
      conn.playerName = name;
      const result = tryJoinRoom(
        socket,
        body.roomCode,
        name,
        conn.playerId,
        now,
      );
      if (!result.ok) {
        socket.send(JSON.stringify({ type: "error", message: result.message }));
        return;
      }
      conn.roomCode = result.room.code;
      return;
    }

    handleClientMessage(socket, text, () => socketAttachment.get(socket), now);
  });

  socket.on("close", () => {
    disconnectClient(socket, () => socketAttachment.get(socket));
    socketAttachment.delete(socket);
  });

  // Silence unused in some typings
  void req;
});

const port = Number(process.env.PORT) || 3001;
const host = process.env.HOST || "0.0.0.0";

try {
  await fastify.listen({ port, host });
  fastify.log.info(`SRE escape room server listening on ${host}:${port}`);
} catch (err) {
  fastify.log.error(err);
  process.exit(1);
}

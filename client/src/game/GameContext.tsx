import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { PublicSnapshot, ServerMessage } from "../types";

function wsUrl(): string {
  if (import.meta.env.VITE_WS_URL) return import.meta.env.VITE_WS_URL;
  // In dev, use the Vite dev server host and `/ws` proxy so port 5173/5174 matches the page
  // (game server must still run on :3001 for the proxy to forward).
  if (import.meta.env.DEV) {
    const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
    return `${proto}//${window.location.host}/ws`;
  }
  const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
  return `${proto}//${window.location.hostname}:3001/ws`;
}

function apiBase(): string {
  if (import.meta.env.VITE_API_URL) return import.meta.env.VITE_API_URL;
  if (import.meta.env.DEV) return "";
  return `http://${window.location.hostname}:3001`;
}

export async function apiCreateRoom(): Promise<{ roomCode: string }> {
  const r = await fetch(`${apiBase()}/api/rooms`, { method: "POST" });
  if (!r.ok) throw new Error("Failed to create room");
  return r.json() as Promise<{ roomCode: string }>;
}

type PromResult = {
  result: string;
  series?: { labels: Record<string, string>; points: [number, number][] }[];
};

type GameCtx = {
  snapshot: PublicSnapshot | null;
  connected: boolean;
  lastError: string | null;
  connect: (roomCode: string, displayName: string) => void;
  disconnect: () => void;
  sendTerminal: (command: string) => void;
  interact: (target: string) => void;
  logFact: (factId: string, roomSlug: string) => void;
  solveFactGate: (factId: string, roomSlug: string, answer: string) => void;
  setDashboard: (open: "grafana" | "prometheus" | "console" | "none") => void;
  requestPromQuery: (query: string) => Promise<PromResult | null>;
  requestSnapshot: () => void;
  roomCode: string | null;
  playerName: string | null;
};

const Ctx = createContext<GameCtx | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [snapshot, setSnapshot] = useState<PublicSnapshot | null>(null);
  const [connected, setConnected] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);
  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [playerName, setPlayerName] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const sessionRef = useRef<{ roomCode: string; playerName: string } | null>(
    null,
  );
  const promResolvers = useRef(
    new Map<string, (msg: PromResult | null) => void>(),
  );
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const connectSocketRef = useRef<() => void>(() => {});

  const connectSocket = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;
    wsRef.current?.close();
    const ws = new WebSocket(wsUrl());
    wsRef.current = ws;

    ws.onmessage = (ev) => {
      let msg: ServerMessage;
      try {
        msg = JSON.parse(ev.data as string) as ServerMessage;
      } catch {
        return;
      }
      if (msg.type === "snapshot") {
        setSnapshot(msg.snapshot);
        setLastError(null);
      } else if (msg.type === "error") {
        setLastError(msg.message);
      } else if (msg.type === "prom_result") {
        const fn = promResolvers.current.get(msg.requestId);
        if (fn) {
          promResolvers.current.delete(msg.requestId);
          fn({ result: msg.result, series: msg.series });
        }
      }
    };

    ws.onopen = () => {
      setConnected(true);
      const s = sessionRef.current;
      if (s) {
        ws.send(
          JSON.stringify({
            type: "join",
            roomCode: s.roomCode,
            playerName: s.playerName,
          }),
        );
      }
    };

    ws.onclose = () => {
      setConnected(false);
      if (!sessionRef.current) return;
      if (reconnectTimer.current) return;
      reconnectTimer.current = setTimeout(() => {
        reconnectTimer.current = null;
        if (sessionRef.current) connectSocketRef.current();
      }, 1600);
    };
  }, []);

  connectSocketRef.current = connectSocket;

  const connect = useCallback(
    (code: string, displayName: string) => {
      if (reconnectTimer.current) {
        clearTimeout(reconnectTimer.current);
        reconnectTimer.current = null;
      }
      const pname = displayName.trim() || "Operator";
      setRoomCode(code.toUpperCase());
      setPlayerName(pname);
      sessionRef.current = {
        roomCode: code.toUpperCase(),
        playerName: pname,
      };
      setLastError(null);
      connectSocket();
    },
    [connectSocket],
  );

  const disconnect = useCallback(() => {
    sessionRef.current = null;
    if (reconnectTimer.current) {
      clearTimeout(reconnectTimer.current);
      reconnectTimer.current = null;
    }
    wsRef.current?.close();
    wsRef.current = null;
    setConnected(false);
    setSnapshot(null);
    setRoomCode(null);
    setPlayerName(null);
    promResolvers.current.clear();
  }, []);

  useEffect(
    () => () => {
      sessionRef.current = null;
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
      wsRef.current?.close();
    },
    [],
  );

  const sendTerminal = useCallback((command: string) => {
    wsRef.current?.send(JSON.stringify({ type: "terminal", command }));
  }, []);

  const interact = useCallback((target: string) => {
    wsRef.current?.send(
      JSON.stringify({ type: "puzzle", action: "interact", target }),
    );
  }, []);

  const logFact = useCallback((factId: string, roomSlug: string) => {
    wsRef.current?.send(
      JSON.stringify({ type: "log_fact", factId, roomSlug }),
    );
  }, []);

  const solveFactGate = useCallback(
    (factId: string, roomSlug: string, answer: string) => {
      wsRef.current?.send(
        JSON.stringify({
          type: "solve_fact_gate",
          factId,
          roomSlug,
          answer,
        }),
      );
    },
    [],
  );

  const setDashboard = useCallback(
    (open: "grafana" | "prometheus" | "console" | "none") => {
      wsRef.current?.send(JSON.stringify({ type: "ui", open }));
    },
    [],
  );

  const requestSnapshot = useCallback(() => {
    wsRef.current?.send(JSON.stringify({ type: "request_snapshot" }));
  }, []);

  const requestPromQuery = useCallback(async (query: string) => {
    return new Promise<PromResult | null>((resolve) => {
      const ws = wsRef.current;
      if (!ws || ws.readyState !== WebSocket.OPEN) {
        resolve(null);
        return;
      }
      const requestId = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
      promResolvers.current.set(requestId, resolve);
      ws.send(JSON.stringify({ type: "prom_query", query, requestId }));
      window.setTimeout(() => {
        if (!promResolvers.current.has(requestId)) return;
        promResolvers.current.delete(requestId);
        resolve(null);
      }, 8000);
    });
  }, []);

  const value = useMemo(
    () => ({
      snapshot,
      connected,
      lastError,
      connect,
      disconnect,
      sendTerminal,
      interact,
      logFact,
      solveFactGate,
      setDashboard,
      requestPromQuery,
      requestSnapshot,
      roomCode,
      playerName,
    }),
    [
      snapshot,
      connected,
      lastError,
      connect,
      disconnect,
      sendTerminal,
      interact,
      logFact,
      solveFactGate,
      setDashboard,
      requestPromQuery,
      requestSnapshot,
      roomCode,
      playerName,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useGame(): GameCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error("useGame requires GameProvider");
  return c;
}

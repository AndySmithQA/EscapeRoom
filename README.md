# Northwind Reliability — SRE escape room

Web escape room for up to **four operators** in the same **room code**. Explore six on-call environments, read simulated Grafana/Prometheus-style dashboards, and use a **shared terminal** to mitigate a fictional outage grounded in SRE practice (SLOs, golden signals, change correlation, customer impact).

## Run locally

```bash
npm install
npm run dev
```

- **UI:** [http://127.0.0.1:5173](http://127.0.0.1:5173) (Vite; if 5173 is busy, Vite may use **5174** — use the URL printed in the terminal)
- **API + WebSocket:** [http://127.0.0.1:3001](http://127.0.0.1:3001) (Fastify — must be running; in dev, `/api` and `/ws` are also proxied from Vite so the game uses the same host as the page)

### `WebSocket … localhost:5174 … ERR_CONNECTION_REFUSED`

A line like `client:1035 WebSocket connection to 'ws://localhost:5174/' failed` comes from **Vite’s hot-reload client**, not from the game socket. It means **nothing is listening on that port** — usually the Vite dev process stopped or you’re on an old tab URL. Fix: from the repo root run `npm run dev`, wait for both “server” and “client” to start, then open the exact **Local** URL Vite prints (5173 or 5174). If the game can’t connect to the room, ensure the **Fastify** side is up on port **3001** (the root script starts it automatically).

One operator chooses **Create room** and shares the six-character code. Everyone enters the same code and a **call sign** before **Join room** (or use the pre-filled code if opened via invite link).

## Play flow (minimal spoilers)

1. Start from the **NOC** map: customer satisfaction and regional health update from live server state.
2. Gather clues in the **server room**, **dev office**, **on-call** desk, and **bridge** — hotspots log to the **shared ops feed**.
3. Open **Metrics ▶** or run `open grafana` / `open prometheus` in the terminal **(G** is a shortcut for Grafana).
4. Correlate **logs** and whitelisted **Prometheus** queries with the **rollback** policy: documented culprit release required.
5. **Win:** roll back to the last known-good version before the SLO timer hits **game over**.

## Production-style hosting

Deploy the **server** where **WebSockets** are supported (VPS, Fly.io, Railway, etc.). Set `VITE_WS_URL` and `VITE_API_URL` when **building** the client so the browser targets your API origin — for example:

```bash
set VITE_WS_URL=wss://your-host/ws
set VITE_API_URL=https://your-host
npm run build -w client
```

Serve the contents of `client/dist` as static files (CDN, object storage, or the same Fastify app with `@fastify/static`).

## Scripts

| Command        | Description                              |
| -------------- | ---------------------------------------- |
| `npm run dev`  | Server + client with hot reload          |
| `npm run build`| Build client and compile server to `dist`|
| `npm start`    | Run compiled server (`server/dist`)      |

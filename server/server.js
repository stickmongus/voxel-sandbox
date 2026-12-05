const fs = require("fs");
const path = require("path");
const http = require("http");
const { WebSocketServer } = require("ws");

const PORT = Number(process.env.PORT || 8080);
const DATA_FILE = path.join(process.env.DATA_DIR || __dirname, "world-data.json");
const DEFAULT_SEED = Number(process.env.WORLD_SEED || 1001);

let world = {
  seed: DEFAULT_SEED,
  worldVersion: 23,
  edits: {},
  netherEdits: {},
  chests: {},
  signs: {},
  worldTime: 0.15,
  dayCount: 1,
  pvpEnabled: false
};

function loadWorld() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
      if (parsed && typeof parsed.seed === "number") {
        world = { ...world, ...parsed };
      }
      console.log(`[Server] Loaded world seed=${world.seed}, edits=${Object.keys(world.edits).length}`);
    }
  } catch (err) {
    console.error("[Server] Failed to load world-data.json:", err.message);
  }
}

let dirty = false;
function saveWorld() {
  if (!dirty) return;
  dirty = false;
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(world));
  } catch (err) {
    console.error("[Server] Failed to save world:", err.message);
  }
}

loadWorld();

const server = http.createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: true, players: clients.size, seed: world.seed, day: world.dayCount }));
    return;
  }
  res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Voxel Survival v23.0 24/7 WebSocket Server is running.\n");
});

const wss = new WebSocketServer({ server });
const clients = new Map(); // ws -> { id, name, color, pos, yaw, pitch, held }
const lockedChests = new Map(); // key -> { peerId, name }

function broadcast(msg, exceptWs = null) {
  const payload = JSON.stringify(msg);
  for (const ws of clients.keys()) {
    if (ws !== exceptWs && ws.readyState === 1) {
      ws.send(payload);
    }
  }
}

function sendJson(ws, msg) {
  if (ws.readyState === 1) ws.send(JSON.stringify(msg));
}

wss.on("connection", (ws) => {
  ws.on("message", (raw) => {
    let msg;
    try { msg = JSON.parse(raw.toString()); } catch { return; }
    if (!msg || typeof msg !== "object") return;

    switch (msg.type) {
      case "hello": {
        const info = {
          id: String(msg.id || `p-${Date.now()}`).slice(0, 48),
          name: String(msg.name || "Player").slice(0, 16),
          color: String(msg.color || "#38bdf8"),
          pos: [0, 42, 0],
          yaw: 0,
          pitch: 0,
          held: null
        };
        clients.set(ws, info);

        // Send existing players
        for (const [otherWs, other] of clients.entries()) {
          if (otherWs !== ws) {
            sendJson(ws, {
              type: "player_join",
              id: other.id,
              name: other.name,
              color: other.color,
              pos: other.pos,
              yaw: other.yaw,
              pitch: other.pitch,
              held: other.held
            });
          }
        }

        // Stream world sync in batches of 400 edits
        const editEntries = Object.entries(world.edits);
        sendJson(ws, {
          type: "world_sync",
          data: {
            seed: world.seed,
            worldVersion: 23,
            edits: editEntries.slice(0, 400),
            netherEdits: Object.entries(world.netherEdits || {}),
            chests: world.chests,
            signs: world.signs,
            worldTime: world.worldTime,
            dayCount: world.dayCount
          }
        });
        for (let i = 400; i < editEntries.length; i += 400) {
          const batch = editEntries.slice(i, i + 400);
          setTimeout(() => sendJson(ws, { type: "edits_chunk", edits: batch, dimension: "overworld" }), Math.floor(i / 400) * 20);
        }
        sendJson(ws, { type: "pvp_toggle", enabled: world.pvpEnabled });

        broadcast({
          type: "player_join",
          id: info.id,
          name: info.name,
          color: info.color,
          pos: info.pos,
          yaw: 0,
          pitch: 0
        }, ws);
        broadcast({ type: "chat", name: "시스템", text: `${info.name} 님이 서버에 입장했습니다.` }, ws);
        break;
      }
      case "block_add": {
        const key = `${Math.round(msg.x)},${Math.round(msg.y)},${Math.round(msg.z)}`;
        world.edits[key] = msg.blockType;
        dirty = true;
        broadcast(msg, ws);
        break;
      }
      case "block_remove": {
        const key = `${Math.round(msg.x)},${Math.round(msg.y)},${Math.round(msg.z)}`;
        world.edits[key] = null;
        delete world.chests[key];
        delete world.signs[key];
        dirty = true;
        broadcast(msg, ws);
        break;
      }
      case "chest_sync": {
        if (typeof msg.key === "string" && Array.isArray(msg.slots)) {
          world.chests[msg.key] = msg.slots.slice(0, 18);
          dirty = true;
          broadcast(msg, ws);
        }
        break;
      }
      case "chest_lock": {
        if (msg.locked) lockedChests.set(msg.key, { peerId: msg.peerId, name: msg.name });
        else lockedChests.delete(msg.key);
        broadcast(msg, ws);
        break;
      }
      case "pvp_toggle": {
        world.pvpEnabled = Boolean(msg.enabled);
        dirty = true;
        broadcast(msg);
        break;
      }
      case "player_state": {
        const info = clients.get(ws);
        if (info) {
          info.pos = [msg.x, msg.y, msg.z];
          info.yaw = msg.yaw;
          info.pitch = msg.pitch;
          info.held = msg.held || null;
        }
        broadcast(msg, ws);
        break;
      }
      case "player_hit":
      case "tnt_ignite":
      case "item_drop":
      case "item_pickup":
      case "chat": {
        broadcast(msg, ws);
        break;
      }
      case "time_sync": {
        if (typeof msg.worldTime === "number") world.worldTime = msg.worldTime;
        if (typeof msg.dayCount === "number") world.dayCount = msg.dayCount;
        broadcast(msg, ws);
        break;
      }
    }
  });

  ws.on("close", () => {
    const info = clients.get(ws);
    clients.delete(ws);
    if (info) {
      for (const [k, v] of lockedChests.entries()) {
        if (v.peerId === info.id) {
          lockedChests.delete(k);
          broadcast({ type: "chest_lock", key: k, locked: false, peerId: info.id });
        }
      }
      broadcast({ type: "player_leave", id: info.id });
    }
  });
});

// Advance authoritative world time every 2s when players are online
setInterval(() => {
  if (clients.size === 0) return;
  world.worldTime += 2 / 150;
  if (world.worldTime >= 1) {
    world.worldTime -= 1;
    world.dayCount++;
  }
  dirty = true;
  broadcast({ type: "time_sync", worldTime: Number(world.worldTime.toFixed(4)), dayCount: world.dayCount });
}, 2000);

setInterval(saveWorld, 15000);
process.on("SIGINT", () => { saveWorld(); process.exit(0); });
process.on("SIGTERM", () => { saveWorld(); process.exit(0); });

server.listen(PORT, "0.0.0.0", () => {
  console.log(`[Voxel Survival Server] Listening on port ${PORT} (seed=${world.seed})`);
});

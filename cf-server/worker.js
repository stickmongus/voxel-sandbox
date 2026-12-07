import { DurableObject } from "cloudflare:workers";

const TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const TIME_TICK_MS = 10_000;
const MAX_MSG_BYTES = 65_536;
const MAX_HTTP_BODY_BYTES = 65_536;
const PBKDF2_ITERATIONS = 100_000;

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...CORS_HEADERS,
    },
  });
}

function bytesToHex(bytes) {
  let out = "";
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, "0");
  }
  return out;
}

function hexToBytes(hex) {
  if (typeof hex !== "string" || hex.length % 2 !== 0) return new Uint8Array(0);
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16) || 0;
  }
  return out;
}

function randomHex(byteLen) {
  const arr = new Uint8Array(byteLen);
  crypto.getRandomValues(arr);
  return bytesToHex(arr);
}

function constantTimeEqual(a, b) {
  const enc = new TextEncoder();
  const ba = typeof a === "string" ? enc.encode(a) : a;
  const bb = typeof b === "string" ? enc.encode(b) : b;
  if (ba.length !== bb.length) return false;
  if (typeof crypto.subtle?.timingSafeEqual === "function") {
    return crypto.subtle.timingSafeEqual(ba, bb);
  }
  let diff = 0;
  for (let i = 0; i < ba.length; i++) diff |= ba[i] ^ bb[i];
  return diff === 0;
}

async function hashPassword(password, saltHex) {
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(String(password)),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt: hexToBytes(saltHex),
      iterations: PBKDF2_ITERATIONS,
    },
    keyMaterial,
    256
  );
  return bytesToHex(new Uint8Array(bits));
}

function isValidUsername(name) {
  return typeof name === "string" && /^[a-zA-Z0-9가-힣_-]{2,16}$/.test(name.trim());
}

async function readJsonBody(request) {
  const text = await request.text();
  if (text.length > MAX_HTTP_BODY_BYTES) return null;
  try {
    return JSON.parse(text || "{}");
  } catch {
    return null;
  }
}

export class VoxelWorldDO extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.lockedChests = new Map();
    this.ctx.blockConcurrencyWhile(async () => {
      this._initSchema();
      await this._ensureAdminSeed();
    });
  }

  _getAdminUsers() {
    return new Set(
      String(this.env.ADMIN_USERS || "")
        .split(",")
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean)
    );
  }

  _initSchema() {
    const sql = this.ctx.storage.sql;
    sql.exec(`
      CREATE TABLE IF NOT EXISTS meta (
        k TEXT PRIMARY KEY,
        v TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS edits (
        dim TEXT NOT NULL,
        k TEXT NOT NULL,
        v TEXT,
        PRIMARY KEY (dim, k)
      );
      CREATE TABLE IF NOT EXISTS chests (
        k TEXT PRIMARY KEY,
        slots TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS signs (
        k TEXT PRIMARY KEY,
        text TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS bans (
        account_key TEXT PRIMARY KEY,
        reason TEXT NOT NULL,
        by_user TEXT NOT NULL,
        at INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS users (
        account_key TEXT PRIMARY KEY,
        username TEXT NOT NULL,
        salt TEXT NOT NULL,
        hash TEXT NOT NULL,
        role TEXT NOT NULL,
        player_data TEXT,
        created_at INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS sessions (
        token TEXT PRIMARY KEY,
        account_key TEXT NOT NULL,
        expires_at INTEGER NOT NULL
      );
    `);

    const defaultSeed = Number(this.env.WORLD_SEED || 1001);
    sql.exec("INSERT OR IGNORE INTO meta (k, v) VALUES ('seed', ?)", String(defaultSeed));
    sql.exec("INSERT OR IGNORE INTO meta (k, v) VALUES ('worldTime', '0.15')");
    sql.exec("INSERT OR IGNORE INTO meta (k, v) VALUES ('dayCount', '1')");
    sql.exec("INSERT OR IGNORE INTO meta (k, v) VALUES ('pvpEnabled', '0')");
  }

  async _ensureAdminSeed() {
    const adminUsers = this._getAdminUsers();
    const adminPw = String(this.env.ADMIN_PASSWORD || "").trim();
    const sql = this.ctx.storage.sql;
    for (const key of adminUsers) {
      sql.exec("UPDATE users SET role = 'admin' WHERE account_key = ?", key);
    }
    if (adminPw && adminUsers.size > 0) {
      const primary = Array.from(adminUsers)[0];
      const existing = sql
        .exec("SELECT account_key FROM users WHERE account_key = ?", primary)
        .toArray();
      if (existing.length === 0) {
        const salt = randomHex(16);
        const hash = await hashPassword(adminPw, salt);
        sql.exec(
          "INSERT INTO users (account_key, username, salt, hash, role, player_data, created_at) VALUES (?, ?, ?, ?, 'admin', NULL, ?)",
          primary,
          primary,
          salt,
          hash,
          Date.now()
        );
      }
    }
  }

  _getMeta() {
    const rows = this.ctx.storage.sql.exec("SELECT k, v FROM meta").toArray();
    const map = {};
    for (const r of rows) map[r.k] = r.v;
    return {
      seed: Number(map.seed || this.env.WORLD_SEED || 1001),
      worldTime: Number(map.worldTime || 0.15),
      dayCount: Number(map.dayCount || 1),
      pvpEnabled: map.pvpEnabled === "1",
    };
  }

  _setMeta(k, v) {
    this.ctx.storage.sql.exec("INSERT OR REPLACE INTO meta (k, v) VALUES (?, ?)", k, String(v));
  }

  _getBan(accountKey) {
    const rows = this.ctx.storage.sql
      .exec("SELECT reason, by_user, at FROM bans WHERE account_key = ?", accountKey)
      .toArray();
    return rows[0] || null;
  }

  _getUser(accountKey) {
    const rows = this.ctx.storage.sql
      .exec("SELECT account_key, username, salt, hash, role, player_data FROM users WHERE account_key = ?", accountKey)
      .toArray();
    return rows[0] || null;
  }

  _createSession(accountKey) {
    const token = randomHex(32);
    const expiresAt = Date.now() + TOKEN_TTL_MS;
    this.ctx.storage.sql.exec(
      "INSERT INTO sessions (token, account_key, expires_at) VALUES (?, ?, ?)",
      token,
      accountKey,
      expiresAt
    );
    return token;
  }

  _getSessionUser(token) {
    if (!token || typeof token !== "string") return null;
    const sql = this.ctx.storage.sql;
    const rows = sql
      .exec("SELECT account_key, expires_at FROM sessions WHERE token = ?", token)
      .toArray();
    const sess = rows[0];
    if (!sess) return null;
    if (sess.expires_at < Date.now()) {
      sql.exec("DELETE FROM sessions WHERE token = ?", token);
      return null;
    }
    const user = this._getUser(sess.account_key);
    if (!user) return null;
    const adminUsers = this._getAdminUsers();
    if (adminUsers.has(user.account_key) && user.role !== "admin") {
      sql.exec("UPDATE users SET role = 'admin' WHERE account_key = ?", user.account_key);
      user.role = "admin";
    }
    return user;
  }

  _getOnlineClients() {
    const sockets = this.ctx.getWebSockets();
    const list = [];
    for (const ws of sockets) {
      let info = null;
      try {
        info = ws.deserializeAttachment();
      } catch {
        info = null;
      }
      if (info && info.joined) list.push({ ws, info });
    }
    return list;
  }

  _getOnlineRoster() {
    return this._getOnlineClients().map(({ info }) => ({
      id: info.id,
      name: info.name,
      role: info.role || "player",
    }));
  }

  _sendJson(ws, msg) {
    try {
      ws.send(JSON.stringify(msg));
    } catch {
      // ignore closed socket
    }
  }

  _broadcast(msg, exceptWs = null) {
    const payload = JSON.stringify(msg);
    for (const { ws } of this._getOnlineClients()) {
      if (ws !== exceptWs) {
        try {
          ws.send(payload);
        } catch {
          // ignore closed socket
        }
      }
    }
  }

  _findClientByName(name) {
    const target = String(name || "").trim().toLowerCase();
    if (!target) return null;
    for (const entry of this._getOnlineClients()) {
      if (
        entry.info.name.toLowerCase() === target ||
        (entry.info.accountKey && entry.info.accountKey === target)
      ) {
        return entry;
      }
    }
    return null;
  }

  async _ensureTimeAlarm() {
    const existing = await this.ctx.storage.getAlarm();
    if (!existing) {
      await this.ctx.storage.setAlarm(Date.now() + TIME_TICK_MS);
    }
  }

  async alarm() {
    const clients = this._getOnlineClients();
    if (clients.length === 0) return;
    const meta = this._getMeta();
    let worldTime = meta.worldTime + (TIME_TICK_MS / 1000) / 150;
    let dayCount = meta.dayCount;
    if (worldTime >= 1) {
      worldTime -= 1;
      dayCount += 1;
    }
    this._setMeta("worldTime", worldTime.toFixed(4));
    this._setMeta("dayCount", dayCount);
    this._broadcast({
      type: "time_sync",
      worldTime: Number(worldTime.toFixed(4)),
      dayCount,
    });
    await this.ctx.storage.setAlarm(Date.now() + TIME_TICK_MS);
  }

  async fetch(request) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    const upgradeHeader = request.headers.get("Upgrade");
    if (upgradeHeader && upgradeHeader.toLowerCase() === "websocket") {
      const pair = new WebSocketPair();
      const [client, server] = Object.values(pair);
      this.ctx.acceptWebSocket(server);
      server.serializeAttachment({ joined: false });
      return new Response(null, { status: 101, webSocket: client });
    }

    if (request.method === "GET" && (url.pathname === "/health" || url.pathname === "/")) {
      const meta = this._getMeta();
      const editCount = this.ctx.storage.sql
        .exec("SELECT COUNT(*) AS cnt FROM edits")
        .one().cnt;
      const players = this._getOnlineClients().length;
      return jsonResponse({
        ok: true,
        server: "Voxel Survival Official 24/7 Server",
        version: "23.2",
        players,
        seed: meta.seed,
        worldTime: meta.worldTime,
        dayCount: meta.dayCount,
        pvpEnabled: meta.pvpEnabled,
        edits: editCount,
      });
    }

    if (request.method === "POST" && url.pathname === "/api/register") {
      const body = await readJsonBody(request);
      if (!body) return jsonResponse({ ok: false, error: "요청 형식이 올바르지 않습니다." }, 400);
      const username = String(body.username || "").trim();
      const password = String(body.password || "");
      if (!isValidUsername(username)) {
        return jsonResponse(
          { ok: false, error: "아이디는 2~16자의 영문, 숫자, 한글, _, - 만 사용할 수 있습니다." },
          400
        );
      }
      if (password.length < 4 || password.length > 64) {
        return jsonResponse({ ok: false, error: "비밀번호는 4~64자 사이로 입력해 주세요." }, 400);
      }
      const key = username.toLowerCase();
      const ban = this._getBan(key);
      if (ban) {
        return jsonResponse({ ok: false, error: `차단된 계정입니다: ${ban.reason}` }, 403);
      }
      if (this._getUser(key)) {
        return jsonResponse({ ok: false, error: "이미 사용 중인 아이디입니다. 로그인을 시도해 주세요." }, 409);
      }
      const adminUsers = this._getAdminUsers();
      const adminSecret = String(this.env.ADMIN_SECRET || "").trim();
      const isAdmin = adminUsers.has(key);
      if (isAdmin && adminSecret && !constantTimeEqual(String(body.adminSecret || ""), adminSecret)) {
        return jsonResponse(
          { ok: false, error: "예약된 관리자 아이디입니다. 서버 관리자에게 문의해 주세요." },
          403
        );
      }
      const salt = randomHex(16);
      const hash = await hashPassword(password, salt);
      const role = isAdmin ? "admin" : "player";
      this.ctx.storage.sql.exec(
        "INSERT INTO users (account_key, username, salt, hash, role, player_data, created_at) VALUES (?, ?, ?, ?, ?, NULL, ?)",
        key,
        username,
        salt,
        hash,
        role,
        Date.now()
      );
      const token = this._createSession(key);
      return jsonResponse({ ok: true, token, user: { username, role } }, 201);
    }

    if (request.method === "POST" && url.pathname === "/api/login") {
      const body = await readJsonBody(request);
      if (!body) return jsonResponse({ ok: false, error: "요청 형식이 올바르지 않습니다." }, 400);
      const username = String(body.username || "").trim();
      const password = String(body.password || "");
      const key = username.toLowerCase();
      const user = this._getUser(key);
      if (!user) {
        return jsonResponse({ ok: false, error: "아이디 또는 비밀번호가 올바르지 않습니다." }, 401);
      }
      const computed = await hashPassword(password, user.salt);
      if (!constantTimeEqual(computed, user.hash)) {
        return jsonResponse({ ok: false, error: "아이디 또는 비밀번호가 올바르지 않습니다." }, 401);
      }
      const ban = this._getBan(key);
      if (ban) {
        return jsonResponse({ ok: false, error: `차단된 계정입니다: ${ban.reason}` }, 403);
      }
      const adminUsers = this._getAdminUsers();
      let role = user.role;
      if (adminUsers.has(key) && role !== "admin") {
        role = "admin";
        this.ctx.storage.sql.exec("UPDATE users SET role = 'admin' WHERE account_key = ?", key);
      }
      const token = this._createSession(key);
      return jsonResponse({ ok: true, token, user: { username: user.username, role } });
    }

    if (request.method === "GET" && url.pathname === "/api/me") {
      const auth = String(request.headers.get("Authorization") || "");
      const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
      const user = this._getSessionUser(token);
      if (!user) return jsonResponse({ ok: false, error: "세션이 만료되었습니다." }, 401);
      return jsonResponse({ ok: true, user: { username: user.username, role: user.role } });
    }

    if (request.method === "POST" && url.pathname === "/api/logout") {
      const body = await readJsonBody(request);
      if (body?.token && typeof body.token === "string") {
        this.ctx.storage.sql.exec("DELETE FROM sessions WHERE token = ?", body.token);
      }
      return jsonResponse({ ok: true });
    }

    return jsonResponse({ ok: false, error: "Not Found" }, 404);
  }

  _handleAdminAction(ws, info, action, args) {
    const adminUsers = this._getAdminUsers();
    const adminSecret = String(this.env.ADMIN_SECRET || "").trim();

    if (action === "claim_admin") {
      if (!adminSecret) {
        return this._sendJson(ws, { type: "chat", system: true, text: "관리자 키 인증이 비활성화되어 있습니다." });
      }
      if (!constantTimeEqual(String(args.secret || ""), adminSecret)) {
        return this._sendJson(ws, { type: "chat", system: true, text: "⛔ 관리자 비밀키가 일치하지 않습니다." });
      }
      info.role = "admin";
      ws.serializeAttachment(info);
      if (info.accountKey) {
        this.ctx.storage.sql.exec("UPDATE users SET role = 'admin' WHERE account_key = ?", info.accountKey);
      }
      this._sendJson(ws, {
        type: "auth_result",
        ok: true,
        username: info.name,
        role: "admin",
        players: this._getOnlineRoster(),
      });
      this._broadcast({ type: "chat", system: true, text: `👑 ${info.name} 님이 서버 관리자가 되었습니다!` });
      return;
    }

    if (info.role !== "admin") {
      return this._sendJson(ws, { type: "chat", system: true, text: "⛔ 관리자 권한이 필요합니다." });
    }

    switch (action) {
      case "players": {
        const roster = this._getOnlineRoster();
        const list = roster.map((p) => `${p.role === "admin" ? "👑" : "👤"}${p.name}`).join(", ");
        this._sendJson(ws, { type: "admin_roster", players: roster });
        this._sendJson(ws, { type: "chat", system: true, text: `접속자 (${roster.length}명): ${list}` });
        break;
      }
      case "kick": {
        const found = this._findClientByName(args.target);
        if (!found) {
          return this._sendJson(ws, { type: "chat", system: true, text: `대상 플레이어를 찾을 수 없습니다: ${args.target}` });
        }
        if (found.ws === ws) {
          return this._sendJson(ws, { type: "chat", system: true, text: "자기 자신은 추방할 수 없습니다." });
        }
        const reason = String(args.reason || "관리자에 의해 추방되었습니다.").slice(0, 80);
        this._sendJson(found.ws, { type: "kicked", reason });
        try { found.ws.close(4001, "Kicked"); } catch {}
        this._broadcast({ type: "chat", system: true, text: `👢 ${found.info.name} 님이 추방되었습니다. (${reason})` });
        break;
      }
      case "ban": {
        const targetKey = String(args.target || "").trim().toLowerCase();
        if (!targetKey) return;
        if (adminUsers.has(targetKey)) {
          return this._sendJson(ws, { type: "chat", system: true, text: "기본 관리자는 차단할 수 없습니다." });
        }
        const reason = String(args.reason || "관리자에 의해 차단되었습니다.").slice(0, 80);
        this.ctx.storage.sql.exec(
          "INSERT OR REPLACE INTO bans (account_key, reason, by_user, at) VALUES (?, ?, ?, ?)",
          targetKey,
          reason,
          info.name,
          Date.now()
        );
        const found = this._findClientByName(targetKey);
        if (found) {
          this._sendJson(found.ws, { type: "kicked", reason: `차단됨: ${reason}` });
          try { found.ws.close(4003, "Banned"); } catch {}
        }
        this._broadcast({ type: "chat", system: true, text: `🔨 ${args.target} 계정이 서버에서 차단되었습니다. (${reason})` });
        break;
      }
      case "unban": {
        const targetKey = String(args.target || "").trim().toLowerCase();
        if (this._getBan(targetKey)) {
          this.ctx.storage.sql.exec("DELETE FROM bans WHERE account_key = ?", targetKey);
          this._sendJson(ws, { type: "chat", system: true, text: `✅ ${args.target} 차단을 해제했습니다.` });
        } else {
          this._sendJson(ws, { type: "chat", system: true, text: `차단 목록에 없는 계정입니다: ${args.target}` });
        }
        break;
      }
      case "op": {
        const targetKey = String(args.target || "").trim().toLowerCase();
        this.ctx.storage.sql.exec("UPDATE users SET role = 'admin' WHERE account_key = ?", targetKey);
        const found = this._findClientByName(targetKey);
        if (found) {
          found.info.role = "admin";
          found.ws.serializeAttachment(found.info);
          this._sendJson(found.ws, {
            type: "auth_result",
            ok: true,
            username: found.info.name,
            role: "admin",
            players: this._getOnlineRoster(),
          });
        }
        this._broadcast({ type: "chat", system: true, text: `👑 ${args.target} 님에게 관리자 권한이 부여되었습니다.` });
        this._sendJson(ws, { type: "admin_roster", players: this._getOnlineRoster() });
        break;
      }
      case "deop": {
        const targetKey = String(args.target || "").trim().toLowerCase();
        if (adminUsers.has(targetKey)) {
          return this._sendJson(ws, { type: "chat", system: true, text: "서버 소유자는 권한을 해제할 수 없습니다." });
        }
        this.ctx.storage.sql.exec("UPDATE users SET role = 'player' WHERE account_key = ?", targetKey);
        const found = this._findClientByName(targetKey);
        if (found) {
          found.info.role = "player";
          found.ws.serializeAttachment(found.info);
          this._sendJson(found.ws, {
            type: "auth_result",
            ok: true,
            username: found.info.name,
            role: "player",
            players: this._getOnlineRoster(),
          });
        }
        this._broadcast({ type: "chat", system: true, text: `👤 ${args.target} 님의 관리자 권한이 해제되었습니다.` });
        this._sendJson(ws, { type: "admin_roster", players: this._getOnlineRoster() });
        break;
      }
      case "announce": {
        const text = String(args.text || "").trim().slice(0, 140);
        if (!text) return;
        this._broadcast({ type: "announcement", text, from: info.name });
        break;
      }
      case "save": {
        this._sendJson(ws, { type: "chat", system: true, text: "💾 모든 월드·계정 데이터가 Cloudflare SQLite 스토리지에 실시간 저장되어 있습니다!" });
        break;
      }
      case "time": {
        const wt = args.mode === "night" ? 0.62 : 0.12;
        const meta = this._getMeta();
        this._setMeta("worldTime", wt);
        this._broadcast({ type: "time_sync", worldTime: wt, dayCount: meta.dayCount });
        this._broadcast({
          type: "chat",
          system: true,
          text: `👑 관리자(${info.name})가 시간을 ${args.mode === "night" ? "밤" : "낮"}으로 변경했습니다.`,
        });
        break;
      }
      case "pvp": {
        const enabled = Boolean(args.enabled);
        this._setMeta("pvpEnabled", enabled ? "1" : "0");
        this._broadcast({ type: "pvp_toggle", enabled });
        break;
      }
    }
  }

  async webSocketMessage(ws, raw) {
    if (typeof raw !== "string" || raw.length > MAX_MSG_BYTES) return;
    let msg;
    try {
      msg = JSON.parse(raw);
    } catch {
      return;
    }
    if (!msg || typeof msg !== "object") return;

    let existing = null;
    try {
      existing = ws.deserializeAttachment();
    } catch {
      existing = null;
    }
    const isJoined = Boolean(existing && existing.joined);

    switch (msg.type) {
      case "hello": {
        const adminUsers = this._getAdminUsers();
        let role = "player";
        let accountKey = null;
        let displayName = String(msg.name || "Player").trim().slice(0, 16) || "Player";
        let savedPlayerData = null;

        if (msg.token) {
          const user = this._getSessionUser(msg.token);
          if (user) {
            accountKey = user.account_key;
            const ban = this._getBan(accountKey);
            if (ban) {
              this._sendJson(ws, { type: "kicked", reason: `차단된 계정입니다: ${ban.reason}` });
              try { ws.close(4003, "Banned"); } catch {}
              return;
            }
            displayName = user.username;
            role = adminUsers.has(accountKey) ? "admin" : (user.role || "player");
            if (user.player_data) {
              try { savedPlayerData = JSON.parse(user.player_data); } catch {}
            }
          }
        } else {
          const ban = this._getBan(displayName.toLowerCase());
          if (ban) {
            this._sendJson(ws, { type: "kicked", reason: "차단된 사용자입니다." });
            try { ws.close(4003, "Banned"); } catch {}
            return;
          }
        }

        const info = {
          joined: true,
          id: String(msg.id || `p-${Date.now()}`).slice(0, 48),
          name: displayName,
          accountKey,
          role,
          color: String(msg.color || "#38bdf8").slice(0, 20),
          pos: savedPlayerData?.pos || [0, 42, 0],
          yaw: 0,
          pitch: 0,
          held: null,
        };
        // Clean up any stale duplicate session for the same account or client id
        for (const { ws: otherWs, info: other } of this._getOnlineClients()) {
          if (otherWs !== ws && ((accountKey && other.accountKey === accountKey) || other.id === info.id)) {
            this._handleDisconnect(otherWs);
            try { otherWs.serializeAttachment({ joined: false }); } catch {}
            try { otherWs.close(4002, "Session replaced"); } catch {}
          }
        }
        ws.serializeAttachment(info);

        this._sendJson(ws, {
          type: "auth_result",
          ok: Boolean(accountKey),
          username: info.name,
          role: info.role,
          playerData: savedPlayerData,
          players: this._getOnlineRoster(),
        });

        for (const { ws: otherWs, info: other } of this._getOnlineClients()) {
          if (otherWs !== ws) {
            this._sendJson(ws, {
              type: "player_join",
              id: other.id,
              name: other.name,
              role: other.role,
              color: other.color,
              pos: other.pos,
              yaw: other.yaw,
              pitch: other.pitch,
              held: other.held,
            });
          }
        }

        const meta = this._getMeta();
        const sql = this.ctx.storage.sql;
        const overEdits = sql
          .exec("SELECT k, v FROM edits WHERE dim = 'overworld'")
          .toArray()
          .map((r) => [r.k, r.v]);
        const netherEdits = sql
          .exec("SELECT k, v FROM edits WHERE dim = 'nether'")
          .toArray()
          .map((r) => [r.k, r.v]);
        const chests = {};
        for (const r of sql.exec("SELECT k, slots FROM chests").toArray()) {
          try { chests[r.k] = JSON.parse(r.slots); } catch {}
        }
        const signs = {};
        for (const r of sql.exec("SELECT k, text FROM signs").toArray()) {
          signs[r.k] = r.text;
        }

        this._sendJson(ws, {
          type: "world_sync",
          data: {
            seed: meta.seed,
            worldVersion: 23,
            edits: overEdits.slice(0, 400),
            netherEdits,
            chests,
            signs,
            worldTime: meta.worldTime,
            dayCount: meta.dayCount,
          },
        });
        for (let i = 400; i < overEdits.length; i += 400) {
          this._sendJson(ws, {
            type: "edits_chunk",
            edits: overEdits.slice(i, i + 400),
            dimension: "overworld",
          });
        }
        this._sendJson(ws, { type: "pvp_toggle", enabled: meta.pvpEnabled });

        this._broadcast(
          {
            type: "player_join",
            id: info.id,
            name: info.name,
            role: info.role,
            color: info.color,
            pos: info.pos,
            yaw: 0,
            pitch: 0,
          },
          ws
        );
        this._broadcast(
          {
            type: "chat",
            system: true,
            text: `${info.role === "admin" ? "👑 [관리자] " : ""}${info.name} 님이 공식 24시간 서버에 입장했습니다.`,
          },
          ws
        );
        await this._ensureTimeAlarm();
        break;
      }
      case "bye": {
        this._handleDisconnect(ws);
        try { ws.serializeAttachment({ joined: false }); } catch {}
        try { ws.close(1000, "Bye"); } catch {}
        break;
      }
      case "player_save": {
        if (isJoined && existing.accountKey && msg.data && typeof msg.data === "object") {
          this.ctx.storage.sql.exec(
            "UPDATE users SET player_data = ? WHERE account_key = ?",
            JSON.stringify(msg.data),
            existing.accountKey
          );
        }
        break;
      }
      case "admin_cmd": {
        if (isJoined) this._handleAdminAction(ws, existing, msg.action, msg.args || {});
        break;
      }
      case "block_add": {
        if (!isJoined) return;
        const dim = msg.dim === "nether" ? "nether" : "overworld";
        const key = `${Math.round(msg.x)},${Math.round(msg.y)},${Math.round(msg.z)}`;
        this.ctx.storage.sql.exec(
          "INSERT OR REPLACE INTO edits (dim, k, v) VALUES (?, ?, ?)",
          dim,
          key,
          String(msg.blockType || "stone").slice(0, 32)
        );
        this._broadcast(msg, ws);
        break;
      }
      case "block_remove": {
        if (!isJoined) return;
        const dim = msg.dim === "nether" ? "nether" : "overworld";
        const key = `${Math.round(msg.x)},${Math.round(msg.y)},${Math.round(msg.z)}`;
        this.ctx.storage.sql.exec(
          "INSERT OR REPLACE INTO edits (dim, k, v) VALUES (?, ?, NULL)",
          dim,
          key
        );
        this.ctx.storage.sql.exec("DELETE FROM chests WHERE k = ?", key);
        this.ctx.storage.sql.exec("DELETE FROM signs WHERE k = ?", key);
        this._broadcast(msg, ws);
        break;
      }
      case "chest_sync": {
        if (isJoined && typeof msg.key === "string" && Array.isArray(msg.slots)) {
          this.ctx.storage.sql.exec(
            "INSERT OR REPLACE INTO chests (k, slots) VALUES (?, ?)",
            msg.key.slice(0, 40),
            JSON.stringify(msg.slots.slice(0, 18))
          );
          this._broadcast(msg, ws);
        }
        break;
      }
      case "chest_lock": {
        if (!isJoined) return;
        if (msg.locked) this.lockedChests.set(msg.key, { peerId: msg.peerId, name: msg.name });
        else this.lockedChests.delete(msg.key);
        this._broadcast(msg, ws);
        break;
      }
      case "pvp_toggle": {
        if (!isJoined || existing.role !== "admin") {
          return this._sendJson(ws, { type: "chat", system: true, text: "⛔ PvP 설정은 관리자만 변경할 수 있습니다." });
        }
        const enabled = Boolean(msg.enabled);
        this._setMeta("pvpEnabled", enabled ? "1" : "0");
        this._broadcast({ type: "pvp_toggle", enabled });
        break;
      }
      case "time_sync": {
        if (!isJoined || existing.role !== "admin") return;
        if (typeof msg.worldTime === "number") this._setMeta("worldTime", msg.worldTime.toFixed(4));
        if (typeof msg.dayCount === "number") this._setMeta("dayCount", Math.floor(msg.dayCount));
        this._broadcast(msg, ws);
        break;
      }
      case "player_state": {
        if (!isJoined) return;
        existing.pos = [msg.x, msg.y, msg.z];
        existing.yaw = msg.yaw;
        existing.pitch = msg.pitch;
        existing.held = msg.held || null;
        ws.serializeAttachment(existing);
        this._broadcast(msg, ws);
        break;
      }
      case "chat": {
        if (!isJoined) return;
        const display = existing.role === "admin" ? `👑 ${existing.name}` : existing.name;
        this._broadcast(
          { type: "chat", name: display, text: String(msg.text || "").slice(0, 120) },
          ws
        );
        break;
      }
      case "player_hit":
      case "tnt_ignite":
      case "item_drop":
      case "item_pickup": {
        if (isJoined) this._broadcast(msg, ws);
        break;
      }
    }
  }

  _handleDisconnect(ws) {
    let info = null;
    try {
      info = ws.deserializeAttachment();
    } catch {
      info = null;
    }
    if (info && info.joined) {
      try { ws.serializeAttachment({ ...info, joined: false }); } catch {}
      for (const [k, v] of this.lockedChests.entries()) {
        if (v.peerId === info.id) {
          this.lockedChests.delete(k);
          this._broadcast({ type: "chest_lock", key: k, locked: false, peerId: info.id }, ws);
        }
      }
      this._broadcast({ type: "player_leave", id: info.id }, ws);
    }
  }

  async webSocketClose(ws) {
    this._handleDisconnect(ws);
  }

  async webSocketError(ws) {
    this._handleDisconnect(ws);
    try { ws.close(1011, "WebSocket error"); } catch {}
  }
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }
    const stub = env.VOXEL_WORLD.getByName("official-world-1");
    return stub.fetch(request);
  },
};

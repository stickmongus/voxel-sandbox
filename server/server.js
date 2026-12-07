const fs = require("fs");
const path = require("path");
const http = require("http");
const crypto = require("crypto");
const { WebSocketServer } = require("ws");

const PORT = Number(process.env.PORT || 8080);
const DATA_DIR = process.env.DATA_DIR || __dirname;
const PUBLIC_DIR = process.env.PUBLIC_DIR || path.join(__dirname, "..");
const STATIC_ALLOW = new Map([
  ["/", { file: "index.html", mime: "text/html; charset=utf-8", cache: "no-cache" }],
  ["/index.html", { file: "index.html", mime: "text/html; charset=utf-8", cache: "no-cache" }],
  ["/style.css", { file: "style.css", mime: "text/css; charset=utf-8", cache: "public, max-age=300" }],
  ["/app.js", { file: "app.js", mime: "application/javascript; charset=utf-8", cache: "public, max-age=300" }],
  ["/multiplayer.js", { file: "multiplayer.js", mime: "application/javascript; charset=utf-8", cache: "public, max-age=300" }],
  ["/world-defs.js", { file: "world-defs.js", mime: "application/javascript; charset=utf-8", cache: "public, max-age=300" }],
  ["/visuals.js", { file: "visuals.js", mime: "application/javascript; charset=utf-8", cache: "public, max-age=300" }],
  ["/world-extras.js", { file: "world-extras.js", mime: "application/javascript; charset=utf-8", cache: "public, max-age=300" }],
  ["/chunk-worker.js", { file: "chunk-worker.js", mime: "application/javascript; charset=utf-8", cache: "public, max-age=300" }]
]);
const DATA_FILE = path.join(DATA_DIR, "world-data.json");
const USERS_FILE = path.join(DATA_DIR, "users-data.json");
const DEFAULT_SEED = Number(process.env.WORLD_SEED || 1001);
const ADMIN_USERS = new Set(
  String(process.env.ADMIN_USERS || "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
);
const ADMIN_EMAILS = new Set(
  String(process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
);
const GOOGLE_CLIENT_ID = String(process.env.GOOGLE_CLIENT_ID || "").trim();
const FIREBASE_PROJECT_ID = String(process.env.FIREBASE_PROJECT_ID || "").trim();
const FIREBASE_API_KEY = String(process.env.FIREBASE_API_KEY || "").trim();
const FIREBASE_AUTH_DOMAIN = String(process.env.FIREBASE_AUTH_DOMAIN || "").trim();
const FIREBASE_APP_ID = String(process.env.FIREBASE_APP_ID || "").trim();
const FIREBASE_CONFIG = (FIREBASE_PROJECT_ID && FIREBASE_API_KEY && FIREBASE_AUTH_DOMAIN)
  ? { apiKey: FIREBASE_API_KEY, authDomain: FIREBASE_AUTH_DOMAIN, projectId: FIREBASE_PROJECT_ID, appId: FIREBASE_APP_ID }
  : null;
const ADMIN_PASSWORD = String(process.env.ADMIN_PASSWORD || "").trim();
const ADMIN_SECRET = String(process.env.ADMIN_SECRET || "").trim();
const TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000;

let fbCertsCache = null;
let fbCertsExpiresAt = 0;

function decodeBase64UrlJson(part) {
  try {
    const pad = "=".repeat((4 - (part.length % 4)) % 4);
    const b64 = part.replace(/-/g, "+").replace(/_/g, "/") + pad;
    return JSON.parse(Buffer.from(b64, "base64").toString("utf8"));
  } catch {
    return null;
  }
}

async function getFirebasePublicCerts() {
  if (fbCertsCache && Date.now() < fbCertsExpiresAt) return fbCertsCache;
  const res = await fetch("https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com");
  if (!res.ok) throw new Error(`Cert fetch HTTP ${res.status}`);
  const cc = String(res.headers.get("cache-control") || "");
  const m = cc.match(/max-age=(\d+)/i);
  const maxAgeSec = m ? Math.max(300, Math.min(21600, Number(m[1]))) : 3600;
  fbCertsCache = await res.json();
  fbCertsExpiresAt = Date.now() + maxAgeSec * 1000;
  return fbCertsCache;
}

async function verifyFirebaseIdToken(idToken) {
  if (!FIREBASE_PROJECT_ID || typeof idToken !== "string") return null;
  const parts = idToken.split(".");
  if (parts.length !== 3) return null;
  const header = decodeBase64UrlJson(parts[0]);
  const payload = decodeBase64UrlJson(parts[1]);
  if (!header || !payload || header.alg !== "RS256" || !header.kid) return null;
  const nowSec = Math.floor(Date.now() / 1000);
  if (payload.aud !== FIREBASE_PROJECT_ID) return null;
  if (payload.iss !== `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`) return null;
  if (!payload.sub || typeof payload.sub !== "string") return null;
  if (typeof payload.exp !== "number" || payload.exp <= nowSec) return null;
  if (typeof payload.iat !== "number" || payload.iat > nowSec + 300) return null;
  if (payload.email_verified !== true) return null;
  let certs;
  try {
    certs = await getFirebasePublicCerts();
  } catch {
    return null;
  }
  const cert = certs?.[header.kid];
  if (!cert) return null;
  const pad = "=".repeat((4 - (parts[2].length % 4)) % 4);
  const sigBuf = Buffer.from(parts[2].replace(/-/g, "+").replace(/_/g, "/") + pad, "base64");
  const verifier = crypto.createVerify("RSA-SHA256");
  verifier.update(`${parts[0]}.${parts[1]}`);
  verifier.end();
  if (!verifier.verify(cert, sigBuf)) return null;
  return {
    sub: payload.sub,
    email: String(payload.email || "").trim().toLowerCase(),
    name: String(payload.name || "").trim()
  };
}

function isAdminUser(accountKey, user = null) {
  if (accountKey && ADMIN_USERS.has(String(accountKey).toLowerCase())) return true;
  if (user?.email && ADMIN_EMAILS.has(String(user.email).toLowerCase())) return true;
  return false;
}

function makeGoogleUsername(name, email) {
  const raw = String(name || "").trim() || String(email || "").split("@")[0] || "Player";
  let clean = raw.replace(/[^A-Za-z0-9가-힣_-]/g, "").slice(0, 14);
  if (clean.length < 2) clean = "Player";
  let candidate = clean;
  let seq = 2;
  while (userStore.users[candidate.toLowerCase()]) {
    candidate = `${clean.slice(0, 12)}${seq++}`;
  }
  return candidate;
}

let world = {
  seed: DEFAULT_SEED,
  worldVersion: 23,
  edits: {},
  netherEdits: {},
  chests: {},
  signs: {},
  worldTime: 0.15,
  dayCount: 1,
  pvpEnabled: false,
  bans: {}
};

// users: { [lowerName]: { username, salt, hash, role: 'admin'|'player', createdAt, playerData } }
// sessions: { [token]: { username, expiresAt } }
let userStore = {
  users: {},
  sessions: {}
};

function hashPassword(password, saltHex) {
  const salt = saltHex || crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(String(password), salt, 32).toString("hex");
  return { salt, hash };
}

function verifyPassword(password, salt, expectedHash) {
  try {
    const derived = crypto.scryptSync(String(password), salt, 32);
    const expected = Buffer.from(expectedHash, "hex");
    return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function createSession(username) {
  const token = crypto.randomBytes(32).toString("hex");
  userStore.sessions[token] = { username, expiresAt: Date.now() + TOKEN_TTL_MS };
  usersDirty = true;
  return token;
}

function getSessionUser(token) {
  if (!token || typeof token !== "string") return null;
  const sess = userStore.sessions[token];
  if (!sess) return null;
  if (sess.expiresAt < Date.now()) {
    delete userStore.sessions[token];
    usersDirty = true;
    return null;
  }
  const u = userStore.users[sess.username.toLowerCase()];
  if (u && isAdminUser(sess.username.toLowerCase(), u) && u.role !== "admin") {
    u.role = "admin";
    usersDirty = true;
  }
  return u || null;
}

function sanitizeUsername(raw) {
  const s = String(raw || "").trim();
  if (!/^[A-Za-z0-9가-힣_-]{2,16}$/.test(s)) return null;
  return s;
}

function loadAll() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
      if (parsed && typeof parsed.seed === "number") {
        world = { ...world, ...parsed, bans: parsed.bans || {} };
      }
      console.log(`[Server] Loaded world seed=${world.seed}, edits=${Object.keys(world.edits).length}`);
    }
  } catch (err) {
    console.error("[Server] Failed to load world-data.json:", err.message);
  }
  try {
    if (fs.existsSync(USERS_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
      if (parsed && typeof parsed.users === "object") {
        userStore = { users: parsed.users || {}, sessions: parsed.sessions || {} };
      }
      console.log(`[Server] Loaded ${Object.keys(userStore.users).length} accounts`);
    }
  } catch (err) {
    console.error("[Server] Failed to load users-data.json:", err.message);
  }

  // Ensure configured ADMIN_USERS have admin role, and optionally seed first admin account if ADMIN_PASSWORD is set
  for (const adminName of ADMIN_USERS) {
    if (userStore.users[adminName]) {
      userStore.users[adminName].role = "admin";
    }
  }
  if (ADMIN_PASSWORD && ADMIN_USERS.size > 0) {
    const primaryAdmin = Array.from(ADMIN_USERS)[0];
    if (!userStore.users[primaryAdmin]) {
      const { salt, hash } = hashPassword(ADMIN_PASSWORD);
      userStore.users[primaryAdmin] = {
        username: primaryAdmin,
        salt,
        hash,
        role: "admin",
        createdAt: Date.now(),
        playerData: null
      };
      usersDirty = true;
      console.log("[Server] Seeded primary admin account.");
    }
  }
}

let dirty = false;
let usersDirty = false;
function writeFileAtomic(targetPath, data) {
  const tmpPath = `${targetPath}.tmp`;
  fs.writeFileSync(tmpPath, data);
  fs.renameSync(tmpPath, targetPath);
}

function saveAll(force = false) {
  if (dirty || force) {
    dirty = false;
    try {
      writeFileAtomic(DATA_FILE, JSON.stringify(world));
    } catch (err) {
      console.error("[Server] Failed to save world:", err.message);
    }
  }
  if (usersDirty || force) {
    usersDirty = false;
    const now = Date.now();
    for (const [tok, sess] of Object.entries(userStore.sessions)) {
      if (!sess || sess.expiresAt < now) delete userStore.sessions[tok];
    }
    try {
      writeFileAtomic(USERS_FILE, JSON.stringify(userStore));
    } catch (err) {
      console.error("[Server] Failed to save users:", err.message);
    }
  }
}

const authRateMap = new Map();
function checkAuthRateLimit(req) {
  const ip = String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "unknown").split(",")[0].trim();
  const now = Date.now();
  let rec = authRateMap.get(ip);
  if (!rec || now - rec.start > 60000) {
    rec = { start: now, count: 0 };
    authRateMap.set(ip, rec);
  }
  rec.count++;
  if (authRateMap.size > 2000) authRateMap.clear();
  return rec.count <= 20;
}

loadAll();

function readJsonBody(req) {
  return new Promise((resolve) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 65536) req.destroy();
    });
    req.on("end", () => {
      try {
        resolve(JSON.parse(body || "{}"));
      } catch {
        resolve(null);
      }
    });
    req.on("error", () => resolve(null));
  });
}

function getCorsHeaders(req) {
  const origin = req?.headers?.origin;
  if (origin) {
    return {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Credentials": "true",
      "Vary": "Origin",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization"
    };
  }
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization"
  };
}

function parseCookieToken(req) {
  const raw = String(req?.headers?.cookie || "");
  for (const part of raw.split(";")) {
    const idx = part.indexOf("=");
    if (idx > 0 && part.slice(0, idx).trim() === "voxel_session") {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return "";
}

function buildSessionCookie(token, maxAgeSec) {
  return `voxel_session=${encodeURIComponent(token)}; Path=/; Max-Age=${maxAgeSec}; HttpOnly; SameSite=Lax; Secure`;
}

function sendHttpJson(req, res, status, data, extraHeaders = {}) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    ...getCorsHeaders(req),
    ...extraHeaders
  });
  res.end(JSON.stringify(data));
}

const server = http.createServer(async (req, res) => {
  try {
  if (req.method === "OPTIONS") {
    res.writeHead(204, getCorsHeaders(req));
    res.end();
    return;
  }

  let pathname = "/";
  try {
    pathname = new URL(req.url || "/", "http://localhost").pathname;
  } catch {
    res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Bad Request\n");
    return;
  }

  if (pathname === "/health") {
    sendHttpJson(req, res, 200, {
      ok: true,
      server: "Voxel Survival Official Seoul 24/7 Server",
      version: "23.11",
      players: clients.size,
      accounts: Object.keys(userStore.users).length,
      googleAuth: Boolean(GOOGLE_CLIENT_ID || FIREBASE_CONFIG),
      seed: world.seed,
      day: world.dayCount,
      dayCount: world.dayCount,
      pvpEnabled: world.pvpEnabled
    });
    return;
  }

  if (req.method === "GET" && pathname === "/api/auth-config") {
    return sendHttpJson(req, res, 200, {
      ok: true,
      googleClientId: GOOGLE_CLIENT_ID,
      firebaseConfig: FIREBASE_CONFIG
    });
  }

  if (req.method === "POST" && pathname === "/api/google-login") {
    if (!checkAuthRateLimit(req)) return sendHttpJson(req, res, 429, { ok: false, error: "요청이 너무 많습니다. 1분 후 다시 시도해 주세요." });
    if (!GOOGLE_CLIENT_ID && !FIREBASE_CONFIG) {
      return sendHttpJson(req, res, 503, { ok: false, error: "서버에 Google 로그인이 아직 설정되지 않았습니다." });
    }
    const body = await readJsonBody(req);
    const fbToken = String(body?.firebaseIdToken || "").trim();
    const credential = String(body?.credential || "").trim();
    let verifiedInfo = null;
    if (fbToken && FIREBASE_CONFIG) {
      verifiedInfo = await verifyFirebaseIdToken(fbToken);
    } else if (credential && GOOGLE_CLIENT_ID) {
      let payload = null;
      try {
        const verifyRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`);
        if (verifyRes.ok) payload = await verifyRes.json();
      } catch {
        payload = null;
      }
      const verified = payload && (payload.email_verified === "true" || payload.email_verified === true);
      const notExpired = payload && Number(payload.exp || 0) * 1000 > Date.now();
      if (payload && payload.sub && payload.aud === GOOGLE_CLIENT_ID && verified && notExpired) {
        verifiedInfo = {
          sub: payload.sub,
          email: String(payload.email || "").trim().toLowerCase(),
          name: String(payload.name || "").trim()
        };
      }
    }
    if (!verifiedInfo || !verifiedInfo.sub) {
      return sendHttpJson(req, res, 401, { ok: false, error: "Google 인증 검증에 실패했습니다. 다시 시도해 주세요." });
    }
    const email = verifiedInfo.email;
    let foundKey = null;
    for (const [k, u] of Object.entries(userStore.users)) {
      if ((u.googleSub && u.googleSub === verifiedInfo.sub) || (email && u.email && u.email.toLowerCase() === email)) {
        foundKey = k;
        break;
      }
    }
    if (foundKey && world.bans[foundKey]) {
      return sendHttpJson(req, res, 403, { ok: false, error: `차단된 계정입니다: ${world.bans[foundKey].reason || "관리자 조치"}` });
    }
    let user;
    if (foundKey) {
      user = userStore.users[foundKey];
      user.googleSub = verifiedInfo.sub;
      if (email) user.email = email;
      if (isAdminUser(foundKey, user) && user.role !== "admin") user.role = "admin";
      usersDirty = true;
    } else {
      const username = makeGoogleUsername(verifiedInfo.name, email);
      const key = username.toLowerCase();
      const role = isAdminUser(key, { email }) ? "admin" : "player";
      user = {
        username,
        salt: "",
        hash: "",
        googleSub: verifiedInfo.sub,
        email,
        role,
        createdAt: Date.now(),
        playerData: null
      };
      userStore.users[key] = user;
      usersDirty = true;
    }
    const token = createSession(user.username);
    saveAll(true);
    return sendHttpJson(req, res, 200, {
      ok: true,
      token,
      user: { username: user.username, role: user.role, provider: "google" }
    }, { "Set-Cookie": buildSessionCookie(token, 30 * 24 * 60 * 60) });
  }

  if (req.method === "POST" && pathname === "/api/register") {
    if (!checkAuthRateLimit(req)) return sendHttpJson(req, res, 429, { ok: false, error: "요청이 너무 많습니다. 1분 후 다시 시도해 주세요." });
    const body = await readJsonBody(req);
    if (!body) return sendHttpJson(req, res, 400, { ok: false, error: "잘못된 요청입니다." });
    const username = sanitizeUsername(body.username);
    const password = String(body.password || "");
    if (!username) {
      return sendHttpJson(req, res, 400, { ok: false, error: "아이디는 2~16자 한글/영문/숫자/_/- 만 사용할 수 있습니다." });
    }
    if (password.length < 4 || password.length > 64) {
      return sendHttpJson(req, res, 400, { ok: false, error: "비밀번호는 4자 이상 입력해 주세요." });
    }
    const key = username.toLowerCase();
    if (userStore.users[key]) {
      return sendHttpJson(req, res, 409, { ok: false, error: "이미 사용 중인 아이디입니다. 로그인해 주세요." });
    }
    const isAdmin = ADMIN_USERS.has(key);
    if (isAdmin && ADMIN_SECRET && String(body.adminSecret || "") !== ADMIN_SECRET) {
      return sendHttpJson(req, res, 403, { ok: false, error: "관리자 예약 아이디입니다. 관리자 비밀키가 필요합니다." });
    }
    const { salt, hash } = hashPassword(password);
    userStore.users[key] = {
      username,
      salt,
      hash,
      role: isAdmin ? "admin" : "player",
      createdAt: Date.now(),
      playerData: null
    };
    const token = createSession(username);
    saveAll(true);
    return sendHttpJson(req, res, 200, {
      ok: true,
      token,
      user: { username, role: userStore.users[key].role }
    }, { "Set-Cookie": buildSessionCookie(token, 30 * 24 * 60 * 60) });
  }

  if (req.method === "POST" && pathname === "/api/login") {
    if (!checkAuthRateLimit(req)) return sendHttpJson(req, res, 429, { ok: false, error: "요청이 너무 많습니다. 1분 후 다시 시도해 주세요." });
    const body = await readJsonBody(req);
    if (!body) return sendHttpJson(req, res, 400, { ok: false, error: "잘못된 요청입니다." });
    const key = String(body.username || "").trim().toLowerCase();
    const password = String(body.password || "");
    const user = userStore.users[key];
    if (!user) {
      return sendHttpJson(req, res, 401, { ok: false, error: "아이디 또는 비밀번호가 올바르지 않습니다." });
    }
    if (!user.salt || !user.hash) {
      return sendHttpJson(req, res, 401, { ok: false, error: "Google 로그인으로 가입된 계정입니다. 아래 'Google로 로그인' 버튼을 이용해 주세요." });
    }
    if (!verifyPassword(password, user.salt, user.hash)) {
      return sendHttpJson(req, res, 401, { ok: false, error: "아이디 또는 비밀번호가 올바르지 않습니다." });
    }
    if (world.bans[key]) {
      return sendHttpJson(req, res, 403, { ok: false, error: `차단된 계정입니다: ${world.bans[key].reason || "관리자 조치"}` });
    }
    if (isAdminUser(key, user) && user.role !== "admin") {
      user.role = "admin";
      usersDirty = true;
    }
    const token = createSession(user.username);
    saveAll();
    return sendHttpJson(req, res, 200, {
      ok: true,
      token,
      user: { username: user.username, role: user.role }
    }, { "Set-Cookie": buildSessionCookie(token, 30 * 24 * 60 * 60) });
  }

  if (req.method === "GET" && pathname === "/api/me") {
    const auth = String(req.headers.authorization || "");
    const token = (auth.startsWith("Bearer ") ? auth.slice(7).trim() : "") || parseCookieToken(req);
    if (!token) return sendHttpJson(req, res, 200, { ok: false, user: null });
    const user = getSessionUser(token);
    if (!user) return sendHttpJson(req, res, 401, { ok: false, error: "세션이 만료되었습니다." });
    return sendHttpJson(req, res, 200, {
      ok: true,
      token,
      user: { username: user.username, role: user.role }
    });
  }

  if (req.method === "POST" && pathname === "/api/logout") {
    const body = await readJsonBody(req);
    const tok = body?.token || parseCookieToken(req);
    if (tok && userStore.sessions[tok]) {
      delete userStore.sessions[tok];
      usersDirty = true;
      saveAll();
    }
    return sendHttpJson(req, res, 200, { ok: true }, { "Set-Cookie": buildSessionCookie("", 0) });
  }

  if (req.method === "GET" || req.method === "HEAD") {
    const entry = STATIC_ALLOW.get(pathname);
    if (entry) {
      const fullPath = path.join(PUBLIC_DIR, entry.file);
      try {
        const content = fs.readFileSync(fullPath);
        res.writeHead(200, {
          "Content-Type": entry.mime,
          "Cache-Control": entry.cache,
          "Content-Length": content.length
        });
        res.end(req.method === "HEAD" ? undefined : content);
        return;
      } catch {
        // fall through to 404
      }
    }
  }

  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Not Found\n");
  } catch (err) {
    console.error("[Server] HTTP error:", err?.message || err);
    if (!res.headersSent) {
      res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Internal Server Error\n");
    }
  }
});

const wss = new WebSocketServer({ server, maxPayload: 65536 });
const clients = new Map(); // ws -> { id, name, accountKey, role, color, pos, yaw, pitch, held }
const lockedChests = new Map();

function broadcast(msg, exceptWs = null) {
  const payload = JSON.stringify(msg);
  for (const ws of clients.keys()) {
    if (ws !== exceptWs && ws.readyState === 1) ws.send(payload);
  }
}

function sendJson(ws, msg) {
  if (ws.readyState === 1) ws.send(JSON.stringify(msg));
}

function findClientByName(name) {
  const target = String(name || "").trim().toLowerCase();
  if (!target) return null;
  for (const [ws, info] of clients.entries()) {
    if (info.name.toLowerCase() === target || (info.accountKey && info.accountKey === target)) {
      return { ws, info };
    }
  }
  return null;
}

function getOnlineRoster() {
  return Array.from(clients.values()).map((c) => ({
    id: c.id,
    name: c.name,
    role: c.role
  }));
}

function handleAdminAction(ws, info, action, args) {
  // Special case: /admin <secret> allows self-promotion if ADMIN_SECRET is set
  if (action === "claim_admin") {
    if (!ADMIN_SECRET) {
      return sendJson(ws, { type: "chat", system: true, text: "관리자 키 인증이 비활성화되어 있습니다." });
    }
    if (String(args.secret || "") !== ADMIN_SECRET) {
      return sendJson(ws, { type: "chat", system: true, text: "⛔ 관리자 비밀키가 일치하지 않습니다." });
    }
    info.role = "admin";
    if (info.accountKey && userStore.users[info.accountKey]) {
      userStore.users[info.accountKey].role = "admin";
      usersDirty = true;
      saveAll(true);
    }
    sendJson(ws, { type: "auth_result", ok: true, username: info.name, role: "admin", players: getOnlineRoster() });
    broadcast({ type: "chat", system: true, text: `👑 ${info.name} 님이 서버 관리자가 되었습니다!` });
    return;
  }

  if (info.role !== "admin") {
    return sendJson(ws, { type: "chat", system: true, text: "⛔ 관리자 권한이 필요합니다." });
  }

  switch (action) {
    case "players": {
      const list = getOnlineRoster().map((p) => `${p.role === "admin" ? "👑" : "👤"}${p.name}`).join(", ");
      sendJson(ws, { type: "admin_roster", players: getOnlineRoster() });
      sendJson(ws, { type: "chat", system: true, text: `접속자 (${clients.size}명): ${list}` });
      break;
    }
    case "kick": {
      const found = findClientByName(args.target);
      if (!found) return sendJson(ws, { type: "chat", system: true, text: `대상 플레이어를 찾을 수 없습니다: ${args.target}` });
      if (found.ws === ws) return sendJson(ws, { type: "chat", system: true, text: "자기 자신은 추방할 수 없습니다." });
      const reason = String(args.reason || "관리자에 의해 추방되었습니다.").slice(0, 80);
      sendJson(found.ws, { type: "kicked", reason });
      found.ws.close(4001, "Kicked");
      broadcast({ type: "chat", system: true, text: `👢 ${found.info.name} 님이 추방되었습니다. (${reason})` });
      break;
    }
    case "ban": {
      const targetKey = String(args.target || "").trim().toLowerCase();
      if (!targetKey) return;
      if (ADMIN_USERS.has(targetKey)) return sendJson(ws, { type: "chat", system: true, text: "기본 관리자는 차단할 수 없습니다." });
      const reason = String(args.reason || "관리자에 의해 차단되었습니다.").slice(0, 80);
      world.bans[targetKey] = { reason, by: info.name, at: Date.now() };
      dirty = true;
      saveAll(true);
      const found = findClientByName(targetKey);
      if (found) {
        sendJson(found.ws, { type: "kicked", reason: `차단됨: ${reason}` });
        found.ws.close(4003, "Banned");
      }
      broadcast({ type: "chat", system: true, text: `🔨 ${args.target} 계정이 서버에서 차단되었습니다. (${reason})` });
      break;
    }
    case "unban": {
      const targetKey = String(args.target || "").trim().toLowerCase();
      if (world.bans[targetKey]) {
        delete world.bans[targetKey];
        dirty = true;
        saveAll(true);
        sendJson(ws, { type: "chat", system: true, text: `✅ ${args.target} 차단을 해제했습니다.` });
      } else {
        sendJson(ws, { type: "chat", system: true, text: `차단 목록에 없는 계정입니다: ${args.target}` });
      }
      break;
    }
    case "op": {
      const targetKey = String(args.target || "").trim().toLowerCase();
      if (userStore.users[targetKey]) {
        userStore.users[targetKey].role = "admin";
        usersDirty = true;
        saveAll(true);
      }
      const found = findClientByName(targetKey);
      if (found) {
        found.info.role = "admin";
        sendJson(found.ws, { type: "auth_result", ok: true, username: found.info.name, role: "admin", players: getOnlineRoster() });
      }
      broadcast({ type: "chat", system: true, text: `👑 ${args.target} 님에게 관리자 권한이 부여되었습니다.` });
      sendJson(ws, { type: "admin_roster", players: getOnlineRoster() });
      break;
    }
    case "deop": {
      const targetKey = String(args.target || "").trim().toLowerCase();
      if (ADMIN_USERS.has(targetKey)) return sendJson(ws, { type: "chat", system: true, text: "서버 소유자는 권한을 해제할 수 없습니다." });
      if (userStore.users[targetKey]) {
        userStore.users[targetKey].role = "player";
        usersDirty = true;
        saveAll(true);
      }
      const found = findClientByName(targetKey);
      if (found) {
        found.info.role = "player";
        sendJson(found.ws, { type: "auth_result", ok: true, username: found.info.name, role: "player", players: getOnlineRoster() });
      }
      broadcast({ type: "chat", system: true, text: `👤 ${args.target} 님의 관리자 권한이 해제되었습니다.` });
      sendJson(ws, { type: "admin_roster", players: getOnlineRoster() });
      break;
    }
    case "announce": {
      const text = String(args.text || "").trim().slice(0, 140);
      if (!text) return;
      broadcast({ type: "announcement", text, from: info.name });
      break;
    }
    case "save": {
      saveAll(true);
      sendJson(ws, { type: "chat", system: true, text: "💾 24시간 서버 월드와 계정 데이터를 즉시 저장했습니다!" });
      break;
    }
    case "time": {
      world.worldTime = args.mode === "night" ? 0.70 : 0.15;
      dirty = true;
      broadcast({ type: "time_sync", worldTime: world.worldTime, dayCount: world.dayCount });
      broadcast({ type: "chat", system: true, text: `👑 관리자(${info.name})가 시간을 ${args.mode === "night" ? "밤" : "낮"}으로 변경했습니다.` });
      break;
    }
    case "pvp": {
      world.pvpEnabled = Boolean(args.enabled);
      dirty = true;
      broadcast({ type: "pvp_toggle", enabled: world.pvpEnabled });
      break;
    }
  }
}

wss.on("connection", (ws) => {
  ws.on("message", (raw) => {
    let msg;
    try { msg = JSON.parse(raw.toString()); } catch { return; }
    if (!msg || typeof msg !== "object") return;

    const existing = clients.get(ws);

    switch (msg.type) {
      case "hello": {
        let role = "player";
        let accountKey = null;
        let displayName = String(msg.name || "Player").trim().slice(0, 16) || "Player";
        let savedPlayerData = null;

        if (msg.token) {
          const user = getSessionUser(msg.token);
          if (user) {
            accountKey = user.username.toLowerCase();
            if (world.bans[accountKey]) {
              sendJson(ws, { type: "kicked", reason: `차단된 계정입니다: ${world.bans[accountKey].reason || "관리자 조치"}` });
              ws.close(4003, "Banned");
              return;
            }
            displayName = user.username;
            role = isAdminUser(accountKey, user) ? "admin" : (user.role || "player");
            if (role === "admin" && user.role !== "admin") {
              user.role = "admin";
              usersDirty = true;
            }
            savedPlayerData = user.playerData || null;
          }
        } else if (world.bans[displayName.toLowerCase()]) {
          sendJson(ws, { type: "kicked", reason: "차단된 사용자입니다." });
          ws.close(4003, "Banned");
          return;
        }

        const info = {
          id: String(msg.id || `p-${Date.now()}`).slice(0, 48),
          name: displayName,
          accountKey,
          role,
          color: String(msg.color || "#38bdf8"),
          pos: savedPlayerData?.pos || [0, 42, 0],
          yaw: 0,
          pitch: 0,
          held: null,
          dim: "overworld"
        };
        // Clean up any stale duplicate session for the same account or client id
        for (const [otherWs, other] of Array.from(clients.entries())) {
          if (otherWs !== ws && ((accountKey && other.accountKey === accountKey) || other.id === info.id)) {
            clients.delete(otherWs);
            broadcast({ type: "player_leave", id: other.id }, otherWs);
            try { otherWs.close(4002, "Session replaced"); } catch {}
          }
        }
        clients.set(ws, info);

        sendJson(ws, {
          type: "auth_result",
          ok: Boolean(accountKey),
          username: info.name,
          role: info.role,
          playerData: savedPlayerData,
          players: getOnlineRoster()
        });

        for (const [otherWs, other] of clients.entries()) {
          if (otherWs !== ws) {
            sendJson(ws, {
              type: "player_join",
              id: other.id,
              name: other.name,
              role: other.role,
              color: other.color,
              pos: other.pos,
              yaw: other.yaw,
              pitch: other.pitch,
              held: other.held
            });
          }
        }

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
          role: info.role,
          color: info.color,
          pos: info.pos,
          yaw: 0,
          pitch: 0
        }, ws);
        broadcast({
          type: "chat",
          system: true,
          text: `${info.role === "admin" ? "👑 [관리자] " : ""}${info.name} 님이 서버에 입장했습니다.`
        }, ws);
        break;
      }
      case "bye": {
        if (existing) {
          clients.delete(ws);
          for (const [k, v] of lockedChests.entries()) {
            if (v.peerId === existing.id) {
              lockedChests.delete(k);
              broadcast({ type: "chest_lock", key: k, locked: false, peerId: existing.id });
            }
          }
          broadcast({ type: "player_leave", id: existing.id }, ws);
        }
        try { ws.close(1000, "Bye"); } catch {}
        break;
      }
      case "player_save": {
        if (existing?.accountKey && userStore.users[existing.accountKey] && msg.data && typeof msg.data === "object") {
          userStore.users[existing.accountKey].playerData = msg.data;
          usersDirty = true;
        }
        break;
      }
      case "admin_cmd": {
        if (existing) handleAdminAction(ws, existing, msg.action, msg.args || {});
        break;
      }
      case "block_add": {
        if (!existing) return;
        const bx = Math.round(msg.x), by = Math.round(msg.y), bz = Math.round(msg.z);
        if (!Number.isFinite(bx) || !Number.isFinite(by) || !Number.isFinite(bz) || by < 1 || by >= 128) return;
        const bt = String(msg.blockType || "").trim().slice(0, 32);
        if (!bt || bt === "bedrock") return;
        const key = `${bx},${by},${bz}`;
        if (msg.dim === "nether") world.netherEdits[key] = bt;
        else world.edits[key] = bt;
        dirty = true;
        broadcast(msg, ws);
        break;
      }
      case "block_remove": {
        if (!existing) return;
        const bx = Math.round(msg.x), by = Math.round(msg.y), bz = Math.round(msg.z);
        if (!Number.isFinite(bx) || !Number.isFinite(by) || !Number.isFinite(bz) || by < 1 || by >= 128) return;
        const key = `${bx},${by},${bz}`;
        if (msg.dim === "nether") world.netherEdits[key] = null;
        else world.edits[key] = null;
        delete world.chests[key];
        delete world.signs[key];
        dirty = true;
        broadcast(msg, ws);
        break;
      }
      case "sign_sync": {
        if (existing && typeof msg.key === "string" && msg.key.length <= 40) {
          const text = String(msg.text || "").trim().slice(0, 48);
          if (text) world.signs[msg.key] = text;
          else delete world.signs[msg.key];
          dirty = true;
          broadcast({ type: "sign_sync", key: msg.key, text }, ws);
        }
        break;
      }
      case "chest_sync": {
        if (existing && typeof msg.key === "string" && Array.isArray(msg.slots)) {
          world.chests[msg.key] = msg.slots.slice(0, 18);
          dirty = true;
          broadcast(msg, ws);
        }
        break;
      }
      case "chest_lock": {
        if (!existing) return;
        if (msg.locked) lockedChests.set(msg.key, { peerId: msg.peerId, name: msg.name });
        else lockedChests.delete(msg.key);
        broadcast(msg, ws);
        break;
      }
      case "pvp_toggle": {
        if (existing?.role !== "admin") {
          return sendJson(ws, { type: "chat", system: true, text: "⛔ PvP 설정은 관리자만 변경할 수 있습니다." });
        }
        world.pvpEnabled = Boolean(msg.enabled);
        dirty = true;
        broadcast(msg);
        break;
      }
      case "time_sync": {
        if (existing?.role !== "admin") return;
        if (typeof msg.worldTime === "number") world.worldTime = msg.worldTime;
        if (typeof msg.dayCount === "number") world.dayCount = msg.dayCount;
        broadcast(msg, ws);
        break;
      }
      case "player_state": {
        if (existing) {
          existing.pos = [msg.x, msg.y, msg.z];
          existing.yaw = msg.yaw;
          existing.pitch = msg.pitch;
          existing.held = msg.held || null;
          existing.dim = msg.dim === "nether" ? "nether" : "overworld";
          const payload = JSON.stringify(msg);
          for (const [otherWs, other] of clients.entries()) {
            if (otherWs === ws || otherWs.readyState !== 1) continue;
            if ((other.dim || "overworld") !== existing.dim) continue;
            const dx = (other.pos?.[0] || 0) - msg.x;
            const dz = (other.pos?.[2] || 0) - msg.z;
            if (dx * dx + dz * dz <= 14400) otherWs.send(payload);
          }
        }
        break;
      }
      case "chat": {
        if (!existing) return;
        const display = existing.role === "admin" ? `👑 ${existing.name}` : existing.name;
        broadcast({ type: "chat", name: display, text: String(msg.text || "").slice(0, 120) }, ws);
        break;
      }
      case "player_hit":
      case "tnt_ignite":
      case "item_drop":
      case "item_pickup": {
        if (existing) broadcast(msg, ws);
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

setInterval(() => {
  if (clients.size === 0) return;
  world.worldTime += 2 / 480;
  if (world.worldTime >= 1) {
    world.worldTime -= 1;
    world.dayCount++;
  }
  dirty = true;
  broadcast({ type: "time_sync", worldTime: Number(world.worldTime.toFixed(4)), dayCount: world.dayCount });
}, 2000);

setInterval(() => saveAll(false), 15000);
process.on("SIGINT", () => { saveAll(true); process.exit(0); });
process.on("SIGTERM", () => { saveAll(true); process.exit(0); });
process.on("uncaughtException", (err) => console.error("[Server] Uncaught exception:", err?.message || err));
process.on("unhandledRejection", (err) => console.error("[Server] Unhandled rejection:", err?.message || err));

server.listen(PORT, "0.0.0.0", () => {
  console.log(`[Voxel Survival v23.11 Server] Listening on port ${PORT} (seed=${world.seed}, admins=${ADMIN_USERS.size + ADMIN_EMAILS.size}, google=${Boolean(GOOGLE_CLIENT_ID || FIREBASE_CONFIG)})`);
});

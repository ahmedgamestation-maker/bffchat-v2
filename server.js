"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const express = require("express");
const { Server } = require("socket.io");

/* ============================================================
   CONFIGURATION & ENVIRONMENT
   ============================================================ */
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || "0.0.0.0";
const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(__dirname, "data"));
const UPLOADS_DIR = path.join(DATA_DIR, "uploads");
const DB_FILE = path.join(DATA_DIR, "db.json");
const ADMIN_URL = "bffchat";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "";
const MAX_UPLOAD_MB = Math.max(1, Number(process.env.MAX_UPLOAD_MB || 15));
const MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024;
const MAX_JSON_BODY = `${Math.ceil(MAX_UPLOAD_MB * 1.5) + 2}mb`;
const PUBLIC_DIR = path.join(__dirname, "public");

fs.mkdirSync(UPLOADS_DIR, { recursive: true });

/* ============================================================
   BRAND SLUGS & VALIDATION (SERVER-SIDE)
   ============================================================ */
const RESERVED_BRAND_SLUGS = [
  "whatsapp", "whatsap", "watsapp", "watsap", "whats", "whapp",
  "facebook", "facebok", "fb", "meta", "messenger", "massager", "messager", "mesenger",
  "discord", "disc0rd", "google", "g00gle", "gmail", "alphabet",
  "youtube", "youtu", "yt", "instagram", "insta", "ig",
  "tiktok", "tik", "snapchat", "snap", "telegram", "tele", "tg",
  "twitter", "tweet", "threads", "apple", "iphone", "ipad", "icloud",
  "microsoft", "windows", "xbox", "azure", "amazon", "aws",
  "netflix", "spotify", "uber", "careem", "talabat", "paypal", "visa", "mastercard",
  "openai", "chatgpt", "anthropic", "claude", "gemini", "nvidia",
  "steam", "playstation", "psn", "roblox", "fortnite", "minecraft",
  "reddit", "pinterest", "linkedin", "zoom", "slack", "twitch",
  "signal", "viber", "skype", "wechat", "line", "shopify", "samsung", "huawei", "xiaomi",
  "bffchat", "bff", "admin", "administrator", "root", "support", "help",
  "official", "verified", "security", "system", "moderator", "mod", "staff",
  "login", "signup", "register", "settings", "api", "www", "app", "mail", "home"
];

const FORBIDDEN_SUBSTRINGS = [
  "whatsapp", "watsapp", "facebook", "messenger", "massager", "messager",
  "discord", "google", "youtube", "instagram", "tiktok", "snapchat",
  "telegram", "twitter", "microsoft", "amazon", "netflix", "spotify",
  "openai", "chatgpt", "paypal", "apple", "bffchat", "official", "admin"
];

const DEFAULT_SETTINGS = {
  theme: "light",
  notifications: true,
  externalWhenVisible: true,
  showNotifPreview: true,
  sound: true,
  vibrate: true,
  tabBadge: true
};

const ADMIN_AVATAR_URL = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
    <defs><linearGradient id="ag" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0B66FF"/><stop offset="100%" stop-color="#032D7A"/></linearGradient></defs>
    <rect width="120" height="120" fill="url(#ag)"/>
    <circle cx="60" cy="60" r="44" fill="rgba(255,255,255,0.12)"/>
    <path d="M31 44c0-7.7 6.3-14 14-14h30c7.7 0 14 6.3 14 14v21c0 7.7-6.3 14-14 14H58l-15 11c-2.2 1.6-5.2 0-5.2-2.7V79H45c-7.7 0-14-6.3-14-14V44z" fill="#fff"/>
    <circle cx="48" cy="54.5" r="4.5" fill="#0B66FF"/>
    <circle cx="60" cy="54.5" r="4.5" fill="#0B66FF"/>
    <circle cx="72" cy="54.5" r="4.5" fill="#0B66FF"/>
  </svg>
`);

function normalizeUrlInput(raw) {
  return String(raw || "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//i, "")
    .replace(/^[a-z0-9.-]+\/\?add=/i, "")
    .replace(/^[^/]*bffchat[^/]*\//i, "")
    .replace(/^@/, "")
    .replace(/^\/+|\/+$/g, "");
}

function leetFold(slug) {
  return slug
    .replace(/0/g, "o")
    .replace(/1/g, "i")
    .replace(/3/g, "e")
    .replace(/4/g, "a")
    .replace(/5/g, "s")
    .replace(/7/g, "t")
    .replace(/@/g, "a");
}

function validateUserUrl(raw, existingUsers) {
  const slug = normalizeUrlInput(raw);
  if (!slug) return { ok: false, slug, message: "اكتب الرابط الخاص بك أولاً." };
  if (slug.length < 3) return { ok: false, slug, message: "الرابط يجب أن يكون 3 حروف على الأقل." };
  if (slug.length > 24) return { ok: false, slug, message: "الرابط يجب ألا يزيد عن 24 حرفاً." };
  if (!/^[a-z0-9][a-z0-9_-]*$/.test(slug)) {
    return { ok: false, slug, message: "استخدم حروف إنجليزية صغيرة وأرقام و _ أو - فقط." };
  }
  const folded = leetFold(slug);
  const compact = folded.replace(/[_-]/g, "");
  if (
    RESERVED_BRAND_SLUGS.includes(slug) ||
    RESERVED_BRAND_SLUGS.includes(folded) ||
    RESERVED_BRAND_SLUGS.includes(compact) ||
    FORBIDDEN_SUBSTRINGS.some(w => compact.includes(w))
  ) {
    return { ok: false, slug, message: "هذا الرابط محجوز أو يحتوي على اسم شركة/علامة تجارية ممنوع استخدامه." };
  }
  if (existingUsers.some(u => u.url === slug)) {
    return { ok: false, slug, message: "هذا الرابط مستخدم بالفعل، اختر رابطاً آخر." };
  }
  return { ok: true, slug, message: "الرابط متاح" };
}

/* ============================================================
   CRYPTO HELPERS (scrypt + SHA-256 session tokens)
   ============================================================ */
function uid(prefix = "id") {
  return `${prefix}_${Date.now().toString(36)}_${crypto.randomBytes(6).toString("hex")}`;
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || typeof storedHash !== "string" || !storedHash.includes(":")) return false;
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(String(password), salt, 64);
  const storedBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

function safeCompareString(a, b) {
  const bufA = crypto.createHash("sha256").update(String(a)).digest();
  const bufB = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(bufA, bufB);
}

function hashToken(token) {
  return crypto.createHash("sha256").update(String(token)).digest("hex");
}

function createSessionToken(userUrl) {
  const raw = crypto.randomBytes(32).toString("hex");
  db.sessions[hashToken(raw)] = {
    userUrl,
    createdAt: Date.now()
  };
  scheduleSave();
  return raw;
}

function resolveSessionUser(rawToken) {
  if (!rawToken || typeof rawToken !== "string") return null;
  const sess = db.sessions[hashToken(rawToken)];
  if (!sess) return null;
  return getUser(sess.userUrl);
}

/* ============================================================
   PERSISTENT DATABASE (ZERO BOTS / ZERO FAKE DATA)
   ============================================================ */
function createEmptyDb() {
  return {
    version: 2,
    users: [
      {
        url: ADMIN_URL,
        name: "Bffchat",
        avatar: ADMIN_AVATAR_URL,
        isAdmin: true,
        createdAt: Date.now(),
        settings: { ...DEFAULT_SETTINGS }
      }
    ],
    sessions: {},          // tokenHash -> { userUrl, createdAt }
    groups: [],            // real user-created groups only
    broadcasts: [],        // real @bffchat broadcasts only
    messages: [],          // real user messages only
    customStickers: [],    // real user-created stickers only
    contactsByUser: {},    // userUrl -> string[]
    lastSeenBroadcast: {}  // userUrl -> timestamp
  };
}

function loadDb() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
      if (parsed && Array.isArray(parsed.users)) {
        const clean = Object.assign(createEmptyDb(), parsed);
        clean.users = clean.users.filter(u => u && typeof u.url === "string");
        if (!clean.users.some(u => u.url === ADMIN_URL)) {
          clean.users.unshift(createEmptyDb().users[0]);
        }
        clean.sessions = clean.sessions || {};
        clean.groups = Array.isArray(clean.groups) ? clean.groups : [];
        clean.broadcasts = Array.isArray(clean.broadcasts) ? clean.broadcasts : [];
        clean.messages = Array.isArray(clean.messages) ? clean.messages : [];
        clean.customStickers = Array.isArray(clean.customStickers) ? clean.customStickers : [];
        clean.contactsByUser = clean.contactsByUser || {};
        clean.lastSeenBroadcast = clean.lastSeenBroadcast || {};
        return clean;
      }
    }
  } catch (err) {
    console.error("[DB] Failed to load existing db.json, creating fresh store:", err.message);
  }
  const fresh = createEmptyDb();
  persistDbSync(fresh);
  return fresh;
}

function persistDbSync(target = db) {
  const tmpFile = `${DB_FILE}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(target), "utf8");
  fs.renameSync(tmpFile, DB_FILE);
}

let db = loadDb();
let saveTimer = null;
function scheduleSave() {
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    try {
      persistDbSync();
    } catch (err) {
      console.error("[DB] Save failed:", err.message);
    }
  }, 120);
}
function flushSaveNow() {
  if (saveTimer) {
    clearTimeout(saveTimer);
    saveTimer = null;
  }
  persistDbSync();
}
process.on("SIGINT", () => { flushSaveNow(); process.exit(0); });
process.on("SIGTERM", () => { flushSaveNow(); process.exit(0); });

/* ============================================================
   MEDIA & DATA-URL STORAGE HELPERS
   ============================================================ */
const ALLOWED_MIME_EXT = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
  "audio/webm": "webm",
  "audio/ogg": "ogg",
  "audio/mp4": "mp4",
  "audio/mpeg": "mp3",
  "audio/wav": "wav",
  "audio/x-wav": "wav"
};

function saveDataUrlToDisk(dataUrl, prefix = "media") {
  if (!dataUrl || typeof dataUrl !== "string") return null;
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/s);
  if (!match) return null;
  const mime = match[1].toLowerCase().split(";")[0].trim();
  const ext = ALLOWED_MIME_EXT[mime];
  if (!ext) {
    const err = new Error("نوع الملف غير مدعوم.");
    err.status = 400;
    throw err;
  }
  const buf = Buffer.from(match[2], "base64");
  if (buf.length > MAX_UPLOAD_BYTES) {
    const err = new Error(`حجم الملف يتجاوز الحد المسموح (${MAX_UPLOAD_MB}MB).`);
    err.status = 413;
    throw err;
  }
  const filename = `${prefix}_${Date.now().toString(36)}_${crypto.randomBytes(6).toString("hex")}.${ext}`;
  const fullPath = path.join(UPLOADS_DIR, filename);
  fs.writeFileSync(fullPath, buf);
  return { url: `/uploads/${filename}`, mime, size: buf.length };
}

function isSafeMediaRef(val) {
  if (!val || typeof val !== "string") return false;
  if (val.startsWith("/uploads/")) return !val.includes("..");
  if (val.startsWith("data:image/svg+xml;")) return val.length < 32000;
  return false;
}

function sanitizeAvatar(avatar) {
  if (!avatar || typeof avatar !== "string") return "";
  if (avatar.startsWith("/uploads/") && !avatar.includes("..")) return avatar;
  if (avatar.startsWith("data:image/svg+xml;")) return avatar.slice(0, 32000);
  if (avatar.startsWith("data:image/")) {
    const saved = saveDataUrlToDisk(avatar, "av");
    return saved ? saved.url : "";
  }
  return "";
}

/* ============================================================
   USER / GROUP PROJECTIONS (PRIVACY-SAFE)
   ============================================================ */
const onlineSockets = new Map(); // userUrl -> Set<socketId>

function isUserOnline(url) {
  if (url === ADMIN_URL) return true;
  const set = onlineSockets.get(url);
  return !!(set && set.size > 0);
}

function getUser(url) {
  return db.users.find(u => u.url === url) || null;
}

function getGroup(id) {
  return db.groups.find(g => g.id === id) || null;
}

function isGroupAdmin(group, userUrl) {
  if (!group || !userUrl) return false;
  return group.creatorUrl === userUrl || (Array.isArray(group.admins) && group.admins.includes(userUrl));
}

function canEditGroupName(group, userUrl) {
  return isGroupAdmin(group, userUrl) || !!(group?.permissions?.allowMembersEditName);
}

function canEditGroupPhoto(group, userUrl) {
  return isGroupAdmin(group, userUrl) || !!(group?.permissions?.allowMembersEditPhoto);
}

function publicUser(u) {
  if (!u) return null;
  return {
    url: u.url,
    name: u.name,
    avatar: u.avatar,
    isAdmin: !!u.isAdmin,
    online: isUserOnline(u.url),
    createdAt: u.createdAt
  };
}

function selfUser(u) {
  return Object.assign(publicUser(u), {
    settings: Object.assign({ ...DEFAULT_SETTINGS }, u.settings || {})
  });
}

function getRelatedUserUrls(userUrl) {
  const related = new Set([ADMIN_URL, userUrl]);
  const contacts = db.contactsByUser[userUrl] || [];
  contacts.forEach(c => related.add(c));
  db.messages.forEach(m => {
    if (!m.groupId) {
      if (m.from === userUrl && m.to) related.add(m.to);
      if (m.to === userUrl && m.from) related.add(m.from);
    }
  });
  db.groups.forEach(g => {
    if (g.members.includes(userUrl)) {
      g.members.forEach(memberUrl => related.add(memberUrl));
    }
  });
  return related;
}

function ensureContactLink(a, b) {
  if (!a || !b || a === b || a === ADMIN_URL || b === ADMIN_URL) return;
  db.contactsByUser[a] = Array.from(new Set([...(db.contactsByUser[a] || []), b]));
}

function buildBootstrapForUser(me) {
  if (me.isAdmin) {
    // STRICT PRIVACY SHIELD: Admin receives ONLY user names, avatars, online status, and broadcasts.
    // Never private messages, never contacts, never password hashes.
    const regularUsers = db.users
      .filter(u => !u.isAdmin)
      .map(u => ({
        url: u.url,
        name: u.name,
        avatar: u.avatar,
        online: isUserOnline(u.url),
        createdAt: u.createdAt
      }));
    return {
      me: selfUser(me),
      users: regularUsers,
      groups: [],
      messages: [],
      broadcasts: db.broadcasts,
      customStickers: db.customStickers.filter(s => s.ownerUrl === ADMIN_URL),
      contacts: [],
      lastSeenBroadcast: 0
    };
  }

  const myGroupIds = new Set(db.groups.filter(g => g.members.includes(me.url)).map(g => g.id));
  const relatedUrls = getRelatedUserUrls(me.url);
  const users = db.users.filter(u => relatedUrls.has(u.url)).map(publicUser);
  const groups = db.groups.filter(g => myGroupIds.has(g.id));
  const messages = db.messages.filter(m => {
    if (m.groupId) return myGroupIds.has(m.groupId);
    return m.from === me.url || m.to === me.url;
  });
  const contacts = Array.from(new Set([
    ...(db.contactsByUser[me.url] || []).filter(u => u !== ADMIN_URL && !!getUser(u))
  ]));

  return {
    me: selfUser(me),
    users,
    groups,
    messages,
    broadcasts: db.broadcasts,
    customStickers: db.customStickers.filter(s => s.ownerUrl === me.url),
    contacts,
    lastSeenBroadcast: db.lastSeenBroadcast[me.url] || 0
  };
}

function pushGroupSystemMessage(group, text) {
  const sysMsg = {
    id: uid("mg"),
    groupId: group.id,
    from: "system",
    type: "system",
    text,
    createdAt: Date.now(),
    readBy: [],
    reactions: {}
  };
  db.messages.push(sysMsg);
  return sysMsg;
}

/* ============================================================
   RATE LIMITER (LIGHTWEIGHT, IN-MEMORY)
   ============================================================ */
const authAttempts = new Map(); // ip -> { count, resetAt }
function checkAuthRateLimit(req, res, next) {
  const ip = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  let entry = authAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    entry = { count: 0, resetAt: now + 60 * 1000 };
    authAttempts.set(ip, entry);
  }
  entry.count += 1;
  if (entry.count > 30) {
    return res.status(429).json({ error: "محاولات كثيرة جداً، انتظر دقيقة وجرب مرة أخرى." });
  }
  next();
}
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of authAttempts.entries()) {
    if (now > v.resetAt) authAttempts.delete(k);
  }
}, 120 * 1000).unref();

/* ============================================================
   EXPRESS & SOCKET.IO SETUP
   ============================================================ */
const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  maxHttpBufferSize: MAX_UPLOAD_BYTES,
  pingTimeout: 25000,
  pingInterval: 10000
});

app.disable("x-powered-by");
app.use(express.json({ limit: MAX_JSON_BODY }));

// Basic security headers
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "same-origin");
  next();
});

// Serve uploads with safe headers
app.use("/uploads", express.static(UPLOADS_DIR, {
  fallthrough: false,
  maxAge: "30d",
  setHeaders: res => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "public, max-age=2592000, immutable");
  }
}));

// Static web app
app.use(express.static(PUBLIC_DIR, {
  index: "index.html",
  setHeaders: (res, filePath) => {
    if (filePath.endsWith("sw.js") || filePath.endsWith("index.html")) {
      res.setHeader("Cache-Control", "no-cache");
    }
  }
}));

function emitToUser(userUrl, event, payload) {
  io.to(`user:${userUrl}`).emit(event, payload);
}

function emitToUsers(userUrls, event, payload) {
  const seen = new Set();
  for (const url of userUrls) {
    if (!url || seen.has(url)) continue;
    seen.add(url);
    io.to(`user:${url}`).emit(event, payload);
  }
}

function emitPresenceChange(userUrl, online) {
  const related = getRelatedUserUrls(userUrl);
  related.delete(userUrl);
  emitToUsers(related, "presence:update", { url: userUrl, online });
  emitToUser(ADMIN_URL, "presence:update", { url: userUrl, online });
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  const user = resolveSessionUser(token);
  if (!user) {
    return res.status(401).json({ error: "يجب تسجيل الدخول أولاً." });
  }
  req.user = user;
  req.token = token;
  next();
}

function requireAdmin(req, res, next) {
  if (!req.user || !req.user.isAdmin) {
    return res.status(403).json({ error: "هذه الصلاحية خاصة بحساب @bffchat الرسمي فقط." });
  }
  next();
}

function requireRegularUser(req, res, next) {
  if (!req.user || req.user.isAdmin) {
    return res.status(403).json({ error: "هذا الإجراء متاح للمستخدمين فقط." });
  }
  next();
}

/* ============================================================
   HEALTH & PUBLIC CONFIG
   ============================================================ */
app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    version: "2.0.0",
    adminConfigured: Boolean(ADMIN_PASSWORD),
    maxUploadMb: MAX_UPLOAD_MB
  });
});

app.get("/api/url/check", (req, res) => {
  const result = validateUserUrl(req.query.slug || "", db.users);
  res.json(result);
});

/* ============================================================
   AUTH ROUTES
   ============================================================ */
app.post("/api/auth/signup", checkAuthRateLimit, (req, res) => {
  try {
    const name = String(req.body?.name || "").trim().slice(0, 28);
    const password = String(req.body?.password || "");
    const check = validateUserUrl(req.body?.url, db.users);
    if (!check.ok) return res.status(400).json({ error: check.message });
    if (!name) return res.status(400).json({ error: "اكتب اسم المستخدم." });
    if (password.length < 4) return res.status(400).json({ error: "كلمة المرور يجب أن تكون 4 أحرف أو أرقام على الأقل." });

    const avatar = sanitizeAvatar(req.body?.avatar);
    const newUser = {
      url: check.slug,
      name,
      passwordHash: hashPassword(password),
      avatar,
      isAdmin: false,
      createdAt: Date.now(),
      settings: { ...DEFAULT_SETTINGS }
    };
    db.users.push(newUser);
    db.contactsByUser[newUser.url] = [];
    const token = createSessionToken(newUser.url);
    flushSaveNow();

    // Notify @bffchat admin with privacy-safe fields ONLY (name, avatar, online)
    emitToUser(ADMIN_URL, "admin:user_joined", {
      url: newUser.url,
      name: newUser.name,
      avatar: newUser.avatar,
      online: true,
      createdAt: newUser.createdAt
    });

    res.status(201).json({
      token,
      bootstrap: buildBootstrapForUser(newUser)
    });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || "حدث خطأ أثناء إنشاء الحساب." });
  }
});

app.post("/api/auth/login", checkAuthRateLimit, (req, res) => {
  const rawId = String(req.body?.identifier || "").trim();
  const password = String(req.body?.password || "");
  const norm = normalizeUrlInput(rawId);
  if (!rawId || !password) {
    return res.status(400).json({ error: "أدخل الرابط/الاسم وكلمة المرور." });
  }
  const user = db.users.find(u => !u.isAdmin && (u.url === norm || u.name.toLowerCase() === rawId.toLowerCase()));
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({ error: "بيانات الدخول غير صحيحة." });
  }
  const token = createSessionToken(user.url);
  flushSaveNow();
  res.json({
    token,
    bootstrap: buildBootstrapForUser(user)
  });
});

app.post("/api/auth/admin-login", checkAuthRateLimit, (req, res) => {
  if (!ADMIN_PASSWORD) {
    return res.status(503).json({
      error: "حساب الإدارة @bffchat غير مفعّل بعد. يجب ضبط متغير البيئة ADMIN_PASSWORD على السيرفر."
    });
  }
  const password = String(req.body?.password || "");
  if (!password || !safeCompareString(password, ADMIN_PASSWORD)) {
    return res.status(401).json({ error: "كلمة مرور الأدمن غير صحيحة." });
  }
  const admin = getUser(ADMIN_URL);
  const token = createSessionToken(ADMIN_URL);
  flushSaveNow();
  res.json({
    token,
    bootstrap: buildBootstrapForUser(admin)
  });
});

app.post("/api/auth/logout", requireAuth, (req, res) => {
  delete db.sessions[hashToken(req.token)];
  scheduleSave();
  res.json({ ok: true });
});

app.get("/api/me/bootstrap", requireAuth, (req, res) => {
  res.json(buildBootstrapForUser(req.user));
});

app.patch("/api/me", requireAuth, (req, res) => {
  try {
    const me = req.user;
    if (typeof req.body?.name === "string" && !me.isAdmin) {
      const cleanName = req.body.name.trim().slice(0, 28);
      if (cleanName) me.name = cleanName;
    }
    if (typeof req.body?.avatar === "string" && !me.isAdmin) {
      const nextAv = sanitizeAvatar(req.body.avatar);
      if (nextAv) me.avatar = nextAv;
    }
    if (req.body?.settings && typeof req.body.settings === "object") {
      me.settings = Object.assign({ ...DEFAULT_SETTINGS }, me.settings || {});
      for (const k of Object.keys(DEFAULT_SETTINGS)) {
        if (k === "theme") {
          if (req.body.settings.theme === "dark" || req.body.settings.theme === "light") {
            me.settings.theme = req.body.settings.theme;
          }
        } else if (typeof req.body.settings[k] === "boolean") {
          me.settings[k] = req.body.settings[k];
        }
      }
    }
    scheduleSave();

    const pub = publicUser(me);
    if (!me.isAdmin) {
      const related = getRelatedUserUrls(me.url);
      emitToUsers(related, "user:updated", pub);
      emitToUser(ADMIN_URL, "user:updated", pub);
    }
    res.json({ me: selfUser(me) });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || "تعذر تحديث الحساب." });
  }
});

/* ============================================================
   UPLOADS & CUSTOM STICKERS
   ============================================================ */
app.post("/api/uploads", requireAuth, (req, res) => {
  try {
    const dataUrl = req.body?.dataUrl;
    const saved = saveDataUrlToDisk(dataUrl, req.body?.kind || "media");
    if (!saved) return res.status(400).json({ error: "ملف غير صالح." });
    res.status(201).json(saved);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || "تعذر رفع الملف." });
  }
});

app.get("/api/stickers", requireAuth, (req, res) => {
  res.json({
    stickers: db.customStickers.filter(s => s.ownerUrl === req.user.url)
  });
});

app.post("/api/stickers", requireAuth, (req, res) => {
  try {
    const name = String(req.body?.name || "ملصق مخصص").trim().slice(0, 32);
    const saved = saveDataUrlToDisk(req.body?.dataUrl, "stk");
    if (!saved || !saved.mime.startsWith("image/")) {
      return res.status(400).json({ error: "صورة الملصق غير صالحة." });
    }
    const sticker = {
      id: uid("cst"),
      name,
      dataUrl: saved.url,
      ownerUrl: req.user.url,
      createdAt: Date.now()
    };
    db.customStickers.push(sticker);
    scheduleSave();
    res.status(201).json({ sticker });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || "تعذر حفظ الملصق." });
  }
});

app.delete("/api/stickers/:id", requireAuth, (req, res) => {
  const idx = db.customStickers.findIndex(s => s.id === req.params.id && s.ownerUrl === req.user.url);
  if (idx < 0) return res.status(404).json({ error: "الملصق غير موجود." });
  db.customStickers.splice(idx, 1);
  scheduleSave();
  res.json({ ok: true });
});

/* ============================================================
   USER LOOKUP & CONTACTS
   ============================================================ */
app.get("/api/users/lookup/:slug", requireAuth, requireRegularUser, (req, res) => {
  const slug = normalizeUrlInput(req.params.slug);
  if (slug === ADMIN_URL) {
    return res.json({ user: publicUser(getUser(ADMIN_URL)) });
  }
  const found = db.users.find(u => !u.isAdmin && u.url === slug);
  if (!found) {
    return res.status(404).json({ error: "لا يوجد مستخدم بهذا الرابط. تأكد من الرابط مع صديقك." });
  }
  res.json({ user: publicUser(found) });
});

app.post("/api/contacts", requireAuth, requireRegularUser, (req, res) => {
  const me = req.user;
  const slug = normalizeUrlInput(req.body?.url);
  if (slug === ADMIN_URL) {
    return res.json({ user: publicUser(getUser(ADMIN_URL)) });
  }
  if (slug === me.url) {
    return res.status(400).json({ error: "ده رابطك الشخصي! اكتب رابط صديقك." });
  }
  const found = db.users.find(u => !u.isAdmin && u.url === slug);
  if (!found) {
    return res.status(404).json({ error: "لا يوجد مستخدم بهذا الرابط. شارك رابط التطبيق معه ليسجّل أولاً." });
  }
  ensureContactLink(me.url, found.url);
  scheduleSave();
  res.json({ user: publicUser(found) });
});

/* ============================================================
   MESSAGES (DM & GROUP)
   ============================================================ */
function buildMessagePayload(me, body) {
  const allowedTypes = ["text", "image", "video", "voice", "sticker", "custom_sticker"];
  const type = allowedTypes.includes(body?.type) ? body.type : "text";
  const msg = {
    id: uid("m"),
    from: me.url,
    type,
    createdAt: Date.now(),
    reactions: {}
  };

  if (body?.replyTo && typeof body.replyTo === "object" && body.replyTo.id) {
    msg.replyTo = {
      id: String(body.replyTo.id),
      from: String(body.replyTo.from || ""),
      preview: String(body.replyTo.preview || "").slice(0, 120)
    };
  }

  if (type === "text") {
    const text = String(body.text || "").trim().slice(0, 4000);
    if (!text) {
      const err = new Error("الرسالة فارغة.");
      err.status = 400;
      throw err;
    }
    msg.text = text;
  } else if (type === "sticker") {
    msg.stickerId = String(body.stickerId || "").slice(0, 64);
    msg.text = String(body.text || "ملصق").slice(0, 100);
  } else if (type === "custom_sticker") {
    let ref = body.stickerDataUrl;
    if (ref && ref.startsWith("data:image/")) {
      ref = saveDataUrlToDisk(ref, "stk").url;
    }
    if (!isSafeMediaRef(ref)) {
      const err = new Error("الملصق غير صالح.");
      err.status = 400;
      throw err;
    }
    msg.stickerDataUrl = ref;
    msg.text = String(body.text || "ملصق مخصص").slice(0, 100);
  } else if (type === "image" || type === "video") {
    let ref = body.dataUrl;
    if (ref && ref.startsWith("data:")) {
      ref = saveDataUrlToDisk(ref, type === "image" ? "img" : "vid").url;
    }
    if (!isSafeMediaRef(ref)) {
      const err = new Error("الملف غير صالح.");
      err.status = 400;
      throw err;
    }
    msg.dataUrl = ref;
    msg.caption = String(body.caption || "").trim().slice(0, 500);
    msg.text = msg.caption || (type === "image" ? "صورة" : "فيديو");
  } else if (type === "voice") {
    let ref = body.audioData;
    if (ref && ref.startsWith("data:audio/")) {
      ref = saveDataUrlToDisk(ref, "voice").url;
    }
    if (!isSafeMediaRef(ref)) {
      const err = new Error("التسجيل الصوتي غير صالح.");
      err.status = 400;
      throw err;
    }
    msg.audioData = ref;
    msg.duration = Math.max(1, Math.min(600, Math.round(Number(body.duration) || 1)));
    msg.text = "رسالة صوتية";
  }

  return msg;
}

app.post("/api/messages/dm", requireAuth, requireRegularUser, (req, res) => {
  try {
    const me = req.user;
    const toUrl = normalizeUrlInput(req.body?.to);
    if (toUrl === ADMIN_URL) {
      return res.status(403).json({ error: "لا يمكن إرسال رسائل إلى حساب @bffchat الرسمي." });
    }
    const peer = db.users.find(u => !u.isAdmin && u.url === toUrl);
    if (!peer) {
      return res.status(404).json({ error: "المستخدم غير موجود." });
    }
    if (peer.url === me.url) {
      return res.status(400).json({ error: "لا يمكنك مراسلة نفسك." });
    }

    const msg = buildMessagePayload(me, req.body);
    msg.to = peer.url;
    msg.read = false;

    db.messages.push(msg);
    ensureContactLink(me.url, peer.url);
    ensureContactLink(peer.url, me.url);
    scheduleSave();

    const payload = { message: msg, sender: publicUser(me) };
    emitToUser(me.url, "message:new", payload);
    emitToUser(peer.url, "message:new", payload);
    res.status(201).json({ message: msg });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || "تعذر إرسال الرسالة." });
  }
});

app.post("/api/messages/group", requireAuth, requireRegularUser, (req, res) => {
  try {
    const me = req.user;
    const groupId = String(req.body?.groupId || "");
    const group = getGroup(groupId);
    if (!group) return res.status(404).json({ error: "الجروب غير موجود." });
    if (!group.members.includes(me.url)) {
      return res.status(403).json({ error: "أنت لست عضواً في هذا الجروب." });
    }

    const msg = buildMessagePayload(me, req.body);
    msg.id = uid("mg");
    msg.groupId = group.id;
    msg.readBy = [me.url];

    db.messages.push(msg);
    scheduleSave();

    emitToUsers(group.members, "message:new", { message: msg, sender: publicUser(me) });
    res.status(201).json({ message: msg });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || "تعذر إرسال الرسالة." });
  }
});

app.post("/api/chats/dm/:peerUrl/read", requireAuth, requireRegularUser, (req, res) => {
  const me = req.user;
  const peerUrl = normalizeUrlInput(req.params.peerUrl);
  if (peerUrl === ADMIN_URL) {
    const now = Date.now();
    db.lastSeenBroadcast[me.url] = now;
    scheduleSave();
    return res.json({ ok: true, lastSeenBroadcast: now });
  }
  const updatedIds = [];
  db.messages.forEach(m => {
    if (!m.groupId && m.from === peerUrl && m.to === me.url && !m.read) {
      m.read = true;
      updatedIds.push(m.id);
    }
  });
  if (updatedIds.length > 0) {
    scheduleSave();
    emitToUser(peerUrl, "chat:read", { chatType: "dm", by: me.url, messageIds: updatedIds });
  }
  res.json({ ok: true, updatedIds });
});

app.post("/api/chats/group/:groupId/read", requireAuth, requireRegularUser, (req, res) => {
  const me = req.user;
  const group = getGroup(req.params.groupId);
  if (!group || !group.members.includes(me.url)) {
    return res.status(404).json({ error: "الجروب غير موجود." });
  }
  const updatedIds = [];
  db.messages.forEach(m => {
    if (m.groupId === group.id) {
      m.readBy = Array.isArray(m.readBy) ? m.readBy : [];
      if (!m.readBy.includes(me.url)) {
        m.readBy.push(me.url);
        updatedIds.push(m.id);
      }
    }
  });
  if (updatedIds.length > 0) {
    scheduleSave();
    emitToUsers(group.members, "chat:read", { chatType: "group", groupId: group.id, by: me.url, messageIds: updatedIds });
  }
  res.json({ ok: true, updatedIds });
});

app.post("/api/messages/:id/react", requireAuth, requireRegularUser, (req, res) => {
  const me = req.user;
  const emoji = String(req.body?.emoji || "").trim().slice(0, 12);
  if (!emoji) return res.status(400).json({ error: "إيموجي غير صالح." });

  const msg = db.messages.find(m => m.id === req.params.id);
  if (!msg) return res.status(404).json({ error: "الرسالة غير موجودة." });

  let recipients = [];
  if (msg.groupId) {
    const grp = getGroup(msg.groupId);
    if (!grp || !grp.members.includes(me.url)) return res.status(403).json({ error: "غير مصرح." });
    recipients = grp.members;
  } else {
    if (msg.from !== me.url && msg.to !== me.url) return res.status(403).json({ error: "غير مصرح." });
    recipients = [msg.from, msg.to];
  }

  msg.reactions = msg.reactions || {};
  msg.reactions[emoji] = Array.isArray(msg.reactions[emoji]) ? msg.reactions[emoji] : [];
  if (msg.reactions[emoji].includes(me.url)) {
    msg.reactions[emoji] = msg.reactions[emoji].filter(u => u !== me.url);
  } else {
    msg.reactions[emoji].push(me.url);
  }
  scheduleSave();

  emitToUsers(recipients, "message:reaction", { messageId: msg.id, reactions: msg.reactions });
  res.json({ reactions: msg.reactions });
});

app.delete("/api/messages/:id", requireAuth, requireRegularUser, (req, res) => {
  const me = req.user;
  const idx = db.messages.findIndex(m => m.id === req.params.id);
  if (idx < 0) return res.status(404).json({ error: "الرسالة غير موجودة." });
  const msg = db.messages[idx];

  let recipients = [];
  let canDelete = msg.from === me.url;
  if (msg.groupId) {
    const grp = getGroup(msg.groupId);
    if (!grp || !grp.members.includes(me.url)) return res.status(403).json({ error: "غير مصرح." });
    if (isGroupAdmin(grp, me.url)) canDelete = true;
    recipients = grp.members;
  } else {
    if (!canDelete) return res.status(403).json({ error: "لا يمكنك حذف رسالة شخص آخر." });
    recipients = [msg.from, msg.to];
  }

  if (!canDelete) return res.status(403).json({ error: "لا يمكنك حذف هذه الرسالة." });
  db.messages.splice(idx, 1);
  scheduleSave();

  emitToUsers(recipients, "message:deleted", { messageId: msg.id });
  res.json({ ok: true });
});

/* ============================================================
   GROUPS (REAL MEMBERS & SERVER-ENFORCED PERMISSIONS)
   ============================================================ */
app.post("/api/groups", requireAuth, requireRegularUser, (req, res) => {
  try {
    const me = req.user;
    const name = String(req.body?.name || "").trim().slice(0, 42);
    const description = String(req.body?.description || "").trim().slice(0, 140);
    if (!name) return res.status(400).json({ error: "اكتب اسم الجروب." });

    const requestedMembers = Array.isArray(req.body?.members) ? req.body.members : [];
    const validMembers = new Set([me.url]);
    for (const raw of requestedMembers) {
      const slug = normalizeUrlInput(raw);
      const u = db.users.find(x => !x.isAdmin && x.url === slug);
      if (u) validMembers.add(u.url);
    }

    const avatar = sanitizeAvatar(req.body?.avatar);
    const group = {
      id: uid("grp"),
      name,
      description,
      avatar,
      creatorUrl: me.url,
      admins: [me.url],
      members: Array.from(validMembers),
      permissions: {
        allowMembersEditName: req.body?.permissions?.allowMembersEditName !== false,
        allowMembersEditPhoto: req.body?.permissions?.allowMembersEditPhoto !== false
      },
      createdAt: Date.now()
    };

    db.groups.push(group);
    const sysMsg = pushGroupSystemMessage(group, `تم إنشاء جروب «${name}» بواسطة ${me.name}`);
    scheduleSave();

    const memberUsers = group.members.map(u => publicUser(getUser(u))).filter(Boolean);
    emitToUsers(group.members, "group:updated", { group, users: memberUsers });
    emitToUsers(group.members, "message:new", { message: sysMsg });

    res.status(201).json({ group, systemMessage: sysMsg });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || "تعذر إنشاء الجروب." });
  }
});

app.patch("/api/groups/:id", requireAuth, requireRegularUser, (req, res) => {
  try {
    const me = req.user;
    const group = getGroup(req.params.id);
    if (!group || !group.members.includes(me.url)) {
      return res.status(404).json({ error: "الجروب غير موجود." });
    }

    const sysMsgs = [];
    if (typeof req.body?.name === "string") {
      const nextName = req.body.name.trim().slice(0, 42);
      if (nextName && nextName !== group.name) {
        if (!canEditGroupName(group, me.url)) {
          return res.status(403).json({ error: "تغيير اسم الجروب مسموح للمشرفين فقط." });
        }
        group.name = nextName;
        sysMsgs.push(pushGroupSystemMessage(group, `قام ${me.name} بتغيير اسم الجروب إلى «${nextName}»`));
      }
    }

    if (typeof req.body?.description === "string") {
      const nextDesc = req.body.description.trim().slice(0, 140);
      if (nextDesc !== group.description) {
        if (!isGroupAdmin(group, me.url)) {
          return res.status(403).json({ error: "تعديل وصف الجروب مسموح للمشرفين فقط." });
        }
        group.description = nextDesc;
      }
    }

    if (typeof req.body?.avatar === "string" && req.body.avatar) {
      if (!canEditGroupPhoto(group, me.url)) {
        return res.status(403).json({ error: "تغيير صورة الجروب مسموح للمشرفين فقط." });
      }
      const nextAv = sanitizeAvatar(req.body.avatar);
      if (nextAv) {
        group.avatar = nextAv;
        sysMsgs.push(pushGroupSystemMessage(group, `قام ${me.name} بتغيير صورة الجروب`));
      }
    }

    if (req.body?.permissions && typeof req.body.permissions === "object") {
      if (!isGroupAdmin(group, me.url)) {
        return res.status(403).json({ error: "تعديل الأذونات مسموح للمشرفين فقط." });
      }
      group.permissions = group.permissions || { allowMembersEditName: true, allowMembersEditPhoto: true };
      if (typeof req.body.permissions.allowMembersEditName === "boolean" &&
          req.body.permissions.allowMembersEditName !== group.permissions.allowMembersEditName) {
        group.permissions.allowMembersEditName = req.body.permissions.allowMembersEditName;
        sysMsgs.push(pushGroupSystemMessage(
          group,
          group.permissions.allowMembersEditName
            ? `سمح ${me.name} لكل الأعضاء بتغيير اسم الجروب`
            : `قصر ${me.name} تغيير اسم الجروب على المشرفين فقط`
        ));
      }
      if (typeof req.body.permissions.allowMembersEditPhoto === "boolean" &&
          req.body.permissions.allowMembersEditPhoto !== group.permissions.allowMembersEditPhoto) {
        group.permissions.allowMembersEditPhoto = req.body.permissions.allowMembersEditPhoto;
        sysMsgs.push(pushGroupSystemMessage(
          group,
          group.permissions.allowMembersEditPhoto
            ? `سمح ${me.name} لكل الأعضاء بتغيير صورة الجروب`
            : `قصر ${me.name} تغيير صورة الجروب على المشرفين فقط`
        ));
      }
    }

    scheduleSave();
    emitToUsers(group.members, "group:updated", { group });
    sysMsgs.forEach(m => emitToUsers(group.members, "message:new", { message: m }));
    res.json({ group, systemMessages: sysMsgs });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || "تعذر تعديل الجروب." });
  }
});

app.post("/api/groups/:id/members", requireAuth, requireRegularUser, (req, res) => {
  const me = req.user;
  const group = getGroup(req.params.id);
  if (!group || !group.members.includes(me.url)) {
    return res.status(404).json({ error: "الجروب غير موجود." });
  }
  if (!isGroupAdmin(group, me.url)) {
    return res.status(403).json({ error: "إضافة الأعضاء مسموحة للمشرفين فقط." });
  }
  const slug = normalizeUrlInput(req.body?.url);
  const found = db.users.find(u => !u.isAdmin && u.url === slug);
  if (!found) {
    return res.status(404).json({ error: "لا يوجد مستخدم بهذا الرابط." });
  }
  if (group.members.includes(found.url)) {
    return res.status(409).json({ error: `${found.name} عضو بالفعل في الجروب.` });
  }

  group.members.push(found.url);
  const sysMsg = pushGroupSystemMessage(group, `أضاف ${me.name} العضو ${found.name} إلى الجروب`);
  scheduleSave();

  const memberUsers = group.members.map(u => publicUser(getUser(u))).filter(Boolean);
  emitToUsers(group.members, "group:updated", { group, users: memberUsers });
  emitToUsers(group.members, "message:new", { message: sysMsg });
  res.status(201).json({ group, addedUser: publicUser(found), systemMessage: sysMsg });
});

app.post("/api/groups/:id/admins/:memberUrl", requireAuth, requireRegularUser, (req, res) => {
  const me = req.user;
  const group = getGroup(req.params.id);
  if (!group || !group.members.includes(me.url)) {
    return res.status(404).json({ error: "الجروب غير موجود." });
  }
  if (!isGroupAdmin(group, me.url)) {
    return res.status(403).json({ error: "إدارة المشرفين متاحة للمشرفين فقط." });
  }
  const targetUrl = normalizeUrlInput(req.params.memberUrl);
  if (targetUrl === group.creatorUrl) {
    return res.status(400).json({ error: "لا يمكن تغيير صلاحية منشئ الجروب." });
  }
  const target = getUser(targetUrl);
  if (!target || !group.members.includes(targetUrl)) {
    return res.status(404).json({ error: "العضو غير موجود في الجروب." });
  }

  group.admins = Array.isArray(group.admins) ? group.admins : [];
  let sysMsg;
  if (group.admins.includes(targetUrl)) {
    group.admins = group.admins.filter(u => u !== targetUrl);
    sysMsg = pushGroupSystemMessage(group, `أزال ${me.name} صلاحية المشرف من ${target.name}`);
  } else {
    group.admins.push(targetUrl);
    sysMsg = pushGroupSystemMessage(group, `قام ${me.name} بترقية ${target.name} إلى مشرف`);
  }
  scheduleSave();
  emitToUsers(group.members, "group:updated", { group });
  emitToUsers(group.members, "message:new", { message: sysMsg });
  res.json({ group, systemMessage: sysMsg });
});

app.delete("/api/groups/:id/members/:memberUrl", requireAuth, requireRegularUser, (req, res) => {
  const me = req.user;
  const group = getGroup(req.params.id);
  if (!group || !group.members.includes(me.url)) {
    return res.status(404).json({ error: "الجروب غير موجود." });
  }
  const targetUrl = normalizeUrlInput(req.params.memberUrl);
  const isSelf = targetUrl === me.url;
  if (!isSelf && !isGroupAdmin(group, me.url)) {
    return res.status(403).json({ error: "إخراج الأعضاء مسموح للمشرفين فقط." });
  }
  if (targetUrl === group.creatorUrl && !isSelf) {
    return res.status(400).json({ error: "لا يمكن إخراج منشئ الجروب." });
  }
  if (!group.members.includes(targetUrl)) {
    return res.status(404).json({ error: "العضو غير موجود في الجروب." });
  }

  const targetUser = getUser(targetUrl);
  group.members = group.members.filter(u => u !== targetUrl);
  group.admins = (group.admins || []).filter(u => u !== targetUrl);

  if (group.members.length === 0) {
    db.groups = db.groups.filter(g => g.id !== group.id);
    db.messages = db.messages.filter(m => m.groupId !== group.id);
    scheduleSave();
    emitToUser(targetUrl, "group:removed", { groupId: group.id });
    return res.json({ ok: true, deleted: true });
  }

  if (group.creatorUrl === targetUrl) {
    group.creatorUrl = group.admins[0] || group.members[0];
    if (!group.admins.includes(group.creatorUrl)) group.admins.push(group.creatorUrl);
  }

  const sysMsg = pushGroupSystemMessage(
    group,
    isSelf
      ? `غادر ${me.name} الجروب`
      : `قام ${me.name} بإزالة ${targetUser ? targetUser.name : targetUrl} من الجروب`
  );
  scheduleSave();

  emitToUser(targetUrl, "group:removed", { groupId: group.id });
  emitToUsers(group.members, "group:updated", { group });
  emitToUsers(group.members, "message:new", { message: sysMsg });
  res.json({ ok: true, group });
});

app.delete("/api/groups/:id", requireAuth, requireRegularUser, (req, res) => {
  const me = req.user;
  const group = getGroup(req.params.id);
  if (!group) return res.status(404).json({ error: "الجروب غير موجود." });
  if (group.creatorUrl !== me.url) {
    return res.status(403).json({ error: "حذف الجروب مسموح لمنشئ الجروب فقط." });
  }
  const formerMembers = [...group.members];
  db.groups = db.groups.filter(g => g.id !== group.id);
  db.messages = db.messages.filter(m => m.groupId !== group.id);
  scheduleSave();
  emitToUsers(formerMembers, "group:removed", { groupId: group.id });
  res.json({ ok: true });
});

/* ============================================================
   @bffchat ADMIN CONSOLE (STRICT PRIVACY SHIELD)
   ============================================================ */
app.get("/api/admin/users", requireAuth, requireAdmin, (req, res) => {
  // Returns strictly name, avatar, online status, url, createdAt.
  // ZERO access to messages, contacts, groups, or password hashes.
  const users = db.users
    .filter(u => !u.isAdmin)
    .map(u => ({
      url: u.url,
      name: u.name,
      avatar: u.avatar,
      online: isUserOnline(u.url),
      createdAt: u.createdAt
    }));
  res.json({ users });
});

app.post("/api/admin/broadcasts", requireAuth, requireAdmin, (req, res) => {
  try {
    const allowed = ["text", "image", "video", "voice", "sticker", "custom_sticker"];
    const type = allowed.includes(req.body?.type) ? req.body.type : "text";
    const bc = {
      id: uid("bc"),
      type,
      createdAt: Date.now()
    };

    if (type === "text") {
      const text = String(req.body.text || "").trim().slice(0, 4000);
      if (!text) return res.status(400).json({ error: "اكتب نص التحديث أولاً." });
      bc.text = text;
    } else if (type === "sticker") {
      bc.stickerId = String(req.body.stickerId || "").slice(0, 64);
      bc.text = String(req.body.text || "ملصق رسمي").slice(0, 100);
    } else if (type === "custom_sticker") {
      let ref = req.body.stickerDataUrl;
      if (ref && ref.startsWith("data:image/")) {
        ref = saveDataUrlToDisk(ref, "bc_stk").url;
      }
      if (!isSafeMediaRef(ref)) return res.status(400).json({ error: "الملصق غير صالح." });
      bc.stickerDataUrl = ref;
      bc.text = String(req.body.text || "ملصق رسمي").slice(0, 100);
    } else if (type === "image" || type === "video") {
      let ref = req.body.dataUrl;
      if (ref && ref.startsWith("data:")) {
        ref = saveDataUrlToDisk(ref, type === "image" ? "bc_img" : "bc_vid").url;
      }
      if (!isSafeMediaRef(ref)) return res.status(400).json({ error: "الملف غير صالح." });
      bc.dataUrl = ref;
      bc.caption = String(req.body.caption || "").trim().slice(0, 500);
      bc.text = bc.caption || (type === "image" ? "صورة" : "فيديو");
    } else if (type === "voice") {
      let ref = req.body.audioData;
      if (ref && ref.startsWith("data:audio/")) {
        ref = saveDataUrlToDisk(ref, "bc_voice").url;
      }
      if (!isSafeMediaRef(ref)) return res.status(400).json({ error: "التسجيل الصوتي غير صالح." });
      bc.audioData = ref;
      bc.duration = Math.max(1, Math.min(600, Math.round(Number(req.body.duration) || 1)));
      bc.text = String(req.body.text || "بث صوتي رسمي من @bffchat").slice(0, 120);
    }

    db.broadcasts.push(bc);
    scheduleSave();

    io.emit("broadcast:new", { broadcast: bc });
    res.status(201).json({ broadcast: bc });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || "تعذر إرسال التحديث." });
  }
});

app.delete("/api/admin/broadcasts/:id", requireAuth, requireAdmin, (req, res) => {
  const idx = db.broadcasts.findIndex(b => b.id === req.params.id);
  if (idx < 0) return res.status(404).json({ error: "الإعلان غير موجود." });
  const [removed] = db.broadcasts.splice(idx, 1);
  scheduleSave();
  io.emit("broadcast:deleted", { id: removed.id });
  res.json({ ok: true });
});

/* ============================================================
   SPA FALLBACK FOR INVITE LINKS (/<slug> or /?add=<slug>)
   ============================================================ */
app.get("*", (req, res) => {
  if (req.path.startsWith("/api/") || req.path.startsWith("/uploads/")) {
    return res.status(404).json({ error: "غير موجود." });
  }
  res.sendFile(path.join(PUBLIC_DIR, "index.html"));
});

/* ============================================================
   SOCKET.IO AUTHENTICATION & REAL-TIME EVENTS
   ============================================================ */
io.use((socket, next) => {
  const token = socket.handshake.auth?.token || "";
  const user = resolveSessionUser(token);
  if (!user) return next(new Error("UNAUTHORIZED"));
  socket.userUrl = user.url;
  socket.isAdmin = !!user.isAdmin;
  next();
});

io.on("connection", socket => {
  const url = socket.userUrl;
  socket.join(`user:${url}`);

  let set = onlineSockets.get(url);
  const wasOffline = !set || set.size === 0;
  if (!set) {
    set = new Set();
    onlineSockets.set(url, set);
  }
  set.add(socket.id);

  if (wasOffline && !socket.isAdmin) {
    emitPresenceChange(url, true);
  }

  // Real typing indicators
  socket.on("typing:start", payload => {
    if (socket.isAdmin || !payload) return;
    if (payload.chatType === "dm") {
      const toUrl = normalizeUrlInput(payload.chatId);
      if (toUrl && toUrl !== ADMIN_URL && toUrl !== url) {
        emitToUser(toUrl, "typing:update", { chatType: "dm", from: url, typing: true });
      }
    } else if (payload.chatType === "group") {
      const grp = getGroup(payload.chatId);
      if (grp && grp.members.includes(url)) {
        const others = grp.members.filter(m => m !== url);
        emitToUsers(others, "typing:update", { chatType: "group", groupId: grp.id, from: url, typing: true });
      }
    }
  });

  socket.on("typing:stop", payload => {
    if (socket.isAdmin || !payload) return;
    if (payload.chatType === "dm") {
      const toUrl = normalizeUrlInput(payload.chatId);
      if (toUrl && toUrl !== ADMIN_URL && toUrl !== url) {
        emitToUser(toUrl, "typing:update", { chatType: "dm", from: url, typing: false });
      }
    } else if (payload.chatType === "group") {
      const grp = getGroup(payload.chatId);
      if (grp && grp.members.includes(url)) {
        const others = grp.members.filter(m => m !== url);
        emitToUsers(others, "typing:update", { chatType: "group", groupId: grp.id, from: url, typing: false });
      }
    }
  });

  socket.on("disconnect", () => {
    const s = onlineSockets.get(url);
    if (s) {
      s.delete(socket.id);
      if (s.size === 0) {
        onlineSockets.delete(url);
        if (!socket.isAdmin) {
          emitPresenceChange(url, false);
        }
      }
    }
  });
});

/* ============================================================
   START SERVER
   ============================================================ */
server.listen(PORT, HOST, () => {
  console.log(`\n🚀 Bffchat v2 (Real Users Server) running on http://${HOST}:${PORT}`);
  console.log(`📁 Data directory: ${DATA_DIR}`);
  console.log(`👥 Registered real users: ${db.users.filter(u => !u.isAdmin).length}`);
  if (!ADMIN_PASSWORD) {
    console.warn(`⚠️  ADMIN_PASSWORD is not set — @bffchat admin login is disabled until you set it.`);
  } else {
    console.log(`🛡️  @bffchat admin account enabled (password read securely from env).`);
  }
});

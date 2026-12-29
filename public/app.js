(() => {
  "use strict";

  /* ============================================================
     BFFCHAT v2 — REAL-TIME CLIENT (ZERO BOTS / REAL USERS ONLY)
     ============================================================ */
  const TOKEN_KEY = "bffchat_session_token_v2";
  const LOCAL_THEME_KEY = "bffchat_theme_v2";
  const ADMIN_URL = "bffchat";
  const BASE_TITLE = "Bffchat v2 — دردشة الأصدقاء";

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

  const VERIFIED_BADGE_SVG = `
    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" aria-label="حساب موثّق">
      <path d="M12 2l2.4 1.8 3-.2 1.1 2.8 2.6 1.5-.6 3 1 2.9-2.2 2-.9 2.9-3 .3L12 21l-2.4-1.8-3 .2-1.1-2.8-2.6-1.5.6-3-1-2.9 2.2-2 .9-2.9 3-.3L12 2z" fill="#0B66FF"/>
      <path d="M8.5 12.2l2.3 2.3 4.8-4.8" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `;

  const SEND_ICON_SVG = `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" style="transform:scaleX(-1)"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>`;
  const MIC_ICON_SVG = `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>`;


  const SENDER_COLORS = ["#0B66FF", "#0D9488", "#0284C7", "#D97706", "#E11D48", "#16A34A", "#2563EB", "#0891B2"];

  function makeAvatarSvg(bg1, bg2, emoji, ring = "rgba(255,255,255,0.22)") {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs>
      <rect width="120" height="120" fill="url(#g)"/>
      <circle cx="60" cy="60" r="46" fill="${ring}"/>
      <text x="60" y="75" text-anchor="middle" font-size="48">${emoji}</text>
    </svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  const ADMIN_AVATAR_URL = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <defs><linearGradient id="ag" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0B66FF"/><stop offset="100%" stop-color="#032D7A"/></linearGradient></defs>
      <rect width="120" height="120" fill="url(#ag)"/>
      <circle cx="60" cy="60" r="44" fill="rgba(255,255,255,0.12)"/>
      <path d="M31 44c0-7.7 6.3-14 14-14h30c7.7 0 14 6.3 14 14v21c0 7.7-6.3 14-14 14H58l-15 11c-2.2 1.6-5.2 0-5.2-2.7V79H45c-7.7 0-14-6.3-14-14V44z" fill="#fff"/>
      <circle cx="48" cy="54.5" r="5" fill="#0B66FF"/>
      <circle cx="60" cy="54.5" r="5" fill="#0B66FF"/>
      <circle cx="72" cy="54.5" r="5" fill="#0B66FF"/>
    </svg>
  `);

  const PRESET_AVATARS = [
    makeAvatarSvg("#0B66FF", "#38BDF8", "😎"),
    makeAvatarSvg("#0EA5E9", "#0369A1", "🦋"),
    makeAvatarSvg("#2563EB", "#1E3A8A", "🚀"),
    makeAvatarSvg("#14B8A6", "#0B66FF", "🎧"),
    makeAvatarSvg("#3B82F6", "#60A5FA", "🌟"),
    makeAvatarSvg("#0284C7", "#0F172A", "🎮"),
    makeAvatarSvg("#1D4ED8", "#0EA5E9", "☕"),
    makeAvatarSvg("#06B6D4", "#2563EB", "🐼")
  ];

  const GROUP_PRESET_AVATARS = [
    makeAvatarSvg("#0B66FF", "#06B6D4", "👥"),
    makeAvatarSvg("#0284C7", "#1D4ED8", "🎉"),
    makeAvatarSvg("#0D9488", "#0B66FF", "☕"),
    makeAvatarSvg("#1E3A8A", "#38BDF8", "🎮"),
    makeAvatarSvg("#2563EB", "#0F172A", "⚽"),
    makeAvatarSvg("#0891B2", "#22C55E", "🌍"),
    makeAvatarSvg("#0369A1", "#60A5FA", "🎓"),
    makeAvatarSvg("#0F172A", "#0B66FF", "🔥")
  ];

  function buildStickerSvg({ id, bg1, bg2, emoji, text, sub = "" }) {
    const gid = `st_${id || emoji.codePointAt(0)}`;
    const fs = text.length > 13 ? 13 : text.length > 10 ? 15 : text.length > 8 ? 17 : 19;
    return `<svg viewBox="0 0 140 140" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${bg1}"/>
          <stop offset="100%" stop-color="${bg2}"/>
        </linearGradient>
      </defs>
      <rect x="8" y="8" width="124" height="124" rx="34" fill="url(#${gid})" stroke="#FFFFFF" stroke-width="5"/>
      <text x="70" y="66" text-anchor="middle" font-size="46">${emoji}</text>
      <text x="70" y="105" text-anchor="middle" direction="rtl" unicode-bidi="plaintext" font-family="Segoe UI, Tahoma, sans-serif" font-weight="800" font-size="${fs}" fill="#FFFFFF">${text}</text>
      ${sub ? `<text x="70" y="121" text-anchor="middle" direction="rtl" unicode-bidi="plaintext" font-family="Segoe UI, Tahoma, sans-serif" font-weight="600" font-size="11" fill="rgba(255,255,255,0.88)">${sub}</text>` : ""}
    </svg>`;
  }

  function stickerToDataUrl(st) {
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(buildStickerSvg(st));
  }

  const STICKER_PACKS = [
    {
      id: "greetings",
      title: "تحيات",
      items: [
        { id: "hi_bff", label: "عامل ايه؟", bg1: "#0B66FF", bg2: "#38BDF8", emoji: "👋", text: "عامل ايه؟" },
        { id: "miss_u", label: "وحشتني", bg1: "#1D4ED8", bg2: "#0EA5E9", emoji: "💙", text: "وحشتني يا صاحبي" },
        { id: "good_morning", label: "صباح الخير", bg1: "#0284C7", bg2: "#06B6D4", emoji: "☀️", text: "صباح الخير" },
        { id: "good_night", label: "تصبح على خير", bg1: "#0F172A", bg2: "#1D4ED8", emoji: "🌙", text: "تصبح على خير" },
        { id: "ya_basha", label: "أحلى صديق", bg1: "#0B66FF", bg2: "#2563EB", emoji: "👑", text: "أحلى صديق" },
        { id: "coffee", label: "يلا قهوة", bg1: "#0369A1", bg2: "#0E7490", emoji: "☕", text: "يلا قهوة؟" },
        { id: "on_my_way", label: "في الطريق", bg1: "#2563EB", bg2: "#3B82F6", emoji: "🏃", text: "جاي في الطريق" },
        { id: "bff_forever", label: "أصحاب للأبد", bg1: "#075985", bg2: "#0B66FF", emoji: "🤝", text: "BFF للأبد" }
      ]
    },
    {
      id: "reactions",
      title: "تفاعل",
      items: [
        { id: "haha", label: "هاهاها", bg1: "#0B66FF", bg2: "#06B6D4", emoji: "😂", text: "هاهاهاها" },
        { id: "wow", label: "يا جامد", bg1: "#1E40AF", bg2: "#0EA5E9", emoji: "🔥", text: "يا جامد!" },
        { id: "ok_bro", label: "تمام يا باشا", bg1: "#0284C7", bg2: "#22C55E", emoji: "👌", text: "تمام جداً" },
        { id: "thinking", label: "امممم", bg1: "#0F172A", bg2: "#3B82F6", emoji: "🤔", text: "طب ثواني..." },
        { id: "clap", label: "برافو", bg1: "#1D4ED8", bg2: "#38BDF8", emoji: "👏", text: "عاش عليك" },
        { id: "party", label: "مبروك", bg1: "#0B66FF", bg2: "#60A5FA", emoji: "🎉", text: "ألف مبروك" },
        { id: "sleepy", label: "هنام", bg1: "#1E293B", bg2: "#2563EB", emoji: "😴", text: "فاصل شحن" },
        { id: "heart_blue", label: "قلبي يا صاحبي", bg1: "#0369A1", bg2: "#0B66FF", emoji: "🫂", text: "شكراً بجد" }
      ]
    }
  ];

  const ALL_STICKERS = STICKER_PACKS.flatMap(p => p.items);
  const EMOJIS = [
    "😀","😄","😂","🤣","😍","🥰","😎","🤩","🥳","😇",
    "🤔","😴","😮","😢","😭","🙏","👏","👍","👌","🤝",
    "💙","🩵","🤍","🔥","✨","⭐","🎉","🎊","☕","🎧",
    "🎮","🚀","📱","🎤","📸","🌙","☀️","🌈","💯","✅",
    "👑","❤️","💔","😜","🤪","🫡","🫶","💥"
  ];

  const STICKER_BG_OPTIONS = [
    { id: "grad_blue", type: "grad", c1: "#0B66FF", c2: "#38BDF8", label: "أزرق سماوي" },
    { id: "grad_deep", type: "grad", c1: "#0F172A", c2: "#1D4ED8", label: "كحلي ليلي" },
    { id: "grad_teal", type: "grad", c1: "#0D9488", c2: "#0EA5E9", label: "تركواز" },
    { id: "grad_sun", type: "grad", c1: "#F59E0B", c2: "#EF4444", label: "غروب" },
    { id: "grad_mint", type: "grad", c1: "#10B981", c2: "#06B6D4", label: "نعناعي" },
    { id: "grad_rose", type: "grad", c1: "#F43F5E", c2: "#FB923C", label: "وردي دافئ" },
    { id: "solid_white", type: "solid", c1: "#FFFFFF", label: "أبيض" },
    { id: "solid_dark", type: "solid", c1: "#0C1E38", label: "أسود أزرق" },
    { id: "solid_yellow", type: "solid", c1: "#FDE047", label: "أصفر" },
    { id: "transparent", type: "transparent", label: "شفاف" }
  ];

  const STICKER_PALETTE = [
    "#FFFFFF", "#0C1E38", "#0B66FF", "#38BDF8", "#06B6D4",
    "#16A34A", "#FACC15", "#F97316", "#E11D48", "#EC4899"
  ];

  function formatTime(ts) {
    const d = new Date(ts);
    let h = d.getHours();
    const m = String(d.getMinutes()).padStart(2, "0");
    const ampm = h >= 12 ? "م" : "ص";
    h = h % 12 || 12;
    return `${h}:${m} ${ampm}`;
  }

  function formatSec(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  }

  function uid(prefix = "m") {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function colorForUser(url) {
    let h = 0;
    const s = String(url || "");
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return SENDER_COLORS[h % SENDER_COLORS.length];
  }

  function playNotificationChime() {
    if (!state.settings.sound) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      [587.33, 880].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.09);
        gain.gain.setValueAtTime(0.0001, now + i * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.09 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.09 + 0.24);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.09);
        osc.stop(now + i * 0.09 + 0.26);
      });
    } catch (_) {}
  }


  /* ============================================================
     URL HELPERS & DYNAMIC ORIGIN
     ============================================================ */
  function originHostLabel() {
    return `${window.location.host}/`;
  }
  function shareInviteUrl(slug) {
    return `${window.location.origin}/?add=${encodeURIComponent(slug)}`;
  }
  function normalizeUrlInput(raw) {
    return String(raw || "")
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//i, "")
      .replace(/^[a-z0-9.-]+(?::\d+)?\/\?add=/i, "")
      .replace(/^[^/]+\//i, "")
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
  function validateUserUrlLocal(raw) {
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
    return { ok: true, slug, message: "جارٍ التحقق من التوفر..." };
  }

  /* ============================================================
     RUNTIME STATE (SYNCHRONIZED WITH REAL SERVER)
     ============================================================ */
  const DEFAULT_SETTINGS = {
    theme: localStorage.getItem(LOCAL_THEME_KEY) === "dark" ? "dark" : "light",
    notifications: true,
    externalWhenVisible: true,
    showNotifPreview: true,
    sound: true,
    vibrate: true,
    tabBadge: true
  };

  let state = {
    me: null,
    users: [],
    groups: [],
    broadcasts: [],
    messages: [],
    customStickers: [],
    contacts: [],
    lastSeenBroadcast: 0,
    settings: { ...DEFAULT_SETTINGS },
    sessionUrl: null
  };

  let socket = null;
  let activeChat = null; // { type: "dm" | "group", id: string }
  let chatFilter = "all";
  let replyDraft = null;
  let selectedSignupAvatar = PRESET_AVATARS[0];
  let activePickerMode = null;
  let activeStickerPackId = "custom";
  let adminPendingMedia = null;
  let activeAudio = { id: null, el: null, speed: 1 };
  let recorder = { active: false, mediaRecorder: null, chunks: [], timerId: null, seconds: 0, stream: null, target: "chat" };
  let notifBannerDismissed = false;
  let delayedNotifTimer = null;
  let swRegistration = null;
  let typingTimers = new Map(); // key -> timeout
  let typingState = new Map();  // key -> Set<userUrl>
  let myTypingTimeout = null;
  let myTypingActive = false;
  let urlCheckTimer = null;
  let pendingInviteSlug = new URLSearchParams(window.location.search).get("add") || "";
  const pngIconCache = new Map();

  function getSessionToken() {
    try { return localStorage.getItem(TOKEN_KEY) || ""; } catch (_) { return ""; }
  }
  function setSessionToken(tok) {
    try {
      if (tok) localStorage.setItem(TOKEN_KEY, tok);
      else localStorage.removeItem(TOKEN_KEY);
    } catch (_) {}
  }

  async function api(path, options = {}) {
    const token = getSessionToken();
    const headers = Object.assign({ "Content-Type": "application/json" }, options.headers || {});
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(path, Object.assign({}, options, { headers }));
    let data = {};
    try { data = await res.json(); } catch (_) {}
    if (!res.ok) {
      const err = new Error(data.error || `HTTP ${res.status}`);
      err.status = res.status;
      throw err;
    }
    return data;
  }

  function applyBootstrap(boot) {
    const prevTheme = state.settings.theme;
    state.me = boot.me;
    state.sessionUrl = boot.me ? boot.me.url : null;
    state.users = Array.isArray(boot.users) ? boot.users : [];
    state.groups = Array.isArray(boot.groups) ? boot.groups : [];
    state.messages = Array.isArray(boot.messages) ? boot.messages : [];
    state.broadcasts = Array.isArray(boot.broadcasts) ? boot.broadcasts : [];
    state.customStickers = Array.isArray(boot.customStickers) ? boot.customStickers : [];
    state.contacts = Array.isArray(boot.contacts) ? boot.contacts : [];
    state.lastSeenBroadcast = Number(boot.lastSeenBroadcast || 0);
    state.settings = Object.assign({ ...DEFAULT_SETTINGS, theme: prevTheme }, boot.me?.settings || {});
    applyTheme(state.settings.theme, false);
  }

  function upsertUser(u) {
    if (!u || !u.url) return;
    const idx = state.users.findIndex(x => x.url === u.url);
    if (idx >= 0) state.users[idx] = Object.assign({}, state.users[idx], u);
    else state.users.push(u);
  }

  function upsertGroup(g) {
    if (!g || !g.id) return;
    const idx = state.groups.findIndex(x => x.id === g.id);
    if (idx >= 0) state.groups[idx] = g;
    else state.groups.push(g);
  }

  function getUser(url) {
    if (state.me && state.me.url === url) return state.me;
    return state.users.find(u => u.url === url) || null;
  }
  function getGroup(id) {
    return state.groups.find(g => g.id === id) || null;
  }
  function getCurrentUser() {
    return state.me;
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

  function persistLocalTheme(t) {
    try { localStorage.setItem(LOCAL_THEME_KEY, t); } catch (_) {}
  }

  let settingsSaveTimer = null;
  function persistSettingsToServer() {
    if (!state.me || !getSessionToken()) return;
    clearTimeout(settingsSaveTimer);
    settingsSaveTimer = setTimeout(() => {
      api("/api/me", {
        method: "PATCH",
        body: JSON.stringify({ settings: state.settings })
      }).catch(() => {});
    }, 200);
  }

  function applyTheme(theme, persist = true) {
    const t = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", t);
    state.settings.theme = t;
    const isDark = t === "dark";
    const icon = isDark ? "☀️" : "🌙";
    const label = isDark ? "الوضع الفاتح" : "الوضع الداكن";
    const aIcon = document.getElementById("auth-theme-icon");
    const aLabel = document.getElementById("auth-theme-label");
    if (aIcon) aIcon.textContent = icon;
    if (aLabel) aLabel.textContent = label;
    const qBtn = document.getElementById("btn-quick-theme");
    if (qBtn) qBtn.textContent = icon;
    const adBtn = document.getElementById("admin-theme-btn");
    if (adBtn) adBtn.textContent = icon;
    const toggle = document.getElementById("set-dark-mode");
    if (toggle) toggle.checked = isDark;
    persistLocalTheme(t);
    if (persist) persistSettingsToServer();
  }

  /* Optional Service Worker registration for background external notifications when hosted on http(s) */
  async function tryRegisterServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    const isHttp = location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1";
    if (!isHttp) return;
    try {
      const check = await fetch("./sw.js", { method: "HEAD" });
      if (!check.ok) return;
      swRegistration = await navigator.serviceWorker.register("./sw.js");
      navigator.serviceWorker.addEventListener("message", ev => {
        if (ev.data && ev.data.type === "open_chat" && ev.data.chatType && ev.data.chatId) {
          const me = getCurrentUser();
          if (me && !me.isAdmin) openChat(ev.data.chatType, ev.data.chatId);
        }
      });
    } catch (_) {}
  }

  /* Convert SVG avatar data URLs to crisp PNG data URLs for OS notification icons */
  function getNotificationIconPng(src) {
    if (!src) return Promise.resolve(undefined);
    if (pngIconCache.has(src)) return Promise.resolve(pngIconCache.get(src));
    if (src.startsWith("data:image/png") || src.startsWith("data:image/jpeg")) {
      pngIconCache.set(src, src);
      return Promise.resolve(src);
    }
    return new Promise(resolve => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        try {
          const c = document.createElement("canvas");
          c.width = 128;
          c.height = 128;
          const ctx = c.getContext("2d");
          ctx.beginPath();
          ctx.arc(64, 64, 62, 0, Math.PI * 2);
          ctx.closePath();
          ctx.clip();
          ctx.drawImage(img, 0, 0, 128, 128);
          const png = c.toDataURL("image/png");
          pngIconCache.set(src, png);
          resolve(png);
        } catch (_) {
          resolve(src);
        }
      };
      img.onerror = () => resolve(src);
      img.src = src;
    });
  }

  function getNotifPermissionState() {
    if (!("Notification" in window)) return "unsupported";
    return Notification.permission; // "granted" | "denied" | "default"
  }

  function updateNotificationBanner() {
    const banner = document.getElementById("ext-notif-banner");
    if (!banner) return;
    const me = getCurrentUser();
    const perm = getNotifPermissionState();
    const shouldShow = !!me && !me.isAdmin && !notifBannerDismissed && perm === "default" && state.settings.notifications;
    banner.classList.toggle("hidden", !shouldShow);
  }

  function updateNotificationStatusText() {
    const el = document.getElementById("notif-perm-status");
    const pill = document.getElementById("notif-perm-pill");
    const grantRow = document.getElementById("notif-grant-row");
    const perm = getNotifPermissionState();
    if (pill) {
      if (perm === "granted") {
        pill.className = "notif-status-pill granted";
        pill.textContent = "مفعّلة خارج التطبيق ✓";
      } else if (perm === "denied") {
        pill.className = "notif-status-pill denied";
        pill.textContent = "محظورة من المتصفح";
      } else if (perm === "unsupported") {
        pill.className = "notif-status-pill denied";
        pill.textContent = "غير مدعومة هنا";
      } else {
        pill.className = "notif-status-pill default";
        pill.textContent = "بانتظار الإذن";
      }
    }
    if (grantRow) {
      grantRow.classList.toggle("hidden", perm !== "default");
    }
    if (el) {
      if (perm === "granted") {
        el.textContent = swRegistration
          ? "إشعارات النظام + Service Worker شغّالة خارج التطبيق ✓"
          : "إشعارات النظام مفعّلة — بتوصلك الرسائل حتى عند تصغير التطبيق ✓";
      } else if (perm === "denied") {
        el.textContent = "المتصفح منع الإشعارات الخارجية. افتح إعدادات الموقع (🔒) واسمح بالإشعارات.";
      } else if (perm === "unsupported") {
        el.textContent = "هذا المتصفح لا يدعم إشعارات النظام — تعمل التنبيهات داخل التطبيق.";
      } else {
        el.textContent = "اضغط «تفعيل الإذن» حتى تصلك الرسائل خارج التطبيق.";
      }
    }
    updateNotificationBanner();
  }

  async function requestExternalNotificationPermission() {
    if (!("Notification" in window)) {
      showToast("Bffchat", "متصفحك الحالي لا يدعم إشعارات النظام الخارجية.");
      return "unsupported";
    }
    try {
      const result = await Notification.requestPermission();
      state.settings.notifications = result === "granted" ? true : state.settings.notifications;
      persistSettingsToServer();
      updateNotificationStatusText();
      const notifToggle = document.getElementById("set-notif-enabled");
      if (notifToggle) notifToggle.checked = !!state.settings.notifications;
      if (result === "granted") {
        showExternalOsNotification({
          title: "Bffchat v2 • إشعار خارجي",
          body: "تم تفعيل الإشعارات الخارجية بنجاح! 🔔 ستصلك الرسائل خارج التطبيق.",
          iconSrc: ADMIN_AVATAR_URL,
          tag: "bffchat-welcome"
        });
        showToast("Bffchat", "تم تفعيل الإشعارات الخارجية بنجاح! 🔔", ADMIN_AVATAR_URL, null, true);
      } else if (result === "denied") {
        showToast("Bffchat", "تم رفض إذن الإشعارات من المتصفح. يمكنك السماح بها لاحقاً من إعدادات المتصفح.");
      }
      return result;
    } catch (_) {
      return "denied";
    }
  }

  async function showExternalOsNotification({ title, body, iconSrc, tag, chatType = null, chatId = null }) {
    if (!("Notification" in window) || Notification.permission !== "granted") return false;
    const icon = await getNotificationIconPng(iconSrc || ADMIN_AVATAR_URL);
    const options = {
      body,
      icon,
      badge: icon,
      tag: tag || `bff-${Date.now()}`,
      renotify: true,
      dir: "rtl",
      lang: "ar",
      vibrate: state.settings.vibrate ? [180, 70, 180] : undefined,
      data: { chatType, chatId }
    };
    try {
      if (swRegistration && swRegistration.showNotification) {
        await swRegistration.showNotification(title, options);
        return true;
      }
    } catch (_) {}
    try {
      const n = new Notification(title, options);
      n.onclick = () => {
        try { window.focus(); } catch (_) {}
        if (chatType && chatId && getCurrentUser() && !getCurrentUser().isAdmin) {
          openChat(chatType, chatId);
        }
        n.close();
      };
      return true;
    } catch (_) {
      return false;
    }
  }

  function getTotalUnreadCount() {
    const me = getCurrentUser();
    if (!me || me.isAdmin) return 0;
    let total = getUnreadDmCount(ADMIN_URL);
    const peers = new Set((state.contacts || []).filter(u => u !== ADMIN_URL && u !== me.url));
    state.messages.forEach(m => {
      if (!m.groupId && m.to === me.url && m.from && m.from !== ADMIN_URL) peers.add(m.from);
    });
    peers.forEach(u => {
      total += getUnreadDmCount(u);
    });
    state.groups.filter(g => g.members.includes(me.url)).forEach(g => {
      total += getUnreadGroupCount(g.id);
    });
    return total;
  }

  function updateUnreadBadges() {
    const count = getTotalUnreadCount();
    if (state.settings.tabBadge && count > 0) {
      document.title = `(${count}) رسالة جديدة • Bffchat v2`;
    } else {
      document.title = BASE_TITLE;
    }
    try {
      if (state.settings.tabBadge && "setAppBadge" in navigator) {
        if (count > 0) navigator.setAppBadge(count).catch(() => {});
        else if ("clearAppBadge" in navigator) navigator.clearAppBadge().catch(() => {});
      }
    } catch (_) {}
  }

  function showToast(title, body, avatarUrl = null, onClick = null, isExternalTag = false) {
    const stack = document.getElementById("toast-stack");
    if (!stack) return;
    const toast = document.createElement("div");
    toast.className = "push-toast";
    const av = avatarUrl || ADMIN_AVATAR_URL;
    toast.innerHTML = `
      <div class="avatar avatar-sm"><img src="${av}" alt="" /></div>
      <div class="toast-body">
        <div class="toast-app-row">
          <span>${escapeHtml(title)}${isExternalTag ? `<span class="toast-ext-tag">خارجي</span>` : ""}</span>
          <span style="color:var(--text-muted);font-weight:500">الآن</span>
        </div>
        <div class="toast-text">${escapeHtml(body)}</div>
      </div>
    `;
    if (onClick) {
      toast.addEventListener("click", () => {
        onClick();
        toast.remove();
      });
    } else {
      toast.addEventListener("click", () => toast.remove());
    }
    stack.prepend(toast);
    setTimeout(() => {
      toast.style.transition = "opacity 0.25s ease, transform 0.25s ease";
      toast.style.opacity = "0";
      toast.style.transform = "translateX(-18px)";
      setTimeout(() => toast.remove(), 260);
    }, 4800);
  }

  function triggerIncomingNotification({ sender, group = null, previewText = "رسالة جديدة", chatType = "dm", chatId = null, forceExternal = false }) {
    if (!state.settings.notifications && !forceExternal) return;
    const safePreview = state.settings.showNotifPreview ? previewText : "لديك رسالة جديدة 🔒";
    let title = "Bffchat";
    let body = "";
    let iconSrc = sender?.avatar || ADMIN_AVATAR_URL;
    let tag = chatType === "group" ? `grp-${chatId}` : `dm-${chatId || sender?.url}`;

    if (group) {
      title = `Bffchat • ${group.name}`;
      body = `${sender ? sender.name : "صديق"}: ${safePreview}`;
      iconSrc = group.avatar || iconSrc;
    } else if (sender?.isAdmin) {
      title = "Bffchat • إعلان رسمي ✓";
      body = `@bffchat: ${safePreview}`;
    } else {
      title = "Bffchat";
      body = `${sender?.name || "صديق"} بعت: ${safePreview}`;
    }

    playNotificationChime();
    updateUnreadBadges();

    const isHidden = document.hidden || !document.hasFocus();
    const shouldSendExternal = forceExternal || isHidden || state.settings.externalWhenVisible;
    if (shouldSendExternal && getNotifPermissionState() === "granted") {
      showExternalOsNotification({ title, body, iconSrc, tag, chatType, chatId });
    }

    // Also show sleek floating toast when page is visible (or as fallback)
    if (!isHidden || getNotifPermissionState() !== "granted") {
      showToast(title, body, iconSrc, () => {
        if (chatType && chatId && getCurrentUser() && !getCurrentUser().isAdmin) {
          openChat(chatType, chatId);
        }
      }, getNotifPermissionState() === "granted");
    }
  }

  function copyText(text, label = "تم النسخ!") {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        showToast("Bffchat", `${label} ${text}`);
      }).catch(() => fallbackCopy(text, label));
    } else {
      fallbackCopy(text, label);
    }
  }
  function fallbackCopy(text, label) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (_) {}
    ta.remove();
    showToast("Bffchat", `${label} ${text}`);
  }

  function compressImageFile(file, maxDim = 900) {
    return new Promise(resolve => {
      const reader = new FileReader();
      reader.onload = ev => {
        const img = new Image();
        img.onload = () => {
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            const ratio = Math.min(maxDim / width, maxDim / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          canvas.getContext("2d").drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL("image/jpeg", 0.78));
        };
        img.onerror = () => resolve(null);
        img.src = ev.target.result;
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    });
  }

  function readFileAsDataUrl(file) {
    return new Promise(resolve => {
      const reader = new FileReader();
      reader.onload = ev => resolve(ev.target.result);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    });
  }

  function buildWaveHeights(seedStr, count = 24) {
    let seed = 0;
    for (let i = 0; i < seedStr.length; i++) seed = (seed * 31 + seedStr.charCodeAt(i)) % 9973;
    const arr = [];
    for (let i = 0; i < count; i++) {
      seed = (seed * 73 + 19) % 997;
      arr.push(24 + (seed % 74));
    }
    return arr;
  }

  function renderMessages() {
    const me = getCurrentUser();
    if (!me || !activeChat) return;
    const container = document.getElementById("messages-scroll");
    const isGroup = activeChat.type === "group";
    const isOfficial = activeChat.type === "dm" && activeChat.id === ADMIN_URL;
    const msgs = getMessagesForChat(activeChat.type, activeChat.id);

    let html = `<div class="day-divider">اليوم</div>`;
    if (isOfficial) {
      html += `
        <div class="official-banner">
          <strong>✓ قناة @bffchat الرسمية الموثّقة</strong><br/>
          تصل هنا التحديثات والإعلانات لكل العالم. لا يمكن إرسال رسائل أو الرد في هذه المحادثة.
        </div>
      `;
    } else if (isGroup) {
      const grp = getGroup(activeChat.id);
      if (grp) {
        html += `
          <div class="official-banner">
            <strong>👥 ${escapeHtml(grp.name)}</strong>${grp.description ? `<br/>${escapeHtml(grp.description)}` : ""}<br/>
            <span style="font-size:11.5px;opacity:.9">الأعضاء: ${grp.members.length} • اضغط على اسم الجروب بالأعلى للتحكم في الصورة والأذونات ⚙️</span>
          </div>
        `;
      }
    } else if (msgs.length === 0) {
      const peer = getUser(activeChat.id);
      html += `
        <div class="official-banner">
          ابدأ المحادثة مع <strong>${escapeHtml(peer?.name || "")}</strong> 👋<br/>
          جرّب تبعت رسالة، فويس 🎤، ملصق من تصميمك 🎨، أو صورة / فيديو!
        </div>
      `;
    }

    msgs.forEach(m => {
      if (m.type === "system" || m.from === "system") {
        html += `<div class="system-msg-pill"><bdi>${escapeHtml(m.text)}</bdi> • <bdi>${formatTime(m.createdAt)}</bdi></div>`;
        return;
      }

      const out = !isOfficial && m.from === me.url;
      const isAnySticker = m.type === "sticker" || m.type === "custom_sticker";
      const rowCls = `msg-row ${out ? "outgoing" : "incoming"} ${m.isBroadcast ? "admin-msg" : ""} ${isAnySticker ? "is-sticker" : ""}`;
      const isRead = isGroup ? (m.readBy && m.readBy.length > 1) : m.read;
      const ticks = out
        ? `<span style="color:${isRead ? "var(--tick-read)" : "var(--tick-sent)"};font-weight:700;font-size:12px">${isRead ? "✓✓" : "✓"}</span>`
        : "";

      const sender = !out && !isOfficial ? getUser(m.from) : null;
      const groupSenderNameHtml = isGroup && !out && sender
        ? `<div class="group-sender-name" style="color:${colorForUser(sender.url)}">${escapeHtml(sender.name)}</div>`
        : "";

      let replyHtml = "";
      if (m.replyTo) {
        const origAuthor = m.replyTo.from === me.url ? "أنت" : (getUser(m.replyTo.from)?.name || "صديق");
        replyHtml = `
          <div class="bubble-reply">
            <div class="bubble-reply-author">${escapeHtml(origAuthor)}</div>
            <div class="bubble-reply-text">${escapeHtml(m.replyTo.preview)}</div>
          </div>
        `;
      }

      const adminStrip = m.isBroadcast
        ? `<div class="admin-tag-strip"><span class="verified-badge" style="width:14px;height:14px">${VERIFIED_BADGE_SVG}</span>إعلان رسمي • @bffchat</div>`
        : "";

      let bodyHtml = "";
      let bubbleCls = "bubble";

      if (m.type === "custom_sticker") {
        bubbleCls += " sticker-bubble";
        bodyHtml = `
          ${adminStrip}
          ${isGroup && !out && sender ? `<div class="group-sender-name" style="color:${colorForUser(sender.url)};padding:0 4px">${escapeHtml(sender.name)}</div>` : ""}
          <img class="custom-sticker-art" src="${m.stickerDataUrl}" data-lightbox-src="${m.stickerDataUrl}" alt="${escapeHtml(m.text || "ملصق مخصص")}" />
          <div style="display:flex;justify-content:${out ? "flex-start" : "flex-end"}">
            <span class="sticker-meta-pill">✨ ${formatTime(m.createdAt)} ${ticks}</span>
          </div>
        `;
      } else if (m.type === "sticker") {
        bubbleCls += " sticker-bubble";
        const st = ALL_STICKERS.find(s => s.id === m.stickerId) || ALL_STICKERS[0];
        bodyHtml = `
          ${adminStrip}
          ${isGroup && !out && sender ? `<div class="group-sender-name" style="color:${colorForUser(sender.url)};padding:0 4px">${escapeHtml(sender.name)}</div>` : ""}
          <div class="sticker-art">${buildStickerSvg(st)}</div>
          <div style="display:flex;justify-content:${out ? "flex-start" : "flex-end"}">
            <span class="sticker-meta-pill">${formatTime(m.createdAt)} ${ticks}</span>
          </div>
        `;
      } else if (m.type === "voice") {
        const heights = buildWaveHeights(m.id, 24);
        const isPlayingThis = activeAudio.id === m.id && activeAudio.el && !activeAudio.el.paused;
        bodyHtml = `
          ${adminStrip}${groupSenderNameHtml}${replyHtml}
          <div class="voice-player" data-voice-id="${m.id}">
            <button type="button" class="voice-play-btn" data-play-voice="${m.id}" aria-label="تشغيل الرسالة الصوتية">
              ${isPlayingThis ? "⏸" : "▶"}
            </button>
            <div class="voice-body">
              <div class="waveform" data-scrub-voice="${m.id}">
                ${heights.map((h, idx) => `<div class="wave-bar" data-bar-idx="${idx}" style="height:${h}%"></div>`).join("")}
              </div>
              <div class="voice-info-row">
                <span class="ltr" data-voice-time="${m.id}">${formatSec(m.duration || 3)}</span>
                <button type="button" class="speed-btn ltr" data-speed-voice="${m.id}">${activeAudio.id === m.id ? activeAudio.speed : 1}x</button>
              </div>
            </div>
          </div>
          <div class="msg-meta">${formatTime(m.createdAt)} ${ticks}</div>
        `;
      } else if (m.type === "image") {
        bubbleCls += " media-bubble-box";
        bodyHtml = `
          ${adminStrip}${groupSenderNameHtml ? `<div style="padding:2px 7px 0">${groupSenderNameHtml}</div>` : ""}${replyHtml}
          <img class="media-img" src="${m.dataUrl}" data-lightbox-src="${m.dataUrl}" alt="صورة" loading="lazy" />
          ${m.caption ? `<div class="media-caption">${escapeHtml(m.caption)}</div>` : ""}
          <div class="msg-meta">${formatTime(m.createdAt)} ${ticks}</div>
        `;
      } else if (m.type === "video") {
        bubbleCls += " media-bubble-box";
        bodyHtml = `
          ${adminStrip}${groupSenderNameHtml ? `<div style="padding:2px 7px 0">${groupSenderNameHtml}</div>` : ""}${replyHtml}
          <video class="media-video" controls playsinline preload="metadata" src="${m.dataUrl}"></video>
          ${m.caption ? `<div class="media-caption">${escapeHtml(m.caption)}</div>` : ""}
          <div class="msg-meta">${formatTime(m.createdAt)} ${ticks}</div>
        `;
      } else {
        bodyHtml = `
          ${adminStrip}${groupSenderNameHtml}${replyHtml}
          <div class="msg-text">${escapeHtml(m.text)}</div>
          <div class="msg-meta">${formatTime(m.createdAt)} ${ticks}</div>
        `;
      }

      let reactionsHtml = "";
      if (!isOfficial && m.reactions && Object.keys(m.reactions).length > 0) {
        const chips = Object.entries(m.reactions)
          .filter(([, users]) => users && users.length > 0)
          .map(([emoji, users]) => `<span class="reaction-chip" data-react-msg="${m.id}" data-react-emoji="${emoji}">${emoji} ${users.length > 1 ? users.length : ""}</span>`)
          .join("");
        if (chips) reactionsHtml = `<div class="reactions-row">${chips}</div>`;
      }

      const actionsHtml = !isOfficial ? `
        <div class="msg-actions">
          <button type="button" class="msg-act-btn" data-react-msg="${m.id}" data-react-emoji="❤️" title="إعجاب">❤️</button>
          <button type="button" class="msg-act-btn" data-react-msg="${m.id}" data-react-emoji="😂" title="ضحك">😂</button>
          <button type="button" class="msg-act-btn" data-reply-msg="${m.id}" title="رد">↩</button>
          ${out ? `<button type="button" class="msg-act-btn" data-delete-msg="${m.id}" title="حذف">🗑️</button>` : ""}
        </div>
      ` : "";

      if (isGroup && !out && sender) {
        html += `
          <div class="${rowCls}" data-msg-id="${m.id}">
            ${actionsHtml}
            <div class="group-msg-wrap">
              <div class="${bubbleCls}">${bodyHtml}</div>
              <div class="group-sender-av" title="${escapeHtml(sender.name)}"><img src="${sender.avatar}" alt="${escapeHtml(sender.name)}" /></div>
            </div>
            ${reactionsHtml}
          </div>
        `;
      } else {
        html += `
          <div class="${rowCls}" data-msg-id="${m.id}">
            ${actionsHtml}
            <div class="${bubbleCls}">${bodyHtml}</div>
            ${reactionsHtml}
          </div>
        `;
      }
    });

    container.innerHTML = html;
    const scrollBottom = () => { container.scrollTop = container.scrollHeight; };
    scrollBottom();
    requestAnimationFrame(scrollBottom);
    container.querySelectorAll("img.media-img, img.custom-sticker-art").forEach(img => {
      if (!img.complete) img.addEventListener("load", scrollBottom, { once: true });
    });
  }

  /* Audio playback controller */
  function toggleVoicePlay(msgId) {
    const msg = (activeChat ? getMessagesForChat(activeChat.type, activeChat.id).find(m => m.id === msgId) : null)
      || state.broadcasts.find(b => b.id === msgId);
    if (!msg || !msg.audioData) return;

    if (activeAudio.id === msgId && activeAudio.el) {
      if (activeAudio.el.paused) activeAudio.el.play().catch(() => {});
      else activeAudio.el.pause();
      updateVoicePlayIcon(msgId, !activeAudio.el.paused);
      return;
    }
    if (activeAudio.el) {
      activeAudio.el.pause();
      updateVoicePlayIcon(activeAudio.id, false);
    }
    const audio = new Audio(msg.audioData);
    audio.playbackRate = 1;
    activeAudio = { id: msgId, el: audio, speed: 1 };

    audio.addEventListener("timeupdate", () => {
      const pct = audio.duration ? audio.currentTime / audio.duration : 0;
      const timeEl = document.querySelector(`[data-voice-time="${msgId}"]`);
      if (timeEl) timeEl.textContent = formatSec(audio.currentTime);
      const wave = document.querySelector(`[data-scrub-voice="${msgId}"]`);
      if (wave) {
        const bars = wave.querySelectorAll(".wave-bar");
        const filled = Math.round(pct * bars.length);
        bars.forEach((b, i) => b.classList.toggle("played", i < filled));
      }
    });
    audio.addEventListener("ended", () => {
      updateVoicePlayIcon(msgId, false);
      const wave = document.querySelector(`[data-scrub-voice="${msgId}"]`);
      if (wave) wave.querySelectorAll(".wave-bar").forEach(b => b.classList.remove("played"));
      const timeEl = document.querySelector(`[data-voice-time="${msgId}"]`);
      if (timeEl) timeEl.textContent = formatSec(msg.duration || 3);
    });
    audio.play().catch(() => showToast("Bffchat", "تعذّر تشغيل الصوت في هذا المتصفح."));
    updateVoicePlayIcon(msgId, true);
  }

  function updateVoicePlayIcon(msgId, playing) {
    const btn = document.querySelector(`[data-play-voice="${msgId}"]`);
    if (btn) btn.textContent = playing ? "⏸" : "▶";
  }

  function closePickers() {
    activePickerMode = null;
    document.getElementById("picker-popover").classList.add("hidden");
    document.getElementById("attach-menu").classList.add("hidden");
  }

  function openStickerPicker() {
    const pop = document.getElementById("picker-popover");
    document.getElementById("attach-menu").classList.add("hidden");
    if (activePickerMode === "sticker" && !pop.classList.contains("hidden")) {
      closePickers();
      return;
    }
    activePickerMode = "sticker";
    pop.classList.remove("hidden");
    renderStickerPickerContent();
  }

  function renderStickerPickerContent() {
    const me = getCurrentUser();
    const tabsEl = document.getElementById("picker-tabs");
    const myCustom = (state.customStickers || []).filter(s => s.ownerUrl === "shared" || s.ownerUrl === me?.url);
    const tabsHtml = [
      `<button type="button" class="picker-tab ${activeStickerPackId === "custom" ? "active" : ""}" data-pack-id="custom">ملصقاتي ✨</button>`,
      ...STICKER_PACKS.map(p => `<button type="button" class="picker-tab ${p.id === activeStickerPackId ? "active" : ""}" data-pack-id="${p.id}">${p.title}</button>`)
    ].join("");
    tabsEl.innerHTML = tabsHtml;

    const contentEl = document.getElementById("picker-content");
    if (activeStickerPackId === "custom") {
      if (myCustom.length === 0) {
        contentEl.innerHTML = `
          <div style="padding:24px 16px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:10px">
            <div style="font-size:32px">🎨</div>
            <div style="font-size:13px;color:var(--text-secondary)">لسه ماعملتش ملصقاتك الخاصة!<br/>اكتب كلام، ارسم، وحط ملصق فوق ملصق زي واتساب.</div>
            <button type="button" class="btn btn-primary" style="padding:7px 14px;font-size:12.5px" data-open-studio-from-picker>➕ اصنع ملصقك الآن</button>
          </div>
        `;
        return;
      }
      contentEl.innerHTML = `
        <div class="stickers-grid">
          ${myCustom.slice().reverse().map(cs => `
            <div class="sticker-tile" style="cursor:pointer" data-send-custom-sticker="${cs.id}" title="${escapeHtml(cs.name || "ملصق مخصص")}">
              <img class="custom-st-img" src="${cs.dataUrl}" alt="${escapeHtml(cs.name || "")}" />
              ${cs.ownerUrl === me?.url ? `<button type="button" class="sticker-del-btn" data-del-custom-sticker="${cs.id}" title="حذف الملصق">×</button>` : ""}
            </div>
          `).join("")}
        </div>
      `;
      return;
    }

    const pack = STICKER_PACKS.find(p => p.id === activeStickerPackId) || STICKER_PACKS[0];
    contentEl.innerHTML = `
      <div class="stickers-grid">
        ${pack.items.map(st => `
          <button type="button" class="sticker-tile" data-send-sticker="${st.id}" title="${st.label}">
            ${buildStickerSvg(st)}
          </button>
        `).join("")}
      </div>
    `;
  }

  function openEmojiPicker() {
    const pop = document.getElementById("picker-popover");
    document.getElementById("attach-menu").classList.add("hidden");
    if (activePickerMode === "emoji" && !pop.classList.contains("hidden")) {
      closePickers();
      return;
    }
    activePickerMode = "emoji";
    pop.classList.remove("hidden");
    document.getElementById("picker-tabs").innerHTML = `<span class="picker-tab active">الإيموجي</span>`;
    document.getElementById("picker-content").innerHTML = `
      <div class="emoji-grid">
        ${EMOJIS.map(em => `<button type="button" class="emoji-btn" data-insert-emoji="${em}">${em}</button>`).join("")}
      </div>
    `;
  }

  /* ============================================================
     WHATSAPP-STYLE CUSTOM STICKER MAKER STUDIO (512x512 Canvas)
     ============================================================ */
  const STUDIO_SIZE = 512;
  let studioDrawCanvas = null;
  let studioDrawCtx = null;
  let studioMainCanvas = null;
  let studioMainCtx = null;
  let studioImgCache = new Map();

  let studio = {
    initialized: false,
    mode: "select", // "select" | "draw" | "erase"
    shape: "rounded", // "rounded" | "circle" | "bubble" | "heart" | "star" | "none"
    bgOption: STICKER_BG_OPTIONS[0],
    whiteBorder: true,
    photoImg: null,
    brushColor: "#FFFFFF",
    brushSize: 10,
    textStyle: "outline", // "outline" | "pill" | "plain"
    textColor: "#FFFFFF",
    textBgColor: "#0B66FF",
    layers: [], // { id, type: "text"|"image"|"emoji", x, y, scale, rotation, ... }
    selectedLayerId: null,
    drawUndo: [],
    drawRedo: [],
    isPointerDown: false,
    dragInfo: null,
    lastPt: null
  };

  function getCachedImage(src) {
    if (!src) return null;
    if (studioImgCache.has(src)) {
      const entry = studioImgCache.get(src);
      return entry.complete ? entry : null;
    }
    const img = new Image();
    img.onload = () => renderStudioCanvas();
    img.src = src;
    studioImgCache.set(src, img);
    return img.complete ? img : null;
  }

  function traceStickerShapePath(ctx, shape, pad = 28, size = STUDIO_SIZE) {
    const x = pad, y = pad, w = size - pad * 2, h = size - pad * 2;
    const cx = size / 2, cy = size / 2, r = w / 2;
    ctx.beginPath();
    if (shape === "circle") {
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
    } else if (shape === "rounded") {
      const rad = Math.min(92, w * 0.22);
      ctx.moveTo(x + rad, y);
      ctx.lineTo(x + w - rad, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
      ctx.lineTo(x + w, y + h - rad);
      ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
      ctx.lineTo(x + rad, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
      ctx.lineTo(x, y + rad);
      ctx.quadraticCurveTo(x, y, x + rad, y);
    } else if (shape === "bubble") {
      const rad = 72;
      const bh = h - 42;
      ctx.moveTo(x + rad, y);
      ctx.lineTo(x + w - rad, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
      ctx.lineTo(x + w, y + bh - rad);
      ctx.quadraticCurveTo(x + w, y + bh, x + w - rad, y + bh);
      ctx.lineTo(cx - 20, y + bh);
      ctx.lineTo(cx - 95, y + h);
      ctx.lineTo(cx - 75, y + bh);
      ctx.lineTo(x + rad, y + bh);
      ctx.quadraticCurveTo(x, y + bh, x, y + bh - rad);
      ctx.lineTo(x, y + rad);
      ctx.quadraticCurveTo(x, y, x + rad, y);
    } else if (shape === "heart") {
      ctx.moveTo(cx, y + h * 0.92);
      ctx.bezierCurveTo(cx - w * 0.62, y + h * 0.56, cx - w * 0.55, y + h * 0.02, cx, y + h * 0.28);
      ctx.bezierCurveTo(cx + w * 0.55, y + h * 0.02, cx + w * 0.62, y + h * 0.56, cx, y + h * 0.92);
    } else if (shape === "star") {
      const spikes = 5;
      const outer = r;
      const inner = r * 0.48;
      let rot = Math.PI / 2 * 3;
      ctx.moveTo(cx, cy - outer);
      for (let i = 0; i < spikes; i++) {
        ctx.lineTo(cx + Math.cos(rot) * outer, cy + Math.sin(rot) * outer);
        rot += Math.PI / spikes;
        ctx.lineTo(cx + Math.cos(rot) * inner, cy + Math.sin(rot) * inner);
        rot += Math.PI / spikes;
      }
      ctx.lineTo(cx, cy - outer);
    } else {
      ctx.rect(0, 0, size, size);
    }
    ctx.closePath();
  }

  function renderStudioLayer(ctx, layer) {
    ctx.save();
    ctx.translate(layer.x, layer.y);
    ctx.rotate((layer.rotation || 0) * Math.PI / 180);
    ctx.scale(layer.scale || 1, layer.scale || 1);

    if (layer.type === "emoji") {
      ctx.font = "112px 'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(layer.emoji, 0, 6);
    } else if (layer.type === "image") {
      const img = getCachedImage(layer.src);
      if (img) {
        const sz = 160;
        ctx.shadowColor = "rgba(0,0,0,0.22)";
        ctx.shadowBlur = 12;
        ctx.drawImage(img, -sz / 2, -sz / 2, sz, sz);
        ctx.shadowBlur = 0;
      }
    } else if (layer.type === "text") {
      const txt = layer.text || "";
      ctx.font = `900 54px "Segoe UI", Tahoma, "Noto Sans Arabic", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.direction = "rtl";
      const metrics = ctx.measureText(txt);
      const tw = metrics.width;
      if (layer.style === "pill") {
        const padX = 28, padY = 18;
        const rw = Math.max(90, tw + padX * 2);
        const rh = 78;
        ctx.fillStyle = layer.bgColor || "#0B66FF";
        ctx.shadowColor = "rgba(0,0,0,0.22)";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.roundRect(-rw / 2, -rh / 2, rw, rh, 38);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = layer.color || "#FFFFFF";
        ctx.fillText(txt, 0, 2);
      } else if (layer.style === "outline") {
        ctx.lineJoin = "round";
        ctx.miterLimit = 2;
        ctx.lineWidth = 14;
        ctx.strokeStyle = layer.bgColor || "#0C1E38";
        ctx.strokeText(txt, 0, 2);
        ctx.fillStyle = layer.color || "#FFFFFF";
        ctx.fillText(txt, 0, 2);
      } else {
        ctx.shadowColor = "rgba(0,0,0,0.35)";
        ctx.shadowBlur = 8;
        ctx.fillStyle = layer.color || "#FFFFFF";
        ctx.fillText(txt, 0, 2);
        ctx.shadowBlur = 0;
      }
    }
    ctx.restore();
  }

  function getLayerBounds(layer) {
    const sc = layer.scale || 1;
    if (layer.type === "emoji") return { halfW: 60 * sc, halfH: 60 * sc };
    if (layer.type === "image") return { halfW: 82 * sc, halfH: 82 * sc };
    // text
    studioMainCtx.save();
    studioMainCtx.font = `900 54px "Segoe UI", Tahoma, "Noto Sans Arabic", sans-serif`;
    const w = Math.max(100, studioMainCtx.measureText(layer.text || "").width + 58);
    studioMainCtx.restore();
    return { halfW: (w / 2) * sc, halfH: 46 * sc };
  }

  function renderStudioToContext(ctx, includeSelection = false) {
    ctx.clearRect(0, 0, STUDIO_SIZE, STUDIO_SIZE);

    // 1. Background shape + photo fill
    if (studio.shape !== "none" || studio.photoImg || studio.bgOption.type !== "transparent") {
      ctx.save();
      if (studio.shape !== "none") {
        // Optional WhatsApp white outer die-cut border
        if (studio.whiteBorder && (studio.bgOption.type !== "transparent" || studio.photoImg)) {
          ctx.save();
          ctx.shadowColor = "rgba(9, 36, 78, 0.25)";
          ctx.shadowBlur = 14;
          ctx.shadowOffsetY = 4;
          traceStickerShapePath(ctx, studio.shape, 28, STUDIO_SIZE);
          ctx.lineWidth = 24;
          ctx.lineJoin = "round";
          ctx.strokeStyle = "#FFFFFF";
          ctx.stroke();
          ctx.restore();
        }
        traceStickerShapePath(ctx, studio.shape, 28, STUDIO_SIZE);
        ctx.clip();
      }

      if (studio.bgOption.type === "grad") {
        const g = ctx.createLinearGradient(0, 0, STUDIO_SIZE, STUDIO_SIZE);
        g.addColorStop(0, studio.bgOption.c1);
        g.addColorStop(1, studio.bgOption.c2);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, STUDIO_SIZE, STUDIO_SIZE);
      } else if (studio.bgOption.type === "solid") {
        ctx.fillStyle = studio.bgOption.c1;
        ctx.fillRect(0, 0, STUDIO_SIZE, STUDIO_SIZE);
      }

      if (studio.photoImg) {
        const iw = studio.photoImg.width, ih = studio.photoImg.height;
        const scale = Math.max(STUDIO_SIZE / iw, STUDIO_SIZE / ih);
        const dw = iw * scale, dh = ih * scale;
        ctx.drawImage(studio.photoImg, (STUDIO_SIZE - dw) / 2, (STUDIO_SIZE - dh) / 2, dw, dh);
      }
      ctx.restore();
    }

    // 2. Freehand drawing layer
    if (studioDrawCanvas) {
      ctx.drawImage(studioDrawCanvas, 0, 0);
    }

    // 3. Movable Text / Sticker-on-Sticker / Emoji layers
    studio.layers.forEach(layer => renderStudioLayer(ctx, layer));

    // 4. Selection bounding box (only in interactive preview, never in export)
    if (includeSelection && studio.selectedLayerId) {
      const sel = studio.layers.find(l => l.id === studio.selectedLayerId);
      if (sel) {
        const b = getLayerBounds(sel);
        ctx.save();
        ctx.translate(sel.x, sel.y);
        ctx.rotate((sel.rotation || 0) * Math.PI / 180);
        ctx.strokeStyle = "#0B66FF";
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 6]);
        ctx.strokeRect(-b.halfW, -b.halfH, b.halfW * 2, b.halfH * 2);
        ctx.setLineDash([]);
        // Corner dots
        [[-b.halfW, -b.halfH], [b.halfW, -b.halfH], [b.halfW, b.halfH], [-b.halfW, b.halfH]].forEach(([px, py]) => {
          ctx.beginPath();
          ctx.arc(px, py, 8, 0, Math.PI * 2);
          ctx.fillStyle = "#FFFFFF";
          ctx.fill();
          ctx.lineWidth = 3;
          ctx.strokeStyle = "#0B66FF";
          ctx.stroke();
        });
        ctx.restore();
      }
    }
  }

  function renderStudioCanvas() {
    if (!studioMainCtx) return;
    renderStudioToContext(studioMainCtx, true);
  }

  function pushDrawHistory() {
    if (!studioDrawCanvas) return;
    try {
      studio.drawUndo.push(studioDrawCanvas.toDataURL("image/png"));
      if (studio.drawUndo.length > 20) studio.drawUndo.shift();
      studio.drawRedo = [];
      syncDrawUndoButtons();
    } catch (_) {}
  }

  function syncDrawUndoButtons() {
    const uBtn = document.getElementById("st-btn-undo");
    const rBtn = document.getElementById("st-btn-redo");
    const uBtn2 = document.getElementById("st-draw-undo");
    const rBtn2 = document.getElementById("st-draw-redo");
    if (uBtn) uBtn.disabled = studio.drawUndo.length <= 1;
    if (uBtn2) uBtn2.disabled = studio.drawUndo.length <= 1;
    if (rBtn) rBtn.disabled = studio.drawRedo.length === 0;
    if (rBtn2) rBtn2.disabled = studio.drawRedo.length === 0;
  }

  function restoreDrawFromDataUrl(dataUrl) {
    const img = new Image();
    img.onload = () => {
      studioDrawCtx.clearRect(0, 0, STUDIO_SIZE, STUDIO_SIZE);
      studioDrawCtx.drawImage(img, 0, 0);
      renderStudioCanvas();
    };
    img.src = dataUrl;
  }

  function setStudioMode(mode) {
    studio.mode = mode;
    document.getElementById("st-mode-select").classList.toggle("active", mode === "select");
    document.getElementById("st-mode-draw").classList.toggle("active", mode === "draw");
    document.getElementById("st-mode-erase").classList.toggle("active", mode === "erase");
    const brushBtn = document.getElementById("st-tool-brush");
    const eraseBtn = document.getElementById("st-tool-eraser");
    if (brushBtn && eraseBtn) {
      brushBtn.className = mode === "erase" ? "btn btn-ghost" : "btn btn-primary";
      brushBtn.style.cssText = "flex:1;padding:8px 10px;font-size:13px";
      eraseBtn.className = mode === "erase" ? "btn btn-primary" : "btn btn-ghost";
      eraseBtn.style.cssText = "flex:1;padding:8px 10px;font-size:13px";
    }
    const pill = document.getElementById("studio-mode-pill");
    if (pill) {
      pill.textContent = mode === "draw" ? "✏️ وضع الرسم الحر" : mode === "erase" ? "🧽 ممحاة الرسم" : "✋ تحريك العناصر";
    }
    if (studioMainCanvas) {
      studioMainCanvas.style.cursor = mode === "select" ? "grab" : "crosshair";
    }
  }

  function updateLayerInspector() {
    const box = document.getElementById("studio-layer-inspector");
    const sel = studio.layers.find(l => l.id === studio.selectedLayerId);
    if (!sel) {
      box.classList.add("hidden");
      return;
    }
    box.classList.remove("hidden");
    document.getElementById("inspector-label").textContent =
      sel.type === "text" ? "🔤 نص محدد" : sel.type === "emoji" ? `${sel.emoji} إيموجي محدد` : "🏷️ ملصق فوق الملصق";
    const textRow = document.getElementById("insp-text-edit-row");
    if (sel.type === "text") {
      textRow.classList.remove("hidden");
      document.getElementById("insp-text-input").value = sel.text;
    } else {
      textRow.classList.add("hidden");
    }
    document.getElementById("insp-size").value = sel.scale || 1;
    document.getElementById("insp-size-val").textContent = `${Math.round((sel.scale || 1) * 100)}%`;
    document.getElementById("insp-rotate").value = sel.rotation || 0;
    document.getElementById("insp-rotate-val").textContent = `${Math.round(sel.rotation || 0)}°`;
  }

  function canvasCoordsFromEvent(ev) {
    const rect = studioMainCanvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - rect.left) / rect.width) * STUDIO_SIZE,
      y: ((ev.clientY - rect.top) / rect.height) * STUDIO_SIZE
    };
  }

  function hitTestLayer(pt) {
    for (let i = studio.layers.length - 1; i >= 0; i--) {
      const l = studio.layers[i];
      const b = getLayerBounds(l);
      const dx = pt.x - l.x;
      const dy = pt.y - l.y;
      const ang = -(l.rotation || 0) * Math.PI / 180;
      const lx = dx * Math.cos(ang) - dy * Math.sin(ang);
      const ly = dx * Math.sin(ang) + dy * Math.cos(ang);
      if (Math.abs(lx) <= b.halfW + 10 && Math.abs(ly) <= b.halfH + 10) {
        return l;
      }
    }
    return null;
  }

  function resetStickerStudio() {
    studio.shape = "rounded";
    studio.bgOption = STICKER_BG_OPTIONS[0];
    studio.whiteBorder = true;
    studio.photoImg = null;
    studio.layers = [];
    studio.selectedLayerId = null;
    document.getElementById("st-white-border").checked = true;
    document.getElementById("st-remove-photo").classList.add("hidden");
    document.getElementById("st-save-name").value = "";
    document.getElementById("st-new-text").value = "";
    document.querySelectorAll("[data-st-shape]").forEach(b => b.classList.toggle("active", b.dataset.stShape === "rounded"));
    document.querySelectorAll("[data-bg-id]").forEach(b => b.classList.toggle("active", b.dataset.bgId === STICKER_BG_OPTIONS[0].id));
    if (studioDrawCtx) {
      studioDrawCtx.clearRect(0, 0, STUDIO_SIZE, STUDIO_SIZE);
      studio.drawUndo = [studioDrawCanvas.toDataURL("image/png")];
      studio.drawRedo = [];
      syncDrawUndoButtons();
    }
    setStudioMode("select");
    updateLayerInspector();
    renderStudioCanvas();
  }

  function refreshOverlayCustomStickers() {
    const wrap = document.getElementById("st-overlay-custom-wrap");
    const grid = document.getElementById("st-overlay-custom");
    const me = getCurrentUser();
    const mine = (state.customStickers || []).filter(s => s.ownerUrl === "shared" || s.ownerUrl === me?.url);
    if (mine.length === 0) {
      wrap.classList.add("hidden");
      return;
    }
    wrap.classList.remove("hidden");
    grid.innerHTML = mine.slice().reverse().map(cs => `
      <button type="button" class="studio-stamp-btn" data-stamp-custom="${cs.id}" title="${escapeHtml(cs.name || "ملصق")}">
        <img src="${cs.dataUrl}" alt="" />
      </button>
    `).join("");
  }

  function initStickerStudioOnce() {
    if (studio.initialized) return;
    studio.initialized = true;
    studioMainCanvas = document.getElementById("sticker-canvas");
    studioMainCtx = studioMainCanvas.getContext("2d");
    studioDrawCanvas = document.createElement("canvas");
    studioDrawCanvas.width = STUDIO_SIZE;
    studioDrawCanvas.height = STUDIO_SIZE;
    studioDrawCtx = studioDrawCanvas.getContext("2d");
    studio.drawUndo = [studioDrawCanvas.toDataURL("image/png")];

    // Build Background Swatches
    document.getElementById("st-bg-swatches").innerHTML = STICKER_BG_OPTIONS.map((opt, idx) => {
      let bgStyle = "";
      if (opt.type === "grad") bgStyle = `background:linear-gradient(135deg,${opt.c1},${opt.c2})`;
      else if (opt.type === "solid") bgStyle = `background:${opt.c1}`;
      else bgStyle = `background:repeating-conic-gradient(#cbd5e1 0% 25%, #fff 0% 50%) 50% / 12px 12px`;
      return `<button type="button" class="swatch-btn ${idx === 0 ? "active" : ""}" data-bg-id="${opt.id}" title="${opt.label}" style="${bgStyle}"></button>`;
    }).join("");

    // Build Draw Colors
    const buildColorRow = (containerId, attrName, defaultHex) => {
      document.getElementById(containerId).innerHTML = STICKER_PALETTE.map(c =>
        `<button type="button" class="swatch-btn ${c === defaultHex ? "active" : ""}" data-${attrName}="${c}" style="background:${c}" title="${c}"></button>`
      ).join("") + `<input type="color" class="color-input-swatch" data-${attrName}-picker value="${defaultHex}" title="لون مخصص" />`;
    };
    buildColorRow("st-draw-colors", "draw-color", studio.brushColor);
    buildColorRow("st-text-colors", "text-color", studio.textColor);
    buildColorRow("st-text-bg-colors", "text-bg", studio.textBgColor);

    // Built-in Stickers & Emojis for Sticker-on-Sticker overlay
    document.getElementById("st-overlay-stickers").innerHTML = ALL_STICKERS.map(st =>
      `<button type="button" class="studio-stamp-btn" data-stamp-builtin="${st.id}" title="${st.label}">${buildStickerSvg(st)}</button>`
    ).join("");
    document.getElementById("st-overlay-emojis").innerHTML = EMOJIS.map(em =>
      `<button type="button" class="emoji-btn" style="font-size:21px;padding:3px" data-stamp-emoji="${em}">${em}</button>`
    ).join("");

    // Studio tabs
    document.querySelectorAll("[data-studio-tab]").forEach(btn => {
      btn.addEventListener("click", () => {
        const tab = btn.dataset.studioTab;
        document.querySelectorAll("[data-studio-tab]").forEach(b => b.classList.toggle("active", b === btn));
        ["bg", "draw", "text", "overlay"].forEach(t => {
          document.getElementById(`studio-panel-${t}`).classList.toggle("hidden", t !== tab);
        });
        if (tab === "draw" && studio.mode === "select") setStudioMode("draw");
        else if (tab !== "draw" && studio.mode !== "select") setStudioMode("select");
      });
    });

    // Quick mode buttons
    document.getElementById("st-mode-select").addEventListener("click", () => setStudioMode("select"));
    document.getElementById("st-mode-draw").addEventListener("click", () => setStudioMode("draw"));
    document.getElementById("st-mode-erase").addEventListener("click", () => setStudioMode("erase"));
    document.getElementById("st-tool-brush").addEventListener("click", () => setStudioMode("draw"));
    document.getElementById("st-tool-eraser").addEventListener("click", () => setStudioMode("erase"));

    // Undo / Redo / Clear
    const doUndo = () => {
      if (studio.drawUndo.length <= 1) return;
      studio.drawRedo.push(studio.drawUndo.pop());
      restoreDrawFromDataUrl(studio.drawUndo[studio.drawUndo.length - 1]);
      syncDrawUndoButtons();
    };
    const doRedo = () => {
      if (studio.drawRedo.length === 0) return;
      const next = studio.drawRedo.pop();
      studio.drawUndo.push(next);
      restoreDrawFromDataUrl(next);
      syncDrawUndoButtons();
    };
    document.getElementById("st-btn-undo").addEventListener("click", doUndo);
    document.getElementById("st-draw-undo").addEventListener("click", doUndo);
    document.getElementById("st-btn-redo").addEventListener("click", doRedo);
    document.getElementById("st-draw-redo").addEventListener("click", doRedo);
    document.getElementById("st-draw-clear").addEventListener("click", () => {
      studioDrawCtx.clearRect(0, 0, STUDIO_SIZE, STUDIO_SIZE);
      pushDrawHistory();
      renderStudioCanvas();
    });

    // Photo upload
    document.getElementById("st-upload-photo").addEventListener("click", () => document.getElementById("st-photo-file").click());
    document.getElementById("st-photo-file").addEventListener("change", async e => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file) return;
      const dataUrl = await compressImageFile(file, 540);
      if (!dataUrl) return;
      const img = new Image();
      img.onload = () => {
        studio.photoImg = img;
        document.getElementById("st-remove-photo").classList.remove("hidden");
        renderStudioCanvas();
      };
      img.src = dataUrl;
    });
    document.getElementById("st-remove-photo").addEventListener("click", () => {
      studio.photoImg = null;
      document.getElementById("st-remove-photo").classList.add("hidden");
      renderStudioCanvas();
    });

    // Shape & BG & White border
    document.getElementById("st-shape-grid").addEventListener("click", e => {
      const btn = e.target.closest("[data-st-shape]");
      if (!btn) return;
      studio.shape = btn.dataset.stShape;
      document.querySelectorAll("[data-st-shape]").forEach(b => b.classList.toggle("active", b === btn));
      renderStudioCanvas();
    });
    document.getElementById("st-bg-swatches").addEventListener("click", e => {
      const btn = e.target.closest("[data-bg-id]");
      if (!btn) return;
      const opt = STICKER_BG_OPTIONS.find(o => o.id === btn.dataset.bgId);
      if (!opt) return;
      studio.bgOption = opt;
      document.querySelectorAll("[data-bg-id]").forEach(b => b.classList.toggle("active", b === btn));
      renderStudioCanvas();
    });
    document.getElementById("st-white-border").addEventListener("change", e => {
      studio.whiteBorder = e.target.checked;
      renderStudioCanvas();
    });

    // Draw colors & brush size
    document.getElementById("st-draw-colors").addEventListener("click", e => {
      const btn = e.target.closest("[data-draw-color]");
      if (!btn) return;
      studio.brushColor = btn.dataset.drawColor;
      document.querySelectorAll("[data-draw-color]").forEach(b => b.classList.toggle("active", b === btn));
      document.getElementById("st-brush-preview").style.background = studio.brushColor;
      setStudioMode("draw");
    });
    document.querySelector("[data-draw-color-picker]").addEventListener("input", e => {
      studio.brushColor = e.target.value;
      document.getElementById("st-brush-preview").style.background = studio.brushColor;
      setStudioMode("draw");
    });
    document.getElementById("st-brush-size").addEventListener("input", e => {
      studio.brushSize = Number(e.target.value);
      document.getElementById("st-brush-size-val").textContent = `${studio.brushSize}px`;
      const dot = document.getElementById("st-brush-preview");
      const px = Math.min(34, Math.max(6, studio.brushSize));
      dot.style.width = `${px}px`;
      dot.style.height = `${px}px`;
    });

    // Text tools
    document.getElementById("st-text-style-grid").addEventListener("click", e => {
      const btn = e.target.closest("[data-tx-style]");
      if (!btn) return;
      studio.textStyle = btn.dataset.txStyle;
      document.querySelectorAll("[data-tx-style]").forEach(b => b.classList.toggle("active", b === btn));
      document.getElementById("st-text-bg-group").classList.toggle("hidden", studio.textStyle === "plain");
      const sel = studio.layers.find(l => l.id === studio.selectedLayerId && l.type === "text");
      if (sel) { sel.style = studio.textStyle; renderStudioCanvas(); }
    });
    document.getElementById("st-text-colors").addEventListener("click", e => {
      const btn = e.target.closest("[data-text-color]");
      if (!btn) return;
      studio.textColor = btn.dataset.textColor;
      document.querySelectorAll("[data-text-color]").forEach(b => b.classList.toggle("active", b === btn));
      const sel = studio.layers.find(l => l.id === studio.selectedLayerId && l.type === "text");
      if (sel) { sel.color = studio.textColor; renderStudioCanvas(); }
    });
    document.querySelector("[data-text-color-picker]").addEventListener("input", e => {
      studio.textColor = e.target.value;
      const sel = studio.layers.find(l => l.id === studio.selectedLayerId && l.type === "text");
      if (sel) { sel.color = studio.textColor; renderStudioCanvas(); }
    });
    document.getElementById("st-text-bg-colors").addEventListener("click", e => {
      const btn = e.target.closest("[data-text-bg]");
      if (!btn) return;
      studio.textBgColor = btn.dataset.textBg;
      document.querySelectorAll("[data-text-bg]").forEach(b => b.classList.toggle("active", b === btn));
      const sel = studio.layers.find(l => l.id === studio.selectedLayerId && l.type === "text");
      if (sel) { sel.bgColor = studio.textBgColor; renderStudioCanvas(); }
    });
    document.querySelector("[data-text-bg-picker]").addEventListener("input", e => {
      studio.textBgColor = e.target.value;
      const sel = studio.layers.find(l => l.id === studio.selectedLayerId && l.type === "text");
      if (sel) { sel.bgColor = studio.textBgColor; renderStudioCanvas(); }
    });

    document.getElementById("st-add-text-btn").addEventListener("click", () => {
      const input = document.getElementById("st-new-text");
      const txt = input.value.trim();
      if (!txt) {
        showToast("صانع الملصقات", "اكتب الكلام الذي تريد إضافته على الملصق أولاً.");
        input.focus();
        return;
      }
      const layer = {
        id: uid("ly"),
        type: "text",
        text: txt,
        style: studio.textStyle,
        color: studio.textColor,
        bgColor: studio.textBgColor,
        x: STUDIO_SIZE / 2,
        y: STUDIO_SIZE * 0.72,
        scale: 1,
        rotation: 0
      };
      studio.layers.push(layer);
      studio.selectedLayerId = layer.id;
      input.value = "";
      setStudioMode("select");
      updateLayerInspector();
      renderStudioCanvas();
    });

    // Overlay Sticker-on-Sticker & Emojis
    document.getElementById("st-overlay-stickers").addEventListener("click", e => {
      const btn = e.target.closest("[data-stamp-builtin]");
      if (!btn) return;
      const st = ALL_STICKERS.find(s => s.id === btn.dataset.stampBuiltin);
      if (!st) return;
      const src = stickerToDataUrl(st);
      const layer = {
        id: uid("ly"),
        type: "image",
        src,
        x: STUDIO_SIZE / 2 + (Math.random() - 0.5) * 60,
        y: STUDIO_SIZE / 2 + (Math.random() - 0.5) * 60,
        scale: 0.9,
        rotation: 0
      };
      getCachedImage(src);
      studio.layers.push(layer);
      studio.selectedLayerId = layer.id;
      setStudioMode("select");
      updateLayerInspector();
      renderStudioCanvas();
    });
    document.getElementById("st-overlay-custom").addEventListener("click", e => {
      const btn = e.target.closest("[data-stamp-custom]");
      if (!btn) return;
      const cs = (state.customStickers || []).find(s => s.id === btn.dataset.stampCustom);
      if (!cs) return;
      const layer = {
        id: uid("ly"),
        type: "image",
        src: cs.dataUrl,
        x: STUDIO_SIZE / 2,
        y: STUDIO_SIZE / 2,
        scale: 0.95,
        rotation: 0
      };
      getCachedImage(cs.dataUrl);
      studio.layers.push(layer);
      studio.selectedLayerId = layer.id;
      setStudioMode("select");
      updateLayerInspector();
      renderStudioCanvas();
    });
    document.getElementById("st-overlay-emojis").addEventListener("click", e => {
      const btn = e.target.closest("[data-stamp-emoji]");
      if (!btn) return;
      const layer = {
        id: uid("ly"),
        type: "emoji",
        emoji: btn.dataset.stampEmoji,
        x: STUDIO_SIZE / 2 + (Math.random() - 0.5) * 70,
        y: STUDIO_SIZE * 0.42 + (Math.random() - 0.5) * 50,
        scale: 1,
        rotation: 0
      };
      studio.layers.push(layer);
      studio.selectedLayerId = layer.id;
      setStudioMode("select");
      updateLayerInspector();
      renderStudioCanvas();
    });

    // Inspector controls
    document.getElementById("insp-text-input").addEventListener("input", e => {
      const sel = studio.layers.find(l => l.id === studio.selectedLayerId && l.type === "text");
      if (sel) { sel.text = e.target.value; renderStudioCanvas(); }
    });
    document.getElementById("insp-size").addEventListener("input", e => {
      const sel = studio.layers.find(l => l.id === studio.selectedLayerId);
      if (!sel) return;
      sel.scale = Number(e.target.value);
      document.getElementById("insp-size-val").textContent = `${Math.round(sel.scale * 100)}%`;
      renderStudioCanvas();
    });
    document.getElementById("insp-rotate").addEventListener("input", e => {
      const sel = studio.layers.find(l => l.id === studio.selectedLayerId);
      if (!sel) return;
      sel.rotation = Number(e.target.value);
      document.getElementById("insp-rotate-val").textContent = `${Math.round(sel.rotation)}°`;
      renderStudioCanvas();
    });
    document.getElementById("insp-delete").addEventListener("click", () => {
      studio.layers = studio.layers.filter(l => l.id !== studio.selectedLayerId);
      studio.selectedLayerId = null;
      updateLayerInspector();
      renderStudioCanvas();
    });
    document.getElementById("insp-front").addEventListener("click", () => {
      const idx = studio.layers.findIndex(l => l.id === studio.selectedLayerId);
      if (idx >= 0 && idx < studio.layers.length - 1) {
        const [item] = studio.layers.splice(idx, 1);
        studio.layers.push(item);
        renderStudioCanvas();
      }
    });
    document.getElementById("insp-back").addEventListener("click", () => {
      const idx = studio.layers.findIndex(l => l.id === studio.selectedLayerId);
      if (idx > 0) {
        const [item] = studio.layers.splice(idx, 1);
        studio.layers.unshift(item);
        renderStudioCanvas();
      }
    });

    // Pointer events on canvas (works smoothly on Mouse & Touch!)
    studioMainCanvas.addEventListener("pointerdown", ev => {
      ev.preventDefault();
      studioMainCanvas.setPointerCapture(ev.pointerId);
      const pt = canvasCoordsFromEvent(ev);
      studio.isPointerDown = true;
      studio.lastPt = pt;

      if (studio.mode === "draw" || studio.mode === "erase") {
        studioDrawCtx.save();
        studioDrawCtx.lineCap = "round";
        studioDrawCtx.lineJoin = "round";
        studioDrawCtx.lineWidth = studio.brushSize * 1.6;
        if (studio.mode === "erase") {
          studioDrawCtx.globalCompositeOperation = "destination-out";
          studioDrawCtx.strokeStyle = "rgba(0,0,0,1)";
        } else {
          studioDrawCtx.globalCompositeOperation = "source-over";
          studioDrawCtx.strokeStyle = studio.brushColor;
        }
        studioDrawCtx.beginPath();
        studioDrawCtx.moveTo(pt.x, pt.y);
        studioDrawCtx.lineTo(pt.x + 0.1, pt.y + 0.1);
        studioDrawCtx.stroke();
        studioDrawCtx.restore();
        renderStudioCanvas();
      } else {
        const hit = hitTestLayer(pt);
        studio.selectedLayerId = hit ? hit.id : null;
        studio.dragInfo = hit ? { id: hit.id, ox: pt.x - hit.x, oy: pt.y - hit.y } : null;
        studioMainCanvas.style.cursor = hit ? "grabbing" : "grab";
        updateLayerInspector();
        renderStudioCanvas();
      }
    });

    studioMainCanvas.addEventListener("pointermove", ev => {
      if (!studio.isPointerDown) return;
      const pt = canvasCoordsFromEvent(ev);
      if (studio.mode === "draw" || studio.mode === "erase") {
        studioDrawCtx.save();
        studioDrawCtx.lineCap = "round";
        studioDrawCtx.lineJoin = "round";
        studioDrawCtx.lineWidth = studio.brushSize * 1.6;
        if (studio.mode === "erase") {
          studioDrawCtx.globalCompositeOperation = "destination-out";
          studioDrawCtx.strokeStyle = "rgba(0,0,0,1)";
        } else {
          studioDrawCtx.globalCompositeOperation = "source-over";
          studioDrawCtx.strokeStyle = studio.brushColor;
        }
        studioDrawCtx.beginPath();
        studioDrawCtx.moveTo(studio.lastPt.x, studio.lastPt.y);
        studioDrawCtx.lineTo(pt.x, pt.y);
        studioDrawCtx.stroke();
        studioDrawCtx.restore();
        studio.lastPt = pt;
        renderStudioCanvas();
      } else if (studio.dragInfo) {
        const layer = studio.layers.find(l => l.id === studio.dragInfo.id);
        if (layer) {
          layer.x = Math.max(20, Math.min(STUDIO_SIZE - 20, pt.x - studio.dragInfo.ox));
          layer.y = Math.max(20, Math.min(STUDIO_SIZE - 20, pt.y - studio.dragInfo.oy));
          renderStudioCanvas();
        }
      }
    });

    const endPointer = () => {
      if (!studio.isPointerDown) return;
      studio.isPointerDown = false;
      if (studio.mode === "draw" || studio.mode === "erase") {
        pushDrawHistory();
      }
      studio.dragInfo = null;
      if (studioMainCanvas && studio.mode === "select") studioMainCanvas.style.cursor = "grab";
    };
    studioMainCanvas.addEventListener("pointerup", endPointer);
    studioMainCanvas.addEventListener("pointercancel", endPointer);

    // Reset, Save, Save & Send
    document.getElementById("st-reset-all").addEventListener("click", resetStickerStudio);
    document.getElementById("st-save-only").addEventListener("click", () => saveCustomSticker(false));
    document.getElementById("st-save-and-send").addEventListener("click", () => saveCustomSticker(true));
  }

  function exportStudioStickerDataUrl() {
    const outCanvas = document.createElement("canvas");
    outCanvas.width = 300;
    outCanvas.height = 300;
    const outCtx = outCanvas.getContext("2d");

    const fullCanvas = document.createElement("canvas");
    fullCanvas.width = STUDIO_SIZE;
    fullCanvas.height = STUDIO_SIZE;
    renderStudioToContext(fullCanvas.getContext("2d"), false);

    outCtx.drawImage(fullCanvas, 0, 0, 300, 300);
    try {
      const webp = outCanvas.toDataURL("image/webp", 0.86);
      if (webp.startsWith("data:image/webp")) return webp;
    } catch (_) {}
    return outCanvas.toDataURL("image/png");
  }

  function openStickerMakerModal() {
    closePickers();
    initStickerStudioOnce();
    refreshOverlayCustomStickers();
    // Start with a fresh inviting canvas if empty
    if (studio.layers.length === 0 && !studio.photoImg) {
      renderStudioCanvas();
    }
    openModal("modal-sticker-maker");
  }


  /* ============================================================
     SOCKET.IO REAL-TIME CONNECTION
     ============================================================ */
  function disconnectSocket() {
    if (socket) {
      try { socket.disconnect(); } catch (_) {}
      socket = null;
    }
  }

  function connectSocket() {
    disconnectSocket();
    const token = getSessionToken();
    if (!token || typeof io !== "function") return;
    const banner = document.getElementById("conn-banner");

    socket = io({ auth: { token } });

    socket.on("connect", () => {
      if (banner) banner.classList.add("hidden");
    });

    socket.on("disconnect", () => {
      if (state.me && banner) banner.classList.remove("hidden");
    });

    socket.on("connect_error", err => {
      if (err && err.message === "UNAUTHORIZED") {
        handleForceLogout();
      }
    });

    socket.on("presence:update", ({ url, online }) => {
      const u = state.users.find(x => x.url === url);
      if (u) {
        u.online = !!online;
        renderSidebar();
        if (activeChat && activeChat.type === "dm" && activeChat.id === url) {
          updateChatHeader();
        }
        if (state.me && state.me.isAdmin) renderAdminConsole();
      }
    });

    socket.on("user:updated", pub => {
      upsertUser(pub);
      renderSidebar();
      if (activeChat && activeChat.type === "dm" && activeChat.id === pub.url) {
        updateChatHeader();
        renderMessages();
      }
      if (state.me && state.me.isAdmin) renderAdminConsole();
    });

    socket.on("admin:user_joined", pub => {
      if (!state.me || !state.me.isAdmin) return;
      upsertUser(pub);
      renderAdminConsole();
      showToast("Bffchat", `انضم مستخدم جديد: ${pub.name}`, pub.avatar || ADMIN_AVATAR_URL);
    });

    socket.on("message:new", ({ message, sender }) => {
      if (!message || !state.me || state.me.isAdmin) return;
      if (sender) upsertUser(sender);
      if (!message.groupId && message.from !== state.me.url && !state.contacts.includes(message.from)) {
        state.contacts.push(message.from);
      }
      if (!state.messages.some(m => m.id === message.id)) {
        state.messages.push(message);
      }

      const isMyMsg = message.from === state.me.url;
      const inThisChat = message.groupId
        ? (activeChat && activeChat.type === "group" && activeChat.id === message.groupId)
        : (activeChat && activeChat.type === "dm" && (activeChat.id === message.from || activeChat.id === message.to));

      if (inThisChat) {
        renderMessages();
        if (!isMyMsg && document.visibilityState === "visible") {
          markActiveChatRead();
        }
      }
      renderSidebar();
      updateUnreadBadges();

      if (!isMyMsg && message.from !== "system") {
        const senderUser = sender || getUser(message.from);
        if (message.groupId) {
          const grp = getGroup(message.groupId);
          if (senderUser && grp) {
            triggerIncomingNotification({
              sender: senderUser,
              group: grp,
              previewText: previewForMsg(message),
              chatType: "group",
              chatId: grp.id
            });
          }
        } else if (senderUser) {
          triggerIncomingNotification({
            sender: senderUser,
            previewText: previewForMsg(message),
            chatType: "dm",
            chatId: senderUser.url
          });
        }
      }
    });

    socket.on("message:reaction", ({ messageId, reactions }) => {
      const m = state.messages.find(x => x.id === messageId);
      if (!m) return;
      m.reactions = reactions || {};
      if (activeChat) renderMessages();
    });

    socket.on("message:deleted", ({ messageId }) => {
      const idx = state.messages.findIndex(x => x.id === messageId);
      if (idx >= 0) {
        state.messages.splice(idx, 1);
        renderSidebar();
        if (activeChat) renderMessages();
        updateUnreadBadges();
      }
    });

    socket.on("chat:read", ({ chatType, groupId, by, messageIds }) => {
      if (chatType === "dm") {
        const ids = new Set(messageIds || []);
        state.messages.forEach(m => {
          if (ids.has(m.id)) m.read = true;
        });
        if (activeChat && activeChat.type === "dm" && activeChat.id === by) {
          renderMessages();
        }
      } else if (chatType === "group") {
        const ids = new Set(messageIds || []);
        state.messages.forEach(m => {
          if (ids.has(m.id)) {
            m.readBy = Array.isArray(m.readBy) ? m.readBy : [];
            if (!m.readBy.includes(by)) m.readBy.push(by);
          }
        });
      }
      renderSidebar();
    });

    socket.on("group:updated", ({ group, users }) => {
      if (!state.me || state.me.isAdmin) return;
      if (Array.isArray(users)) users.forEach(upsertUser);
      upsertGroup(group);
      renderSidebar();
      if (activeChat && activeChat.type === "group" && activeChat.id === group.id) {
        updateChatHeader();
        renderMessages();
      }
      const giModal = document.getElementById("modal-group-info");
      if (giModal && !giModal.classList.contains("hidden") && activeChat && activeChat.type === "group" && activeChat.id === group.id) {
        openGroupInfoModal(group.id);
      }
    });

    socket.on("group:removed", ({ groupId }) => {
      state.groups = state.groups.filter(g => g.id !== groupId);
      state.messages = state.messages.filter(m => m.groupId !== groupId);
      if (activeChat && activeChat.type === "group" && activeChat.id === groupId) {
        activeChat = null;
        document.getElementById("active-chat-view").classList.add("hidden");
        document.getElementById("empty-chat-state").classList.remove("hidden");
      }
      renderSidebar();
      updateUnreadBadges();
    });

    socket.on("broadcast:new", ({ broadcast }) => {
      if (!broadcast) return;
      if (!state.broadcasts.some(b => b.id === broadcast.id)) {
        state.broadcasts.push(broadcast);
      }
      if (state.me && state.me.isAdmin) {
        renderAdminConsole();
        return;
      }
      if (activeChat && activeChat.type === "dm" && activeChat.id === ADMIN_URL) {
        renderMessages();
        markActiveChatRead();
      }
      renderSidebar();
      updateUnreadBadges();
      triggerIncomingNotification({
        sender: getUser(ADMIN_URL),
        previewText: broadcast.text || "تحديث رسمي",
        chatType: "dm",
        chatId: ADMIN_URL
      });
    });

    socket.on("broadcast:deleted", ({ id }) => {
      state.broadcasts = state.broadcasts.filter(b => b.id !== id);
      if (state.me && state.me.isAdmin) renderAdminConsole();
      else {
        renderSidebar();
        if (activeChat && activeChat.type === "dm" && activeChat.id === ADMIN_URL) renderMessages();
        updateUnreadBadges();
      }
    });

    socket.on("typing:update", ({ chatType, groupId, from, typing }) => {
      const key = chatType === "group" ? `g:${groupId}` : `d:${from}`;
      let set = typingState.get(key);
      if (!set) { set = new Set(); typingState.set(key, set); }
      const timerKey = `${key}:${from}`;
      clearTimeout(typingTimers.get(timerKey));
      if (typing) {
        set.add(from);
        typingTimers.set(timerKey, setTimeout(() => {
          set.delete(from);
          if (activeChat) updateChatHeader();
        }, 4000));
      } else {
        set.delete(from);
      }
      if (
        (chatType === "dm" && activeChat && activeChat.type === "dm" && activeChat.id === from) ||
        (chatType === "group" && activeChat && activeChat.type === "group" && activeChat.id === groupId)
      ) {
        updateChatHeader();
      }
    });
  }

  function emitTyping(isTyping) {
    if (!socket || !activeChat || activeChat.id === ADMIN_URL) return;
    if (isTyping === myTypingActive && !isTyping) return;
    myTypingActive = isTyping;
    socket.emit(isTyping ? "typing:start" : "typing:stop", {
      chatType: activeChat.type,
      chatId: activeChat.id
    });
  }

  function handleForceLogout() {
    disconnectSocket();
    setSessionToken("");
    state.me = null;
    state.sessionUrl = null;
    activeChat = null;
    document.getElementById("app-screen").classList.add("hidden");
    document.getElementById("admin-screen").classList.add("hidden");
    document.getElementById("auth-screen").classList.remove("hidden");
    updateUnreadBadges();
  }

  /* ============================================================
     DYNAMIC ORIGIN PREFIXES & HEALTH CHECK
     ============================================================ */
  function updateOriginPrefixes() {
    const label = originHostLabel();
    document.querySelectorAll(".dynamic-origin-prefix").forEach(el => {
      el.textContent = label;
    });
  }

  async function checkServerHealth() {
    try {
      const h = await api("/api/health");
      const hint = document.getElementById("admin-config-hint");
      if (hint && h.adminConfigured) {
        hint.innerHTML = '🛡️ حساب الإدارة <strong class="ltr">@bffchat</strong> مفعّل ومحمي بكلمة مرور السيرفر.';
      }
    } catch (_) {}
  }

  /* ============================================================
     AUTH SCREEN LOGIC
     ============================================================ */
  function initAuthScreen() {
    document.getElementById("admin-form-badge").innerHTML = VERIFIED_BADGE_SVG;
    const picker = document.getElementById("su-avatar-picker");
    picker.innerHTML = PRESET_AVATARS.map((src, i) => `
      <button type="button" class="avatar-choice ${i === 0 ? "selected" : ""}" data-avatar-idx="${i}" aria-label="صورة ${i + 1}">
        <img src="${src}" alt="أفاتار ${i + 1}" />
      </button>
    `).join("");

    picker.addEventListener("click", e => {
      const btn = e.target.closest(".avatar-choice");
      if (!btn || !btn.dataset.avatarIdx) return;
      picker.querySelectorAll(".avatar-choice").forEach(b => b.classList.remove("selected"));
      btn.classList.add("selected");
      selectedSignupAvatar = PRESET_AVATARS[Number(btn.dataset.avatarIdx)];
    });

    document.getElementById("su-upload-trigger").addEventListener("click", () => {
      document.getElementById("su-avatar-file").click();
    });
    document.getElementById("su-avatar-file").addEventListener("change", async e => {
      const file = e.target.files?.[0];
      if (!file) return;
      const dataUrl = await compressImageFile(file, 260);
      if (dataUrl) {
        selectedSignupAvatar = dataUrl;
        picker.querySelectorAll(".avatar-choice").forEach(b => b.classList.remove("selected"));
        let customBtn = picker.querySelector(".custom-upload-av");
        if (!customBtn) {
          customBtn = document.createElement("button");
          customBtn.type = "button";
          customBtn.className = "avatar-choice custom-upload-av selected";
          picker.prepend(customBtn);
        }
        customBtn.classList.add("selected");
        customBtn.innerHTML = `<img src="${dataUrl}" alt="صورتك" />`;
      }
    });

    document.querySelectorAll("[data-auth-tab]").forEach(btn => {
      btn.addEventListener("click", () => {
        const tab = btn.dataset.authTab;
        document.querySelectorAll("[data-auth-tab]").forEach(b => b.classList.toggle("active", b === btn));
        document.getElementById("form-signup").classList.toggle("hidden", tab !== "signup");
        document.getElementById("form-login").classList.toggle("hidden", tab !== "login");
        document.getElementById("form-admin").classList.toggle("hidden", tab !== "admin");
      });
    });

    document.querySelectorAll("[data-toggle-pass]").forEach(btn => {
      btn.addEventListener("click", () => {
        const input = document.getElementById(btn.dataset.togglePass);
        input.type = input.type === "password" ? "text" : "password";
      });
    });

    const suUrl = document.getElementById("su-url");
    const suWrap = document.getElementById("su-url-wrap");
    const suMsg = document.getElementById("su-url-msg");
    suUrl.addEventListener("input", () => {
      clearTimeout(urlCheckTimer);
      const val = suUrl.value;
      if (!val.trim()) {
        suWrap.classList.remove("is-error", "is-valid");
        suMsg.className = "field-msg info";
        suMsg.textContent = "ممنوع استخدام أسماء شركات مثل whatsapp أو facebook أو google.";
        return;
      }
      const local = validateUserUrlLocal(val);
      if (!local.ok) {
        suWrap.classList.add("is-error");
        suWrap.classList.remove("is-valid");
        suMsg.className = "field-msg err";
        suMsg.textContent = local.message;
        return;
      }
      suWrap.classList.remove("is-error", "is-valid");
      suMsg.className = "field-msg info";
      suMsg.textContent = local.message;
      urlCheckTimer = setTimeout(async () => {
        try {
          const serverRes = await api(`/api/url/check?slug=${encodeURIComponent(val)}`);
          suWrap.classList.toggle("is-error", !serverRes.ok);
          suWrap.classList.toggle("is-valid", serverRes.ok);
          suMsg.className = "field-msg " + (serverRes.ok ? "ok" : "err");
          suMsg.textContent = serverRes.ok ? `✅ متاح: ${originHostLabel()}${serverRes.slug}` : serverRes.message;
        } catch (_) {}
      }, 280);
    });

    document.getElementById("form-signup").addEventListener("submit", async e => {
      e.preventDefault();
      const btn = document.getElementById("su-submit-btn");
      const name = document.getElementById("su-name").value.trim();
      const urlVal = suUrl.value;
      const password = document.getElementById("su-pass").value;
      const local = validateUserUrlLocal(urlVal);
      if (!local.ok) {
        suWrap.classList.add("is-error");
        suMsg.className = "field-msg err";
        suMsg.textContent = local.message;
        suUrl.focus();
        return;
      }
      btn.disabled = true;
      try {
        const res = await api("/api/auth/signup", {
          method: "POST",
          body: JSON.stringify({ name, url: urlVal, password, avatar: selectedSignupAvatar })
        });
        setSessionToken(res.token);
        applyBootstrap(res.bootstrap);
        enterApp();
        showToast("Bffchat v2", `أهلاً ${state.me.name}! رابطك جاهز للمشاركة مع أصحابك.`, state.me.avatar);
      } catch (err) {
        suWrap.classList.add("is-error");
        suMsg.className = "field-msg err";
        suMsg.textContent = err.message;
      } finally {
        btn.disabled = false;
      }
    });

    document.getElementById("form-login").addEventListener("submit", async e => {
      e.preventDefault();
      const identifier = document.getElementById("li-id").value.trim();
      const password = document.getElementById("li-pass").value;
      const msgEl = document.getElementById("li-msg");
      msgEl.textContent = "";
      try {
        const res = await api("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({ identifier, password })
        });
        setSessionToken(res.token);
        applyBootstrap(res.bootstrap);
        enterApp();
      } catch (err) {
        msgEl.textContent = err.message;
      }
    });

    document.getElementById("form-admin").addEventListener("submit", async e => {
      e.preventDefault();
      const password = document.getElementById("ad-pass").value;
      const msgEl = document.getElementById("ad-msg");
      msgEl.textContent = "";
      try {
        const res = await api("/api/auth/admin-login", {
          method: "POST",
          body: JSON.stringify({ password })
        });
        setSessionToken(res.token);
        applyBootstrap(res.bootstrap);
        enterApp();
      } catch (err) {
        msgEl.textContent = err.message;
      }
    });

    document.getElementById("auth-theme-toggle").addEventListener("click", () => {
      applyTheme(state.settings.theme === "dark" ? "light" : "dark");
    });
  }

  /* ============================================================
     APP ENTRY & HEADER
     ============================================================ */
  function enterApp() {
    const me = getCurrentUser();
    const authEl = document.getElementById("auth-screen");
    const appEl = document.getElementById("app-screen");
    const adminEl = document.getElementById("admin-screen");

    if (!me) {
      authEl.classList.remove("hidden");
      appEl.classList.add("hidden");
      adminEl.classList.add("hidden");
      updateUnreadBadges();
      return;
    }

    authEl.classList.add("hidden");
    connectSocket();

    if (me.isAdmin) {
      appEl.classList.add("hidden");
      adminEl.classList.remove("hidden");
      renderAdminConsole();
      return;
    }

    adminEl.classList.add("hidden");
    appEl.classList.remove("hidden");
    renderHeaderMe();
    renderSidebar();
    updateNotificationBanner();
    updateUnreadBadges();

    if (activeChat) {
      const stillValid = activeChat.type === "group" ? !!getGroup(activeChat.id) : !!getUser(activeChat.id);
      if (stillValid) openChat(activeChat.type, activeChat.id);
      else {
        activeChat = null;
        document.getElementById("active-chat-view").classList.add("hidden");
        document.getElementById("empty-chat-state").classList.remove("hidden");
      }
    } else {
      document.getElementById("active-chat-view").classList.add("hidden");
      document.getElementById("empty-chat-state").classList.remove("hidden");
    }

    // Handle invite link /?add=<slug>
    if (pendingInviteSlug) {
      const slug = normalizeUrlInput(pendingInviteSlug);
      pendingInviteSlug = "";
      try {
        window.history.replaceState({}, "", "/");
      } catch (_) {}
      if (slug && slug !== me.url) {
        addFriendByUrl(slug, true).catch(() => {});
      }
    }
  }

  function renderHeaderMe() {
    const me = getCurrentUser();
    if (!me) return;
    document.getElementById("me-avatar").innerHTML = me.avatar
      ? `<img src="${me.avatar}" alt="${escapeHtml(me.name)}" />`
      : `<span style="font-weight:800;color:var(--blue)">${escapeHtml(me.name[0] || "؟")}</span>`;
    document.getElementById("me-name").textContent = me.name;
    document.getElementById("me-url-copy").textContent = `@${me.url}`;
  }

  /* ============================================================
     SIDEBAR, CHAT LIST & OPEN CHAT
     ============================================================ */
  function getMessagesForChat(chatType, chatId) {
    const me = getCurrentUser();
    if (!me) return [];
    if (chatType === "group") {
      return state.messages.filter(m => m.groupId === chatId).sort((a, b) => a.createdAt - b.createdAt);
    }
    if (chatId === ADMIN_URL) {
      return state.broadcasts.map(bc => Object.assign({ from: ADMIN_URL, to: me.url, read: true }, bc))
        .sort((a, b) => a.createdAt - b.createdAt);
    }
    return state.messages
      .filter(m => !m.groupId && ((m.from === me.url && m.to === chatId) || (m.from === chatId && m.to === me.url)))
      .sort((a, b) => a.createdAt - b.createdAt);
  }

  function getUnreadDmCount(peerUrl) {
    const me = getCurrentUser();
    if (!me) return 0;
    if (peerUrl === ADMIN_URL) {
      const seen = state.lastSeenBroadcast || 0;
      return state.broadcasts.filter(b => b.createdAt > seen).length;
    }
    return state.messages.filter(m => !m.groupId && m.from === peerUrl && m.to === me.url && !m.read).length;
  }

  function getUnreadGroupCount(groupId) {
    const me = getCurrentUser();
    if (!me) return 0;
    return state.messages.filter(m => {
      if (m.groupId !== groupId || m.from === me.url || m.from === "system") return false;
      const readBy = Array.isArray(m.readBy) ? m.readBy : [];
      return !readBy.includes(me.url);
    }).length;
  }

  function previewForMsg(msg) {
    if (!msg) return "لا توجد رسائل بعد";
    if (msg.type === "system") return msg.text;
    if (msg.type === "voice") return `🎤 رسالة صوتية (${formatSec(msg.duration || 1)})`;
    if (msg.type === "image") return msg.caption ? `🖼️ ${msg.caption}` : "🖼️ صورة";
    if (msg.type === "video") return msg.caption ? `🎬 ${msg.caption}` : "🎬 فيديو";
    if (msg.type === "custom_sticker") return `🎨 ${msg.text || "ملصق مخصص"}`;
    if (msg.type === "sticker") return `🏷️ ${msg.text || "ملصق"}`;
    return msg.text || "";
  }

  function renderSidebar() {
    const me = getCurrentUser();
    if (!me || me.isAdmin) return;
    const listEl = document.getElementById("chat-list");
    const q = document.getElementById("chat-search").value.trim().toLowerCase();

    const items = [];
    // Official @bffchat channel
    const admin = getUser(ADMIN_URL);
    if (admin) {
      const bcs = getMessagesForChat("dm", ADMIN_URL);
      items.push({
        type: "dm",
        id: ADMIN_URL,
        name: "Bffchat",
        subHandle: "@bffchat",
        avatar: admin.avatar,
        isOfficial: true,
        online: true,
        lastMsg: bcs[bcs.length - 1] || null,
        unread: getUnreadDmCount(ADMIN_URL),
        sortTs: bcs.length ? bcs[bcs.length - 1].createdAt : 0
      });
    }

    // Real Groups
    state.groups.filter(g => g.members.includes(me.url)).forEach(grp => {
      const msgs = getMessagesForChat("group", grp.id);
      const last = msgs[msgs.length - 1] || null;
      items.push({
        type: "group",
        id: grp.id,
        name: grp.name,
        subHandle: `${grp.members.length} أعضاء`,
        avatar: grp.avatar || GROUP_PRESET_AVATARS[0],
        isGroup: true,
        online: false,
        lastMsg: last,
        unread: getUnreadGroupCount(grp.id),
        sortTs: last ? last.createdAt : grp.createdAt
      });
    });

    // Real DM Contacts
    const dmUrls = new Set(state.contacts.filter(u => u !== ADMIN_URL && u !== me.url));
    state.messages.forEach(m => {
      if (m.groupId) return;
      if (m.from === me.url && m.to && m.to !== ADMIN_URL) dmUrls.add(m.to);
      if (m.to === me.url && m.from && m.from !== ADMIN_URL) dmUrls.add(m.from);
    });
    dmUrls.forEach(peerUrl => {
      const u = getUser(peerUrl);
      if (!u || u.isAdmin) return;
      const msgs = getMessagesForChat("dm", peerUrl);
      const last = msgs[msgs.length - 1] || null;
      items.push({
        type: "dm",
        id: u.url,
        name: u.name,
        subHandle: u.url,
        avatar: u.avatar,
        isOfficial: false,
        online: !!u.online,
        lastMsg: last,
        unread: getUnreadDmCount(u.url),
        sortTs: last ? last.createdAt : 0
      });
    });

    // Sort: pinned official first, then latest message
    items.sort((a, b) => {
      if (a.isOfficial && !b.isOfficial) return -1;
      if (!a.isOfficial && b.isOfficial) return 1;
      return b.sortTs - a.sortTs;
    });

    const filtered = items.filter(it => {
      if (chatFilter === "groups" && !it.isGroup) return false;
      if (chatFilter === "unread" && it.unread === 0) return false;
      if (chatFilter === "official" && !it.isOfficial) return false;
      if (q) {
        const hay = `${it.name} ${it.subHandle} ${it.id}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const hasRealChats = items.some(it => !it.isOfficial);
    let html = filtered.map(it => {
      const isAct = activeChat && activeChat.type === it.type && activeChat.id === it.id;
      const lastPreview = it.lastMsg
        ? (it.isGroup && it.lastMsg.from !== "system"
            ? `${it.lastMsg.from === me.url ? "أنت" : (getUser(it.lastMsg.from)?.name || it.lastMsg.from)}: ${previewForMsg(it.lastMsg)}`
            : previewForMsg(it.lastMsg))
        : (it.isOfficial ? "القناة الرسمية لتحديثات Bffchat" : "ابدأ المحادثة الآن");
      const timeText = it.lastMsg ? formatTime(it.lastMsg.createdAt) : "";
      const avHtml = it.avatar
        ? `<img src="${it.avatar}" alt="${escapeHtml(it.name)}" />`
        : `<span style="font-weight:800;color:var(--blue)">${escapeHtml(it.name[0] || "؟")}</span>`;
      return `
        <button type="button" class="chat-item ${isAct ? "active" : ""}" data-chat-type="${it.type}" data-chat-id="${escapeHtml(it.id)}">
          <div class="avatar-wrap">
            <div class="avatar">${avHtml}</div>
            ${!it.isOfficial && !it.isGroup && it.online ? `<span class="status-dot"></span>` : ""}
          </div>
          <div class="chat-meta">
            <div class="chat-top-row">
              <div class="chat-name">
                <span>${escapeHtml(it.name)}</span>
                ${it.isOfficial ? `<span class="verified-badge">${VERIFIED_BADGE_SVG}</span>` : ""}
                ${it.isGroup ? `<span style="font-size:11px;color:var(--blue);background:var(--blue-soft);padding:1px 6px;border-radius:99px;font-weight:700">جروب</span>` : ""}
              </div>
              <span class="chat-time">${timeText}</span>
            </div>
            <div class="chat-bottom-row">
              <div class="chat-preview">${escapeHtml(lastPreview)}</div>
              ${it.unread > 0 ? `<span class="unread-badge">${it.unread}</span>` : ""}
            </div>
          </div>
        </button>
      `;
    }).join("");

    if (!hasRealChats && chatFilter === "all" && !q) {
      html += `
        <div class="empty-hint-card">
          <div style="font-size:28px">👋</div>
          <div style="font-weight:700;color:var(--text-secondary)">لسه مفيش محادثات مع أصدقائك</div>
          <div>اضغط على <strong>+ صديق</strong> وأدخل رابط صديقك الحقيقي، أو انسخ رابط الدعوة الخاص بك وشاركه معاه!</div>
        </div>
      `;
    } else if (filtered.length === 0) {
      html += `<div class="empty-hint-card">لا توجد نتائج مطابقة.</div>`;
    }

    listEl.innerHTML = html;
  }

  function updateChatHeader() {
    if (!activeChat) return;
    const av = document.getElementById("chat-header-avatar");
    const nameEl = document.getElementById("chat-header-name");
    const sub = document.getElementById("chat-header-sub");
    const dot = document.getElementById("chat-header-dot");
    const grpInfoBtn = document.getElementById("btn-group-info");
    const copyPeerBtn = document.getElementById("btn-copy-peer-url");

    if (activeChat.type === "group") {
      const grp = getGroup(activeChat.id);
      if (!grp) return;
      av.innerHTML = `<img src="${grp.avatar || GROUP_PRESET_AVATARS[0]}" alt="${escapeHtml(grp.name)}" />`;
      nameEl.innerHTML = `<span>${escapeHtml(grp.name)}</span>`;
      dot.classList.add("hidden");
      grpInfoBtn.classList.remove("hidden");
      copyPeerBtn.classList.add("hidden");
      const tSet = typingState.get(`g:${grp.id}`);
      if (tSet && tSet.size > 0) {
        const names = Array.from(tSet).map(u => getUser(u)?.name || u).join("، ");
        sub.innerHTML = `<span class="typing-indicator">${escapeHtml(names)} يكتب الآن...</span>`;
      } else {
        const onlineCount = grp.members.filter(u => getUser(u)?.online).length;
        sub.textContent = `${grp.members.length} أعضاء • ${onlineCount} متصل الآن`;
      }
      return;
    }

    const entity = getUser(activeChat.id);
    if (!entity) return;
    av.innerHTML = entity.avatar
      ? `<img src="${entity.avatar}" alt="${escapeHtml(entity.name)}" />`
      : `<span style="font-weight:800;color:var(--blue)">${escapeHtml(entity.name[0] || "؟")}</span>`;
    grpInfoBtn.classList.add("hidden");
    if (entity.isAdmin) {
      nameEl.innerHTML = `<span>Bffchat</span><span class="verified-badge">${VERIFIED_BADGE_SVG}</span>`;
      sub.textContent = "الحساب الرسمي • إرسال تحديثات فقط";
      dot.classList.add("hidden");
      copyPeerBtn.classList.add("hidden");
    } else {
      nameEl.innerHTML = `<span>${escapeHtml(entity.name)}</span>`;
      dot.classList.toggle("hidden", !entity.online);
      copyPeerBtn.classList.remove("hidden");
      const tSet = typingState.get(`d:${entity.url}`);
      if (tSet && tSet.size > 0) {
        sub.innerHTML = `<span class="typing-indicator">يكتب الآن...</span>`;
      } else {
        sub.textContent = entity.online ? `متصل الآن • @${entity.url}` : `غير متصل • @${entity.url}`;
      }
    }
  }

  function markActiveChatRead() {
    if (!activeChat || !state.me || state.me.isAdmin) return;
    if (activeChat.type === "group") {
      const grp = getGroup(activeChat.id);
      if (!grp) return;
      let changed = false;
      state.messages.forEach(m => {
        if (m.groupId === grp.id) {
          m.readBy = Array.isArray(m.readBy) ? m.readBy : [];
          if (!m.readBy.includes(state.me.url)) {
            m.readBy.push(state.me.url);
            changed = true;
          }
        }
      });
      if (changed) {
        api(`/api/chats/group/${encodeURIComponent(grp.id)}/read`, { method: "POST" }).catch(() => {});
        renderSidebar();
        updateUnreadBadges();
      }
    } else if (activeChat.id === ADMIN_URL) {
      state.lastSeenBroadcast = Date.now();
      api(`/api/chats/dm/${ADMIN_URL}/read`, { method: "POST" }).catch(() => {});
      renderSidebar();
      updateUnreadBadges();
    } else {
      const peerUrl = activeChat.id;
      let changed = false;
      state.messages.forEach(m => {
        if (!m.groupId && m.from === peerUrl && m.to === state.me.url && !m.read) {
          m.read = true;
          changed = true;
        }
      });
      if (changed) {
        api(`/api/chats/dm/${encodeURIComponent(peerUrl)}/read`, { method: "POST" }).catch(() => {});
        renderSidebar();
        updateUnreadBadges();
      }
    }
  }

  function openChat(chatType, chatId) {
    activeChat = { type: chatType, id: chatId };
    replyDraft = null;
    updateReplyBar();
    closePickers();
    emitTyping(false);

    document.getElementById("empty-chat-state").classList.add("hidden");
    document.getElementById("active-chat-view").classList.remove("hidden");
    document.getElementById("app-container").classList.add("mobile-chat-open");

    const locked = chatType === "dm" && chatId === ADMIN_URL;
    document.getElementById("locked-composer").classList.toggle("hidden", !locked);
    document.getElementById("composer-row").classList.toggle("hidden", locked);

    updateChatHeader();
    markActiveChatRead();
    renderSidebar();
    renderMessages();
  }

  async function sendMessage(payload) {
    const me = getCurrentUser();
    if (!me || !activeChat || (activeChat.type === "dm" && activeChat.id === ADMIN_URL)) return;
    emitTyping(false);
    const body = Object.assign({}, payload);
    if (replyDraft) body.replyTo = { ...replyDraft };

    try {
      const endpoint = activeChat.type === "group" ? "/api/messages/group" : "/api/messages/dm";
      if (activeChat.type === "group") body.groupId = activeChat.id;
      else body.to = activeChat.id;

      const res = await api(endpoint, {
        method: "POST",
        body: JSON.stringify(body)
      });
      if (res.message && !state.messages.some(m => m.id === res.message.id)) {
        state.messages.push(res.message);
      }
      replyDraft = null;
      updateReplyBar();
      renderSidebar();
      renderMessages();
    } catch (err) {
      showToast("Bffchat", err.message || "تعذر إرسال الرسالة.");
    }
  }

  function updateReplyBar() {
    const bar = document.getElementById("reply-bar");
    if (!replyDraft) {
      bar.classList.add("hidden");
      return;
    }
    const author = getUser(replyDraft.from);
    document.getElementById("reply-bar-author").textContent = `رد على ${author ? author.name : replyDraft.from}`;
    document.getElementById("reply-bar-preview").textContent = replyDraft.preview;
    bar.classList.remove("hidden");
  }

  /* ============================================================
     REAL VOICE RECORDING (NO FAKE FALLBACK)
     ============================================================ */
  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result || ""));
      r.onerror = reject;
      r.readAsDataURL(blob);
    });
  }

  async function startVoiceRecording(target = "chat") {
    if (recorder.active) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
      showToast("Bffchat", "المتصفح لا يدعم تسجيل الصوت على هذا الجهاز.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      recorder = {
        active: true,
        mediaRecorder: mr,
        chunks: [],
        timerId: null,
        seconds: 0,
        stream,
        target
      };
      mr.ondataavailable = ev => {
        if (ev.data && ev.data.size > 0) recorder.chunks.push(ev.data);
      };
      mr.start();

      if (target === "chat") {
        document.getElementById("composer-row").classList.add("hidden");
        document.getElementById("recording-bar").classList.remove("hidden");
        document.getElementById("rec-mode-label").textContent = "جارٍ تسجيل صوتك...";
        document.getElementById("rec-timer").textContent = "0:00";
      } else if (target === "admin") {
        const btn = document.getElementById("admin-send-voice");
        btn.innerHTML = `<span class="voice-rec-dot"></span>إيقاف وإرسال (0:00)`;
      }

      recorder.timerId = setInterval(() => {
        recorder.seconds += 1;
        if (target === "chat") {
          document.getElementById("rec-timer").textContent = formatSec(recorder.seconds);
        } else if (target === "admin") {
          document.getElementById("admin-send-voice").innerHTML =
            `<span class="voice-rec-dot"></span>إيقاف وإرسال (${formatSec(recorder.seconds)})`;
        }
      }, 1000);
    } catch (_) {
      showToast("Bffchat", "يرجى السماح بإذن الميكروفون لتسجيل رسالة صوتية حقيقية.");
    }
  }

  function finishVoiceRecording(sendIt) {
    if (!recorder.active) return;
    clearInterval(recorder.timerId);
    const duration = Math.max(1, recorder.seconds);
    const mr = recorder.mediaRecorder;
    const stream = recorder.stream;
    const chunks = recorder.chunks;
    const target = recorder.target;

    recorder.active = false;
    if (target === "chat") {
      document.getElementById("recording-bar").classList.add("hidden");
      document.getElementById("composer-row").classList.remove("hidden");
    } else if (target === "admin") {
      document.getElementById("admin-send-voice").innerHTML = "🎤 تسجيل بث صوتي";
    }

    const cleanup = () => {
      if (stream) stream.getTracks().forEach(t => t.stop());
    };

    if (!mr) {
      cleanup();
      return;
    }

    mr.onstop = async () => {
      cleanup();
      if (!sendIt) return;
      try {
        const blob = new Blob(chunks, { type: mr.mimeType || "audio/webm" });
        const dataUrl = await blobToDataUrl(blob);
        if (target === "admin") {
          await pushAdminBroadcast({
            type: "voice",
            audioData: dataUrl,
            duration,
            text: "بث صوتي رسمي من @bffchat"
          });
        } else {
          await sendMessage({ type: "voice", audioData: dataUrl, duration });
        }
      } catch (err) {
        showToast("Bffchat", err.message || "تعذر إرسال التسجيل الصوتي.");
      }
    };
    try { mr.stop(); } catch (_) { cleanup(); }
  }

  /* ============================================================
     GROUPS (REAL API + SERVER-ENFORCED PERMISSIONS)
     ============================================================ */
  function openCreateGroupModal() {
    const me = getCurrentUser();
    if (!me) return;
    document.getElementById("cg-name").value = "";
    document.getElementById("cg-desc").value = "";
    document.getElementById("cg-perm-name").checked = true;
    document.getElementById("cg-perm-photo").checked = true;
    document.getElementById("cg-avatar-preview").innerHTML = `<img src="${GROUP_PRESET_AVATARS[0]}" alt="" />`;
    window._cgSelectedAvatar = GROUP_PRESET_AVATARS[0];

    const presetRow = document.getElementById("cg-avatar-picker");
    presetRow.innerHTML = GROUP_PRESET_AVATARS.map((src, i) => `
      <button type="button" class="avatar-choice ${i === 0 ? "selected" : ""}" style="width:36px;height:36px" data-cg-av="${i}">
        <img src="${src}" alt="صورة جروب ${i + 1}" />
      </button>
    `).join("");

    const friends = Array.from(new Set(state.contacts.filter(u => u !== ADMIN_URL && u !== me.url)))
      .map(getUser).filter(Boolean);
    const list = document.getElementById("cg-members-list");
    if (friends.length === 0) {
      list.innerHTML = `<div style="font-size:12.5px;color:var(--text-muted);padding:8px">أضف أصدقاءك أولاً بالرابط لضمهم إلى الجروب. يمكنك أيضاً إنشاء الجروب الآن وإضافتهم لاحقاً!</div>`;
    } else {
      list.innerHTML = friends.map(f => `
        <label class="member-select-row">
          <input type="checkbox" value="${escapeHtml(f.url)}" />
          <div class="avatar avatar-sm">${f.avatar ? `<img src="${f.avatar}" alt="${escapeHtml(f.name)}" />` : escapeHtml(f.name[0])}</div>
          <div style="flex:1;min-width:0">
            <div style="font-weight:700;font-size:13px">${escapeHtml(f.name)}</div>
            <div class="ltr" style="font-size:11.5px;color:var(--blue);font-family:monospace">@${escapeHtml(f.url)}</div>
          </div>
        </label>
      `).join("");
    }
    openModal("modal-create-group");
  }

  function openGroupInfoModal(groupId) {
    const me = getCurrentUser();
    const grp = getGroup(groupId);
    if (!me || !grp) return;
    const isAdmin = isGroupAdmin(grp, me.url);
    const canName = canEditGroupName(grp, me.url);
    const canPhoto = canEditGroupPhoto(grp, me.url);

    const body = document.getElementById("group-info-body");
    const membersHtml = grp.members.map(mUrl => {
      const u = getUser(mUrl) || { url: mUrl, name: mUrl, avatar: "" };
      const uIsCreator = grp.creatorUrl === mUrl;
      const uIsAdmin = isGroupAdmin(grp, mUrl);
      const badge = uIsCreator
        ? `<span class="member-role-badge">منشئ</span>`
        : (uIsAdmin ? `<span class="member-role-badge">مشرف</span>` : "");
      const actions = isAdmin && !uIsCreator && mUrl !== me.url
        ? `<div style="display:flex;gap:4px">
            <button type="button" class="btn btn-soft" style="padding:4px 8px;font-size:11px" data-gi-toggle-admin="${escapeHtml(mUrl)}">${uIsAdmin ? "إزالة إشراف" : "ترقية لمشرف"}</button>
            <button type="button" class="btn btn-danger" style="padding:4px 8px;font-size:11px" data-gi-remove="${escapeHtml(mUrl)}">إخراج</button>
           </div>`
        : "";
      return `
        <div class="setting-row">
          <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1">
            <div class="avatar avatar-sm">${u.avatar ? `<img src="${u.avatar}" alt="${escapeHtml(u.name)}" />` : escapeHtml(u.name[0])}</div>
            <div style="min-width:0">
              <div style="display:flex;align-items:center;gap:6px;font-weight:700;font-size:13px">${escapeHtml(u.name)} ${badge}</div>
              <div class="ltr" style="font-size:11.5px;color:var(--blue);font-family:monospace">@${escapeHtml(u.url)}</div>
            </div>
          </div>
          ${actions}
        </div>
      `;
    }).join("");

    const addableContacts = state.contacts
      .filter(u => u !== ADMIN_URL && !grp.members.includes(u))
      .map(getUser).filter(Boolean);

    const addBySlugHtml = isAdmin
      ? `
        <div style="padding:10px 12px;border-top:1px solid var(--border);background:var(--bg-sidebar);display:flex;flex-direction:column;gap:8px">
          <div style="font-size:11.5px;font-weight:700;color:var(--text-secondary)">إضافة عضو بالرابط الخاص:</div>
          <div style="display:flex;gap:6px">
            <div class="input-wrap" style="flex:1">
              <input id="gi-add-url-input" class="ltr" type="text" placeholder="ahmed_bff" style="padding:8px 4px;font-size:13px" />
            </div>
            <button type="button" class="btn btn-primary" style="padding:7px 12px;font-size:12px" id="gi-add-url-btn">إضافة</button>
          </div>
          ${addableContacts.length > 0 ? `
            <div style="display:flex;flex-wrap:wrap;gap:6px">
              ${addableContacts.map(u => `<button type="button" class="btn btn-soft" style="padding:4px 9px;font-size:11.5px" data-gi-add="${escapeHtml(u.url)}">＋ ${escapeHtml(u.name)}</button>`).join("")}
            </div>
          ` : ""}
        </div>
      ` : "";

    body.innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center;gap:10px">
        <div class="group-hero-avatar">
          <div class="avatar"><img src="${grp.avatar || GROUP_PRESET_AVATARS[0]}" alt="${escapeHtml(grp.name)}" /></div>
          ${canPhoto ? `<button type="button" class="avatar-edit-fab" id="gi-upload-trigger" title="تغيير صورة الجروب">📷</button><input id="gi-avatar-file" type="file" accept="image/*" class="hidden" />` : ""}
        </div>
        ${canPhoto
          ? `<div class="avatar-picker-row" style="justify-content:center">${GROUP_PRESET_AVATARS.map((src, i) => `<button type="button" class="avatar-choice" style="width:34px;height:34px" data-gi-preset-av="${i}" title="صورة جاهزة"><img src="${src}" alt="" /></button>`).join("")}</div>`
          : `<div class="lock-note">🔒 المشرف فقط يمكنه تغيير صورة الجروب</div>`}
      </div>

      <div class="setting-card" style="padding:13px;display:flex;flex-direction:column;gap:10px">
        <div class="form-group">
          <label class="form-label" for="gi-name-input">اسم الجروب</label>
          <div style="display:flex;gap:8px">
            <div class="input-wrap" style="flex:1">
              <input id="gi-name-input" type="text" maxlength="42" value="${escapeHtml(grp.name)}" ${canName ? "" : "readonly"} />
            </div>
            ${canName ? `<button type="button" class="btn btn-primary" style="padding:8px 13px;font-size:12.5px" id="gi-save-name">حفظ</button>` : ""}
          </div>
          ${!canName ? `<div class="lock-note" style="margin-top:4px">🔒 المشرف فقط يمكنه تغيير اسم الجروب</div>` : ""}
        </div>
        ${grp.description ? `<div style="font-size:12.5px;color:var(--text-secondary)">📝 ${escapeHtml(grp.description)}</div>` : ""}
      </div>

      <div>
        <div class="setting-section-title" style="display:flex;justify-content:space-between;align-items:center">
          <span>أذونات الجروب للأصدقاء</span>
          ${isAdmin ? `<span class="v2-chip-blue">أنت المشرف</span>` : `<span style="font-size:11px;color:var(--text-muted)">عرض فقط</span>`}
        </div>
        <div class="setting-card">
          <div class="setting-row">
            <div class="setting-info">
              <h4>السماح للأعضاء بتغيير اسم الجروب</h4>
              <p>${grp.permissions?.allowMembersEditName ? "مسموح لجميع أعضاء الجروب تغيير الاسم." : "مقصور على المشرف فقط."}</p>
            </div>
            <label class="toggle">
              <input type="checkbox" id="gi-perm-name" ${grp.permissions?.allowMembersEditName ? "checked" : ""} ${isAdmin ? "" : "disabled"} />
              <span class="toggle-track"></span>
            </label>
          </div>
          <div class="setting-row">
            <div class="setting-info">
              <h4>السماح للأعضاء بتغيير صورة الجروب</h4>
              <p>${grp.permissions?.allowMembersEditPhoto ? "مسموح لجميع أعضاء الجروب تغيير الصورة." : "مقصور على المشرف فقط."}</p>
            </div>
            <label class="toggle">
              <input type="checkbox" id="gi-perm-photo" ${grp.permissions?.allowMembersEditPhoto ? "checked" : ""} ${isAdmin ? "" : "disabled"} />
              <span class="toggle-track"></span>
            </label>
          </div>
        </div>
      </div>

      <div>
        <div class="setting-section-title">الأعضاء (${grp.members.length})</div>
        <div class="setting-card">${membersHtml}${addBySlugHtml}</div>
      </div>

      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button type="button" class="btn btn-ghost" style="flex:1;font-size:12.5px" id="gi-leave-group">🚪 مغادرة الجروب</button>
        ${grp.creatorUrl === me.url ? `<button type="button" class="btn btn-danger" style="flex:1;font-size:12.5px" id="gi-delete-group">🗑️ حذف الجروب</button>` : ""}
      </div>
    `;

    const patchGroup = async (payload, toastMsg) => {
      try {
        const res = await api(`/api/groups/${encodeURIComponent(grp.id)}`, {
          method: "PATCH",
          body: JSON.stringify(payload)
        });
        upsertGroup(res.group);
        (res.systemMessages || []).forEach(m => {
          if (!state.messages.some(x => x.id === m.id)) state.messages.push(m);
        });
        renderSidebar();
        updateChatHeader();
        renderMessages();
        openGroupInfoModal(grp.id);
        if (toastMsg) showToast(res.group.name, toastMsg, res.group.avatar);
      } catch (err) {
        showToast("Bffchat", err.message);
      }
    };

    if (canPhoto) {
      document.getElementById("gi-upload-trigger")?.addEventListener("click", () => {
        document.getElementById("gi-avatar-file")?.click();
      });
      document.getElementById("gi-avatar-file")?.addEventListener("change", async e => {
        const file = e.target.files?.[0];
        if (!file) return;
        const dataUrl = await compressImageFile(file, 320);
        if (dataUrl) patchGroup({ avatar: dataUrl }, "تم تحديث صورة الجروب ✓");
      });
      body.querySelectorAll("[data-gi-preset-av]").forEach(btn => {
        btn.addEventListener("click", () => {
          const av = GROUP_PRESET_AVATARS[Number(btn.dataset.giPresetAv)];
          patchGroup({ avatar: av }, "تم تغيير صورة الجروب ✓");
        });
      });
    }

    if (canName) {
      document.getElementById("gi-save-name")?.addEventListener("click", () => {
        const newName = document.getElementById("gi-name-input").value.trim();
        if (!newName || newName === grp.name) return;
        patchGroup({ name: newName }, `تم تغيير اسم الجروب إلى «${newName}»`);
      });
    }

    if (isAdmin) {
      document.getElementById("gi-perm-name")?.addEventListener("change", e => {
        patchGroup({ permissions: { allowMembersEditName: e.target.checked } });
      });
      document.getElementById("gi-perm-photo")?.addEventListener("change", e => {
        patchGroup({ permissions: { allowMembersEditPhoto: e.target.checked } });
      });

      const addMember = async (urlSlug) => {
        try {
          const res = await api(`/api/groups/${encodeURIComponent(grp.id)}/members`, {
            method: "POST",
            body: JSON.stringify({ url: urlSlug })
          });
          if (res.addedUser) upsertUser(res.addedUser);
          upsertGroup(res.group);
          if (res.systemMessage && !state.messages.some(x => x.id === res.systemMessage.id)) {
            state.messages.push(res.systemMessage);
          }
          renderSidebar();
          updateChatHeader();
          renderMessages();
          openGroupInfoModal(grp.id);
        } catch (err) {
          showToast("Bffchat", err.message);
        }
      };

      document.getElementById("gi-add-url-btn")?.addEventListener("click", () => {
        const val = document.getElementById("gi-add-url-input").value.trim();
        if (val) addMember(val);
      });
      body.querySelectorAll("[data-gi-add]").forEach(btn => {
        btn.addEventListener("click", () => addMember(btn.dataset.giAdd));
      });
      body.querySelectorAll("[data-gi-remove]").forEach(btn => {
        btn.addEventListener("click", async () => {
          try {
            const res = await api(`/api/groups/${encodeURIComponent(grp.id)}/members/${encodeURIComponent(btn.dataset.giRemove)}`, { method: "DELETE" });
            if (res.group) upsertGroup(res.group);
            renderSidebar();
            updateChatHeader();
            renderMessages();
            openGroupInfoModal(grp.id);
          } catch (err) {
            showToast("Bffchat", err.message);
          }
        });
      });
      body.querySelectorAll("[data-gi-toggle-admin]").forEach(btn => {
        btn.addEventListener("click", async () => {
          try {
            const res = await api(`/api/groups/${encodeURIComponent(grp.id)}/admins/${encodeURIComponent(btn.dataset.giToggleAdmin)}`, { method: "POST" });
            if (res.group) upsertGroup(res.group);
            if (res.systemMessage && !state.messages.some(x => x.id === res.systemMessage.id)) {
              state.messages.push(res.systemMessage);
            }
            openGroupInfoModal(grp.id);
          } catch (err) {
            showToast("Bffchat", err.message);
          }
        });
      });
    }

    document.getElementById("gi-leave-group")?.addEventListener("click", async () => {
      try {
        await api(`/api/groups/${encodeURIComponent(grp.id)}/members/${encodeURIComponent(me.url)}`, { method: "DELETE" });
        state.groups = state.groups.filter(g => g.id !== grp.id);
        state.messages = state.messages.filter(m => m.groupId !== grp.id);
        closeModal("modal-group-info");
        activeChat = null;
        document.getElementById("active-chat-view").classList.add("hidden");
        document.getElementById("empty-chat-state").classList.remove("hidden");
        renderSidebar();
        showToast("Bffchat", `لقد غادرت جروب «${grp.name}»`);
      } catch (err) {
        showToast("Bffchat", err.message);
      }
    });

    document.getElementById("gi-delete-group")?.addEventListener("click", async () => {
      try {
        await api(`/api/groups/${encodeURIComponent(grp.id)}`, { method: "DELETE" });
        state.groups = state.groups.filter(g => g.id !== grp.id);
        state.messages = state.messages.filter(m => m.groupId !== grp.id);
        closeModal("modal-group-info");
        activeChat = null;
        document.getElementById("active-chat-view").classList.add("hidden");
        document.getElementById("empty-chat-state").classList.remove("hidden");
        renderSidebar();
        showToast("Bffchat", `تم حذف جروب «${grp.name}»`);
      } catch (err) {
        showToast("Bffchat", err.message);
      }
    });

    openModal("modal-group-info");
  }

  /* ============================================================
     CUSTOM STICKER SAVE (PERSISTED ON SERVER)
     ============================================================ */
  async function saveCustomSticker(andSend) {
    const dataUrl = exportStudioStickerDataUrl();
    const name = document.getElementById("st-save-name").value.trim() || "ملصق مخصص";
    try {
      const res = await api("/api/stickers", {
        method: "POST",
        body: JSON.stringify({ name, dataUrl })
      });
      state.customStickers.push(res.sticker);
      activeStickerPackId = "custom";
      closeModal("modal-sticker-maker");
      if (andSend && activeChat && !(activeChat.type === "dm" && activeChat.id === ADMIN_URL)) {
        await sendMessage({ type: "custom_sticker", stickerDataUrl: res.sticker.dataUrl, text: `ملصق: ${name}` });
      } else {
        showToast("صانع الملصقات", `تم حفظ ملصق «${name}» في مكتبتك! 🎨`, res.sticker.dataUrl);
      }
    } catch (err) {
      showToast("صانع الملصقات", err.message || "تعذر حفظ الملصق.");
    }
  }

  /* ============================================================
     @bffchat ADMIN CONSOLE (PRIVACY SHIELD ENFORCED BY SERVER)
     ============================================================ */
  async function renderAdminConsole() {
    const admin = getUser(ADMIN_URL) || state.me;
    if (!admin) return;
    document.getElementById("admin-top-avatar").innerHTML = `<img src="${admin.avatar}" alt="@bffchat" />`;
    document.getElementById("admin-top-badge").innerHTML = VERIFIED_BADGE_SVG;

    const regularUsers = state.users.filter(u => !u.isAdmin);
    document.getElementById("admin-recipient-count").textContent = `المستلمون: ${regularUsers.length} مستخدم`;
    document.getElementById("admin-users-total").textContent = String(regularUsers.length);

    const grid = document.getElementById("admin-users-grid");
    if (regularUsers.length === 0) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:var(--text-muted);padding:24px">لا يوجد مستخدمون مسجلون حالياً.</div>`;
    } else {
      grid.innerHTML = regularUsers.map(u => `
        <div class="user-privacy-card">
          <div class="avatar avatar-xl">${u.avatar ? `<img src="${u.avatar}" alt="${escapeHtml(u.name)}" />` : escapeHtml(u.name[0])}</div>
          <div class="user-privacy-name">${escapeHtml(u.name)}</div>
        </div>
      `).join("");
    }

    const feed = document.getElementById("admin-broadcast-feed");
    const ordered = [...state.broadcasts].reverse();
    if (ordered.length === 0) {
      feed.innerHTML = `<div style="color:var(--text-muted);font-size:13px">لم ترسل أي تحديثات بعد.</div>`;
    } else {
      feed.innerHTML = ordered.map(bc => {
        let content = "";
        if (bc.type === "custom_sticker") {
          content = `<img src="${bc.stickerDataUrl}" style="width:94px;height:94px;object-fit:contain" alt="" />`;
        } else if (bc.type === "sticker") {
          const st = ALL_STICKERS.find(s => s.id === bc.stickerId) || ALL_STICKERS[0];
          content = `<div style="width:90px;height:90px">${buildStickerSvg(st)}</div>`;
        } else if (bc.type === "image") {
          content = `<img src="${bc.dataUrl}" class="media-img" style="max-width:220px" alt="" />${bc.caption ? `<div>${escapeHtml(bc.caption)}</div>` : ""}`;
        } else if (bc.type === "video") {
          content = `<video src="${bc.dataUrl}" controls class="media-video" style="max-width:240px"></video>${bc.caption ? `<div>${escapeHtml(bc.caption)}</div>` : ""}`;
        } else if (bc.type === "voice") {
          content = `<audio controls src="${bc.audioData}" style="max-width:260px"></audio>`;
        } else {
          content = `<div style="white-space:pre-wrap;line-height:1.6">${escapeHtml(bc.text)}</div>`;
        }
        return `
          <div class="broadcast-feed-item">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
              <span class="admin-tag-strip" style="margin:0"><span class="verified-badge" style="width:14px;height:14px">${VERIFIED_BADGE_SVG}</span>@bffchat • للجميع</span>
              <div style="display:flex;align-items:center;gap:8px">
                <span style="font-size:11.5px;color:var(--text-muted)">${formatTime(bc.createdAt)}</span>
                <button type="button" class="icon-btn" style="width:28px;height:28px" data-del-bc="${bc.id}" title="حذف الإعلان">🗑️</button>
              </div>
            </div>
            ${content}
          </div>
        `;
      }).join("");
    }

    const pend = document.getElementById("admin-pending-media");
    if (!adminPendingMedia) {
      pend.classList.add("hidden");
      pend.innerHTML = "";
    } else {
      pend.classList.remove("hidden");
      pend.innerHTML = `
        <div style="display:flex;align-items:center;gap:10px;background:var(--bg-panel);border:1px solid var(--border);border-radius:12px;padding:10px">
          ${adminPendingMedia.type === "image"
            ? `<img src="${adminPendingMedia.dataUrl}" style="width:54px;height:54px;border-radius:8px;object-fit:cover" />`
            : `<span style="font-size:28px">🎬</span>`}
          <div style="flex:1;font-size:13px;font-weight:600">${adminPendingMedia.type === "image" ? "صورة جاهزة للإرسال لكل العالم" : "فيديو جاهزة للإرسال لكل العالم"}</div>
          <button type="button" class="icon-btn" id="admin-clear-media">✕</button>
        </div>
      `;
      document.getElementById("admin-clear-media").addEventListener("click", () => {
        adminPendingMedia = null;
        renderAdminConsole();
      });
    }
  }

  async function pushAdminBroadcast(entry) {
    try {
      const res = await api("/api/admin/broadcasts", {
        method: "POST",
        body: JSON.stringify(entry)
      });
      if (res.broadcast && !state.broadcasts.some(b => b.id === res.broadcast.id)) {
        state.broadcasts.push(res.broadcast);
      }
      adminPendingMedia = null;
      document.getElementById("admin-broadcast-text").value = "";
      renderAdminConsole();
      showToast("Bffchat", "تم إرسال رسالتك لكل مستخدمي التطبيق! 📢", ADMIN_AVATAR_URL);
    } catch (err) {
      showToast("Bffchat", err.message || "تعذر إرسال التحديث.");
    }
  }

  /* ============================================================
     MODALS: ADD FRIEND & SETTINGS
     ============================================================ */
  function openModal(id) {
    document.getElementById(id).classList.remove("hidden");
  }
  function closeModal(id) {
    document.getElementById(id).classList.add("hidden");
  }

  function openAddFriendModal() {
    const me = getCurrentUser();
    if (!me) return;
    document.getElementById("add-friend-input").value = "";
    const msgEl = document.getElementById("add-friend-msg");
    msgEl.className = "field-msg info";
    msgEl.textContent = "اكتب اسم الرابط الخاص بصديقك أو الصق رابط الدعوة الكامل.";
    document.getElementById("modal-my-url").textContent = shareInviteUrl(me.url);
    openModal("modal-add-friend");
  }

  async function addFriendByUrl(raw, silentOnNotFound = false) {
    const slug = normalizeUrlInput(raw);
    const msgEl = document.getElementById("add-friend-msg");
    if (slug === ADMIN_URL) {
      closeModal("modal-add-friend");
      openChat("dm", ADMIN_URL);
      return;
    }
    try {
      const res = await api("/api/contacts", {
        method: "POST",
        body: JSON.stringify({ url: slug })
      });
      upsertUser(res.user);
      if (!state.contacts.includes(res.user.url)) state.contacts.push(res.user.url);
      closeModal("modal-add-friend");
      openChat("dm", res.user.url);
    } catch (err) {
      if (!silentOnNotFound && msgEl) {
        msgEl.className = "field-msg err";
        msgEl.textContent = err.message;
      } else {
        showToast("Bffchat", err.message);
      }
    }
  }

  function openSettingsModal() {
    const me = getCurrentUser();
    if (!me) return;
    document.getElementById("set-dark-mode").checked = state.settings.theme === "dark";
    document.getElementById("set-notif-enabled").checked = !!state.settings.notifications;
    document.getElementById("set-ext-when-visible").checked = !!state.settings.externalWhenVisible;
    document.getElementById("set-notif-preview").checked = !!state.settings.showNotifPreview;
    document.getElementById("set-sound-enabled").checked = !!state.settings.sound;
    document.getElementById("set-vibrate-enabled").checked = !!state.settings.vibrate;
    document.getElementById("set-tab-badge").checked = !!state.settings.tabBadge;
    updateNotificationStatusText();

    const profSec = document.getElementById("set-profile-section");
    if (me.isAdmin) {
      profSec.classList.add("hidden");
    } else {
      profSec.classList.remove("hidden");
      document.getElementById("set-avatar-preview").innerHTML = me.avatar
        ? `<img src="${me.avatar}" alt="${escapeHtml(me.name)}" />`
        : `<span style="font-weight:800;color:var(--blue)">${escapeHtml(me.name[0] || "؟")}</span>`;
      document.getElementById("set-display-name").value = me.name;
      document.getElementById("set-url-display").textContent = shareInviteUrl(me.url);
    }
    openModal("modal-settings");
  }

  /* ============================================================
     EVENT BINDINGS
     ============================================================ */
  function initEvents() {
    document.querySelectorAll("[data-close-modal]").forEach(btn => {
      btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
    });
    document.querySelectorAll(".modal-backdrop").forEach(bd => {
      bd.addEventListener("click", e => {
        if (e.target === bd) bd.classList.add("hidden");
      });
    });

    document.getElementById("btn-enable-ext-notif")?.addEventListener("click", requestExternalNotificationPermission);
    document.getElementById("btn-dismiss-notif-banner")?.addEventListener("click", () => {
      notifBannerDismissed = true;
      updateNotificationBanner();
    });

    document.getElementById("btn-quick-theme").addEventListener("click", () => applyTheme(state.settings.theme === "dark" ? "light" : "dark"));
    document.getElementById("admin-theme-btn").addEventListener("click", () => applyTheme(state.settings.theme === "dark" ? "light" : "dark"));

    const copyMyInvite = () => {
      const me = getCurrentUser();
      if (me) copyText(shareInviteUrl(me.url), "تم نسخ رابط الدعوة الخاص بك!");
    };
    document.getElementById("me-url-copy").addEventListener("click", copyMyInvite);
    document.getElementById("btn-share-my-url").addEventListener("click", copyMyInvite);
    document.getElementById("btn-modal-copy-url").addEventListener("click", copyMyInvite);

    document.getElementById("chat-search").addEventListener("input", renderSidebar);
    document.querySelectorAll("[data-filter]").forEach(btn => {
      btn.addEventListener("click", () => {
        chatFilter = btn.dataset.filter;
        document.querySelectorAll("[data-filter]").forEach(b => b.classList.toggle("active", b === btn));
        renderSidebar();
      });
    });

    // Groups
    document.getElementById("btn-open-create-group").addEventListener("click", openCreateGroupModal);
    document.getElementById("btn-create-group-bottom").addEventListener("click", openCreateGroupModal);
    document.getElementById("btn-empty-group").addEventListener("click", openCreateGroupModal);
    document.getElementById("btn-empty-sticker").addEventListener("click", openStickerMakerModal);

    document.getElementById("cg-avatar-picker").addEventListener("click", e => {
      const btn = e.target.closest("[data-cg-av]");
      if (!btn) return;
      const src = GROUP_PRESET_AVATARS[Number(btn.dataset.cgAv)];
      window._cgSelectedAvatar = src;
      document.getElementById("cg-avatar-preview").innerHTML = `<img src="${src}" alt="" />`;
      document.querySelectorAll("#cg-avatar-picker .avatar-choice").forEach(b => b.classList.toggle("selected", b === btn));
    });
    document.getElementById("cg-upload-trigger").addEventListener("click", () => document.getElementById("cg-avatar-file").click());
    document.getElementById("cg-avatar-file").addEventListener("change", async e => {
      const file = e.target.files?.[0];
      if (!file) return;
      const dataUrl = await compressImageFile(file, 320);
      if (dataUrl) {
        window._cgSelectedAvatar = dataUrl;
        document.getElementById("cg-avatar-preview").innerHTML = `<img src="${dataUrl}" alt="" />`;
        document.querySelectorAll("#cg-avatar-picker .avatar-choice").forEach(b => b.classList.remove("selected"));
      }
    });

    document.getElementById("btn-confirm-create-group").addEventListener("click", async () => {
      const name = document.getElementById("cg-name").value.trim();
      const description = document.getElementById("cg-desc").value.trim();
      if (!name) {
        showToast("الجروبات", "اكتب اسم الجروب أولاً.");
        document.getElementById("cg-name").focus();
        return;
      }
      const checked = Array.from(document.querySelectorAll("#cg-members-list input:checked")).map(el => el.value);
      try {
        const res = await api("/api/groups", {
          method: "POST",
          body: JSON.stringify({
            name,
            description,
            avatar: window._cgSelectedAvatar || GROUP_PRESET_AVATARS[0],
            members: checked,
            permissions: {
              allowMembersEditName: document.getElementById("cg-perm-name").checked,
              allowMembersEditPhoto: document.getElementById("cg-perm-photo").checked
            }
          })
        });
        upsertGroup(res.group);
        if (res.systemMessage && !state.messages.some(m => m.id === res.systemMessage.id)) {
          state.messages.push(res.systemMessage);
        }
        closeModal("modal-create-group");
        openChat("group", res.group.id);
        showToast("Bffchat v2", `تم إنشاء جروب «${name}» بنجاح!`, res.group.avatar);
      } catch (err) {
        showToast("الجروبات", err.message);
      }
    });

    document.getElementById("btn-group-info").addEventListener("click", () => {
      if (activeChat && activeChat.type === "group") openGroupInfoModal(activeChat.id);
    });
    document.getElementById("chat-header-info-trigger").addEventListener("click", () => {
      if (activeChat && activeChat.type === "group") openGroupInfoModal(activeChat.id);
    });

    // Add Friend
    document.getElementById("btn-open-add-friend").addEventListener("click", openAddFriendModal);
    document.getElementById("btn-add-friend-bottom").addEventListener("click", openAddFriendModal);
    document.getElementById("btn-empty-add").addEventListener("click", openAddFriendModal);
    document.getElementById("btn-confirm-add-friend").addEventListener("click", () => {
      addFriendByUrl(document.getElementById("add-friend-input").value, false);
    });
    document.getElementById("add-friend-input").addEventListener("keydown", e => {
      if (e.key === "Enter") {
        e.preventDefault();
        addFriendByUrl(e.target.value, false);
      }
    });

    // Settings
    document.getElementById("btn-open-settings").addEventListener("click", openSettingsModal);
    document.getElementById("admin-settings-btn").addEventListener("click", openSettingsModal);

    document.getElementById("set-dark-mode").addEventListener("change", e => applyTheme(e.target.checked ? "dark" : "light"));
    document.getElementById("btn-grant-notif-perm").addEventListener("click", requestExternalNotificationPermission);
    document.getElementById("set-notif-enabled").addEventListener("change", async e => {
      state.settings.notifications = e.target.checked;
      if (e.target.checked && getNotifPermissionState() === "default") {
        await requestExternalNotificationPermission();
      } else {
        updateNotificationStatusText();
        persistSettingsToServer();
      }
    });
    document.getElementById("set-ext-when-visible").addEventListener("change", e => {
      state.settings.externalWhenVisible = e.target.checked;
      persistSettingsToServer();
    });
    document.getElementById("set-notif-preview").addEventListener("change", e => {
      state.settings.showNotifPreview = e.target.checked;
      persistSettingsToServer();
    });
    document.getElementById("set-sound-enabled").addEventListener("change", e => {
      state.settings.sound = e.target.checked;
      persistSettingsToServer();
      if (e.target.checked) playNotificationChime();
    });
    document.getElementById("set-vibrate-enabled").addEventListener("change", e => {
      state.settings.vibrate = e.target.checked;
      persistSettingsToServer();
    });
    document.getElementById("set-tab-badge").addEventListener("change", e => {
      state.settings.tabBadge = e.target.checked;
      persistSettingsToServer();
      updateUnreadBadges();
    });

    document.getElementById("btn-test-notification").addEventListener("click", () => {
      const admin = getUser(ADMIN_URL);
      triggerIncomingNotification({
        sender: admin || { name: "Bffchat", avatar: ADMIN_AVATAR_URL, isAdmin: true },
        previewText: "إشعارات Bffchat v2 تعمل بنجاح على جهازك 🔔",
        chatType: "dm",
        chatId: ADMIN_URL,
        forceExternal: true
      });
    });

    document.getElementById("btn-test-notif-delayed").addEventListener("click", async () => {
      const btn = document.getElementById("btn-test-notif-delayed");
      if (delayedNotifTimer) return;
      if (getNotifPermissionState() === "default") {
        await requestExternalNotificationPermission();
      }
      let left = 5;
      btn.disabled = true;
      btn.textContent = `صغّر التطبيق (${left})`;
      delayedNotifTimer = setInterval(() => {
        left -= 1;
        if (left > 0) {
          btn.textContent = `صغّر التطبيق (${left})`;
        } else {
          clearInterval(delayedNotifTimer);
          delayedNotifTimer = null;
          btn.disabled = false;
          btn.textContent = "⏳ بعد 5 ثواني";
          const admin = getUser(ADMIN_URL);
          triggerIncomingNotification({
            sender: admin || { name: "Bffchat", avatar: ADMIN_AVATAR_URL, isAdmin: true },
            previewText: "الإشعار الخارجي وصلك خارج التطبيق بنجاح ✓",
            chatType: "dm",
            chatId: ADMIN_URL,
            forceExternal: true
          });
        }
      }, 1000);
    });

    document.getElementById("btn-change-avatar").addEventListener("click", () => document.getElementById("set-avatar-file").click());
    document.getElementById("set-avatar-file").addEventListener("change", async e => {
      const file = e.target.files?.[0];
      if (!file) return;
      const dataUrl = await compressImageFile(file, 260);
      if (!dataUrl) return;
      try {
        const res = await api("/api/me", { method: "PATCH", body: JSON.stringify({ avatar: dataUrl }) });
        state.me = res.me;
        document.getElementById("set-avatar-preview").innerHTML = `<img src="${res.me.avatar}" alt="" />`;
        renderHeaderMe();
        renderSidebar();
        showToast("Bffchat", "تم تحديث صورتك الشخصية ✓", res.me.avatar);
      } catch (err) {
        showToast("Bffchat", err.message);
      }
    });

    document.getElementById("btn-save-profile").addEventListener("click", async () => {
      const newName = document.getElementById("set-display-name").value.trim();
      if (!newName) return;
      try {
        const res = await api("/api/me", { method: "PATCH", body: JSON.stringify({ name: newName }) });
        state.me = res.me;
        renderHeaderMe();
        renderSidebar();
        showToast("Bffchat", "تم حفظ اسمك الجديد ✓", res.me.avatar);
      } catch (err) {
        showToast("Bffchat", err.message);
      }
    });

    const doLogout = async () => {
      try { await api("/api/auth/logout", { method: "POST" }); } catch (_) {}
      closeModal("modal-settings");
      handleForceLogout();
    };
    document.getElementById("btn-switch-account").addEventListener("click", doLogout);
    document.getElementById("btn-logout").addEventListener("click", doLogout);
    document.getElementById("admin-logout-btn").addEventListener("click", doLogout);

    // Chat list click
    document.getElementById("chat-list").addEventListener("click", e => {
      const item = e.target.closest(".chat-item");
      if (item) openChat(item.dataset.chatType, item.dataset.chatId);
    });
    document.getElementById("btn-mobile-back").addEventListener("click", () => {
      document.getElementById("app-container").classList.remove("mobile-chat-open");
    });
    document.getElementById("btn-copy-peer-url").addEventListener("click", () => {
      if (activeChat && activeChat.type === "dm" && activeChat.id !== ADMIN_URL) {
        copyText(shareInviteUrl(activeChat.id), "تم نسخ رابط دعوة صديقك!");
      }
    });

    // Composer input + real typing indicator
    const msgInput = document.getElementById("msg-input");
    const sendMicIcon = document.getElementById("send-or-mic-icon");
    const sendMicBtn = document.getElementById("btn-send-or-mic");
    const syncComposerBtn = () => {
      const hasText = msgInput.value.trim().length > 0;
      sendMicIcon.innerHTML = hasText ? SEND_ICON_SVG : MIC_ICON_SVG;
      sendMicBtn.title = hasText ? "إرسال الرسالة" : "تسجيل رسالة صوتية";
      msgInput.style.height = "36px";
      msgInput.style.height = Math.max(36, Math.min(msgInput.scrollHeight, 112)) + "px";
    };
    syncComposerBtn();
    msgInput.addEventListener("input", () => {
      syncComposerBtn();
      if (msgInput.value.trim()) {
        emitTyping(true);
        clearTimeout(myTypingTimeout);
        myTypingTimeout = setTimeout(() => emitTyping(false), 2200);
      } else {
        emitTyping(false);
      }
    });
    msgInput.addEventListener("keydown", e => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        if (msgInput.value.trim()) {
          sendMessage({ type: "text", text: msgInput.value.trim() });
          msgInput.value = "";
          syncComposerBtn();
        }
      }
    });
    sendMicBtn.addEventListener("click", () => {
      if (msgInput.value.trim()) {
        sendMessage({ type: "text", text: msgInput.value.trim() });
        msgInput.value = "";
        syncComposerBtn();
      } else {
        startVoiceRecording("chat");
      }
    });

    document.getElementById("btn-rec-cancel").addEventListener("click", () => finishVoiceRecording(false));
    document.getElementById("btn-rec-send").addEventListener("click", () => finishVoiceRecording(true));
    document.getElementById("btn-cancel-reply").addEventListener("click", () => {
      replyDraft = null;
      updateReplyBar();
    });

    // Stickers, Emoji & Attach
    document.getElementById("btn-open-stickers").addEventListener("click", openStickerPicker);
    document.getElementById("btn-open-emoji").addEventListener("click", openEmojiPicker);
    document.getElementById("btn-close-picker").addEventListener("click", closePickers);
    document.getElementById("btn-picker-make-sticker").addEventListener("click", openStickerMakerModal);

    document.getElementById("picker-popover").addEventListener("click", async e => {
      if (e.target.closest("[data-open-studio-from-picker]")) {
        openStickerMakerModal();
        return;
      }
      const delCs = e.target.closest("[data-del-custom-sticker]");
      if (delCs) {
        e.stopPropagation();
        const id = delCs.dataset.delCustomSticker;
        try {
          await api(`/api/stickers/${encodeURIComponent(id)}`, { method: "DELETE" });
          state.customStickers = state.customStickers.filter(s => s.id !== id);
          renderStickerPickerContent();
        } catch (err) {
          showToast("الملصقات", err.message);
        }
        return;
      }
      const sendCs = e.target.closest("[data-send-custom-sticker]");
      if (sendCs) {
        const cs = state.customStickers.find(s => s.id === sendCs.dataset.sendCustomSticker);
        if (cs) {
          sendMessage({ type: "custom_sticker", stickerDataUrl: cs.dataUrl, text: `ملصق: ${cs.name || "مخصص"}` });
          closePickers();
        }
        return;
      }
      const packBtn = e.target.closest("[data-pack-id]");
      if (packBtn) {
        activeStickerPackId = packBtn.dataset.packId;
        renderStickerPickerContent();
        return;
      }
      const stBtn = e.target.closest("[data-send-sticker]");
      if (stBtn) {
        const st = ALL_STICKERS.find(s => s.id === stBtn.dataset.sendSticker);
        if (st) {
          sendMessage({ type: "sticker", stickerId: st.id, text: `ملصق: ${st.label}` });
          closePickers();
        }
        return;
      }
      const emBtn = e.target.closest("[data-insert-emoji]");
      if (emBtn) {
        msgInput.value += emBtn.dataset.insertEmoji;
        syncComposerBtn();
        msgInput.focus();
      }
    });

    document.getElementById("btn-open-attach").addEventListener("click", () => {
      document.getElementById("picker-popover").classList.add("hidden");
      activePickerMode = null;
      document.getElementById("attach-menu").classList.toggle("hidden");
    });
    document.getElementById("btn-attach-sticker-maker").addEventListener("click", openStickerMakerModal);
    document.getElementById("btn-attach-image").addEventListener("click", () => {
      closePickers();
      document.getElementById("file-image-input").click();
    });
    document.getElementById("btn-attach-video").addEventListener("click", () => {
      closePickers();
      document.getElementById("file-video-input").click();
    });

    document.getElementById("file-image-input").addEventListener("change", async e => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file) return;
      const dataUrl = await compressImageFile(file, 1080);
      if (dataUrl) sendMessage({ type: "image", dataUrl, caption: "" });
    });
    document.getElementById("file-video-input").addEventListener("change", async e => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file) return;
      const dataUrl = await readFileAsDataUrl(file);
      if (dataUrl) sendMessage({ type: "video", dataUrl, caption: "" });
    });

    // Message actions
    document.getElementById("messages-scroll").addEventListener("click", async e => {
      const playBtn = e.target.closest("[data-play-voice]");
      if (playBtn) { toggleVoicePlay(playBtn.dataset.playVoice); return; }

      const scrubEl = e.target.closest("[data-scrub-voice]");
      if (scrubEl) {
        const vid = scrubEl.dataset.scrubVoice;
        if (activeAudio.id === vid && activeAudio.el && activeAudio.el.duration) {
          const rect = scrubEl.getBoundingClientRect();
          const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
          activeAudio.el.currentTime = ratio * activeAudio.el.duration;
        }
        return;
      }

      const speedBtn = e.target.closest("[data-speed-voice]");
      if (speedBtn) {
        const vid = speedBtn.dataset.speedVoice;
        if (activeAudio.id !== vid) toggleVoicePlay(vid);
        if (activeAudio.el) {
          const next = activeAudio.speed === 1 ? 1.5 : activeAudio.speed === 1.5 ? 2 : 1;
          activeAudio.speed = next;
          activeAudio.el.playbackRate = next;
          speedBtn.textContent = `${next}x`;
        }
        return;
      }

      const lbImg = e.target.closest("[data-lightbox-src]");
      if (lbImg) {
        document.getElementById("lightbox-img").src = lbImg.dataset.lightboxSrc;
        openModal("modal-lightbox");
        return;
      }

      const reactEl = e.target.closest("[data-react-msg]");
      if (reactEl) {
        const msgId = reactEl.dataset.reactMsg;
        const emoji = reactEl.dataset.reactEmoji;
        try {
          const res = await api(`/api/messages/${encodeURIComponent(msgId)}/react`, {
            method: "POST",
            body: JSON.stringify({ emoji })
          });
          const m = state.messages.find(x => x.id === msgId);
          if (m) m.reactions = res.reactions;
          renderMessages();
        } catch (err) {
          showToast("Bffchat", err.message);
        }
        return;
      }

      const repBtn = e.target.closest("[data-reply-msg]");
      if (repBtn) {
        const m = state.messages.find(x => x.id === repBtn.dataset.replyMsg);
        if (!m) return;
        replyDraft = { id: m.id, from: m.from, preview: previewForMsg(m) };
        updateReplyBar();
        msgInput.focus();
        return;
      }

      const delBtn = e.target.closest("[data-delete-msg]");
      if (delBtn) {
        const msgId = delBtn.dataset.deleteMsg;
        try {
          await api(`/api/messages/${encodeURIComponent(msgId)}`, { method: "DELETE" });
          state.messages = state.messages.filter(x => x.id !== msgId);
          renderSidebar();
          renderMessages();
        } catch (err) {
          showToast("Bffchat", err.message);
        }
      }
    });

    // Admin Console Events
    document.querySelectorAll("[data-admin-tab]").forEach(btn => {
      btn.addEventListener("click", async () => {
        const tab = btn.dataset.adminTab;
        document.querySelectorAll("[data-admin-tab]").forEach(b => b.classList.toggle("active", b === btn));
        document.getElementById("admin-tab-broadcast").classList.toggle("hidden", tab !== "broadcast");
        document.getElementById("admin-tab-users").classList.toggle("hidden", tab !== "users");
        if (tab === "users") {
          try {
            const res = await api("/api/admin/users");
            state.users = res.users || [];
          } catch (_) {}
          renderAdminConsole();
        }
      });
    });

    document.getElementById("admin-send-broadcast").addEventListener("click", () => {
      const text = document.getElementById("admin-broadcast-text").value.trim();
      if (adminPendingMedia) {
        pushAdminBroadcast({
          type: adminPendingMedia.type,
          dataUrl: adminPendingMedia.dataUrl,
          caption: text,
          text: text || (adminPendingMedia.type === "image" ? "صورة" : "فيديو")
        });
        return;
      }
      if (!text) {
        showToast("Bffchat", "اكتب رسالة التحديث أولاً.");
        return;
      }
      pushAdminBroadcast({ type: "text", text });
    });

    document.getElementById("admin-attach-img").addEventListener("click", () => document.getElementById("admin-img-input").click());
    document.getElementById("admin-attach-vid").addEventListener("click", () => document.getElementById("admin-vid-input").click());
    document.getElementById("admin-img-input").addEventListener("change", async e => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file) return;
      const dataUrl = await compressImageFile(file, 1080);
      if (dataUrl) {
        adminPendingMedia = { type: "image", dataUrl };
        renderAdminConsole();
      }
    });
    document.getElementById("admin-vid-input").addEventListener("change", async e => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file) return;
      const dataUrl = await readFileAsDataUrl(file);
      if (dataUrl) {
        adminPendingMedia = { type: "video", dataUrl };
        renderAdminConsole();
      }
    });

    document.getElementById("admin-send-voice").addEventListener("click", () => {
      if (recorder.active && recorder.target === "admin") {
        finishVoiceRecording(true);
      } else {
        startVoiceRecording("admin");
      }
    });

    document.getElementById("admin-send-sticker").addEventListener("click", () => {
      const grid = document.getElementById("admin-stickers-grid");
      const customHtml = state.customStickers.map(cs => `
        <button type="button" class="sticker-tile" data-admin-cst="${cs.id}" title="${escapeHtml(cs.name || "ملصق")}">
          <img class="custom-st-img" src="${cs.dataUrl}" alt="" />
        </button>
      `).join("");
      const builtInHtml = ALL_STICKERS.map(st => `
        <button type="button" class="sticker-tile" data-admin-st="${st.id}" title="${st.label}">
          ${buildStickerSvg(st)}
        </button>
      `).join("");
      grid.innerHTML = customHtml + builtInHtml;
      openModal("modal-admin-sticker");
    });

    document.getElementById("admin-stickers-grid").addEventListener("click", e => {
      const cbtn = e.target.closest("[data-admin-cst]");
      if (cbtn) {
        const cs = state.customStickers.find(s => s.id === cbtn.dataset.adminCst);
        if (cs) {
          closeModal("modal-admin-sticker");
          pushAdminBroadcast({ type: "custom_sticker", stickerDataUrl: cs.dataUrl, text: `ملصق: ${cs.name || "مخصص"}` });
        }
        return;
      }
      const btn = e.target.closest("[data-admin-st]");
      if (!btn) return;
      const st = ALL_STICKERS.find(s => s.id === btn.dataset.adminSt);
      if (st) {
        closeModal("modal-admin-sticker");
        pushAdminBroadcast({ type: "sticker", stickerId: st.id, text: `ملصق: ${st.label}` });
      }
    });

    document.getElementById("admin-broadcast-feed").addEventListener("click", async e => {
      const del = e.target.closest("[data-del-bc]");
      if (!del) return;
      const id = del.dataset.delBc;
      try {
        await api(`/api/admin/broadcasts/${encodeURIComponent(id)}`, { method: "DELETE" });
        state.broadcasts = state.broadcasts.filter(b => b.id !== id);
        renderAdminConsole();
      } catch (err) {
        showToast("Bffchat", err.message);
      }
    });
  }

  /* ============================================================
     BOOT (RESTORE REAL SESSION FROM SERVER)
     ============================================================ */
  async function boot() {
    updateOriginPrefixes();
    document.addEventListener("click", e => {
      if (!e.target.closest("#composer-wrap")) closePickers();
    });
    window.addEventListener("focus", updateUnreadBadges);
    applyTheme(state.settings.theme);
    tryRegisterServiceWorker();
    initAuthScreen();
    initEvents();
    checkServerHealth();

    const token = getSessionToken();
    if (token) {
      try {
        const bootData = await api("/api/me/bootstrap");
        applyBootstrap(bootData);
      } catch (_) {
        setSessionToken("");
      }
    }
    enterApp();
  }

  boot();
})();

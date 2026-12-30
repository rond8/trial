/* =========================================================
   Kalye at Kultura Radyo
   Static site + Supabase auth, profiles, posts, events, and
   a simulated radio player. The publishable key below is safe
   for the browser. Never put a service_role key here.
   ========================================================= */

const SUPABASE_URL = "https://ubfbyghvfhuwfyqeneof.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_qXHFind85y2mTpS2XgdpKg_pIE9FE8i";

const params = new URLSearchParams(location.search);
const RECOVERY_LINK = /[#&?]type=recovery(?:&|$)/.test(location.hash + "&" + location.search.replace(/^\?/, ""));
const AUTH_REDIRECT = (() => {
  try {
    if (location.protocol === "http:" || location.protocol === "https:") {
      return new URL("index.html", location.href).href;
    }
  } catch (e) {}
  return undefined;
})();

let SB = null;
if (SUPABASE_URL && SUPABASE_ANON_KEY && window.supabase) {
  try {
    SB = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });
  } catch (e) {
    console.error("Supabase client failed to start", e);
  }
}
/* ---------- icons ---------- */
const ICONS = {
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z" fill="currentColor"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/></svg>',
  logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/><path d="M15 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>',
  eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.6"/></svg>',
  eyeOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 3 18 18"/><path d="M10.6 6.2A10.6 10.6 0 0 1 12 6c6 0 9.5 6 9.5 6a16.6 16.6 0 0 1-3 3.7"/><path d="M6.4 6.4A16.5 16.5 0 0 0 2.5 12s3.5 6 9.5 6a10.7 10.7 0 0 0 4.1-.8"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.7-7.5 1.1-1.1a5.5 5.5 0 0 0 0-7.8Z"/></svg>',
  flag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 21V4"/><path d="M5 4c4-2 7 2 11 0v9c-4 2-7-2-11 0"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16"/><path d="M9 7V5h6v2"/><path d="m6 7 1 13h10l1-13"/><path d="M10 11v5M14 11v5"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9"/><path d="M16 3.1a4 4 0 0 1 0 7.8"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.7 6.8-4.2M8.6 13.3l6.8 4.2"/></svg>',
  radio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="18" height="14" rx="2"/><path d="M7 7V4h10v3"/><circle cx="12" cy="14" r="3"/><path d="M8 18h.01M16 18h.01"/></svg>',
  film: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/></svg>',
  spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/></svg>'
};

/* ---------- schedule (edited in Control room > Site content) ---------- */
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const COLORS = ["#c2410c", "#0f766e", "#6d28d9", "#be123c", "#1d4ed8", "#4d7c0f", "#a16207"];
const PARTNER_KINDS = [
  ["community", "Community partner"],
  ["media", "Media partner"],
  ["venue", "Venue partner"],
  ["sponsor", "Sponsor"],
  ["program", "Program partner"]
];
const CONTENT_KINDS = [
  ["short_film", "Short film"],
  ["music", "Music"],
  ["event", "Event"],
  ["other", "Other"]
];
const LOGO_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];
const LOGO_MAX_BYTES = 1024 * 1024;
const NAV = [
  ["home", "Home"],
  ["live", "Live"],
  ["schedule", "Schedule"],
  ["community", "Community"],
  ["events", "Events"],
  ["contents", "Contents"],
  ["bands", "Bands"],
  ["partners", "Partners"],
  ["about", "About"]
];
const PAGES = {
  home: "index.html",
  live: "live.html",
  schedule: "schedule.html",
  community: "community.html",
  events: "events.html",
  contents: "contents.html",
  bands: "bands.html",
  partners: "partners.html",
  about: "about.html",
  profile: "profile.html",
  admin: "admin.html"
};
const META = {
  home: {
    title: "Kalye at Kultura Radyo — Independent radio & culture from Taguig",
    desc: "Kalye at Kultura Radyo is an independent online radio station and creative collective from Taguig City. Listen live, discover gigs, and join the community."
  },
  schedule: {
    title: "Program schedule — Kalye at Kultura Radyo",
    desc: "See what is on air this week at Kalye at Kultura Radyo: shows, hosts, and times from Taguig City."
  },
  community: {
    title: "Community — Kalye at Kultura Radyo",
    desc: "The tambayan of Kalye at Kultura: share gigs, find bandmates, join groups, and talk with members in group discussions."
  },
  events: {
    title: "Gigs & events — Kalye at Kultura",
    desc: "Gigs, open mics, festivals, and meetups from Taguig's independent creative scene."
  },
  contents: {
    title: "Contents — Kalye at Kultura Production",
    desc: "Short films, music, and events from Kalye at Kultura Production: watch, listen, and see what the community is making in Taguig City."
  },
  partners: {
    title: "Partners — Kalye at Kultura",
    desc: "The organizations, venues, media, and sponsors who partner with Kalye at Kultura Radyo and the Taguig community."
  },
  about: {
    title: "About — Kalye at Kultura Production",
    desc: "Kalye at Kultura Production is an independent creative collective from Taguig City working across music, community events, and film."
  },
  profile: {
    title: "Your profile — Kalye at Kultura",
    desc: "Your Kalye at Kultura profile: posts, groups, events, and station role."
  },
  admin: {
    title: "Control room — Kalye at Kultura",
    desc: "Station control room for Kalye at Kultura Radyo."
  }
};

/* ---------- state ---------- */
let animate = true;
let S = null;
let me = null;
let playing = false;
let schedDay = new Date().getDay();
let editing = params.get("edit") === "1";
let adminTab = params.get("tab") || "analytics";
let communityTab = "latest";
let openGroup = params.get("group") || "";
let eventFilter = "upcoming";
let contentFilter = "all";
let partnerEdit = null;
let contentEdit = null;
let cap = null;
let audio = null;
let authSyncTimer = null;

const now = () => Date.now();
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));
const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
}[char]));

function safeImageUrl(value, allowData = true) {
  const url = String(value || "").trim();
  if (/^https?:\/\/\S+$/i.test(url)) return url;
  if (/^assets\/[\w\-./]+\.(png|jpe?g|webp|gif)$/i.test(url) && !url.includes("..")) return url;
  if (allowData && /^data:image\/(png|jpe?g|webp|gif);base64,[a-z0-9+/=]+$/i.test(url)) return url;
  return "";
}

function cssUrl(url) {
  return String(url || "").replace(/[\\'"()\s]/g, (char) => (/[\r\n]/.test(char) ? "" : `\\${char}`));
}

function safeHttpUrl(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.href : "";
  } catch (e) {
    return "";
  }
}

function partnerKindLabel(kind) {
  const found = PARTNER_KINDS.find(([value]) => value === kind);
  return found ? found[1] : PARTNER_KINDS[0][1];
}

function partnerInitials(name) {
  const words = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "?";
  return words.slice(0, 2).map((word) => word[0]).join("").toUpperCase();
}

function partnerHost(url) {
  try {
    return new URL(url).hostname.replace(/^www\./i, "");
  } catch (e) {
    return "";
  }
}

function emptyState() {
  return {
    users: [],
    posts: [],
    groups: [],
    events: [],
    partners: [],
    partnersReady: true,
    contents: [],
    contentsReady: true,
    groupPosts: [],
    groupPostsReady: true,
    station: {
      live: false,
      liveBy: "",
      site: {},
      liveUrl: "",
      mount: "",
      autodj: true,
      spam: true,
      links: true,
      captcha: true,
      words: "free followers\nbuy now\ncrypto giveaway",
      accessExpiresAt: 0,
      accessAmount: 3,
      accessUnit: "months",
      accessUpdatedAt: 0
    }
  };
}

function toast(message) {
  const element = $("#toast");
  if (!element) return;
  element.textContent = message;
  element.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => {
    element.hidden = true;
  }, 3200);
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem("kk-theme", theme);
  } catch (e) {}
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", theme === "dark" ? "#0d0b09" : "#f6f2e9");
}

function toggleTheme() {
  applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  renderAuth();
}

function closeMobileNav() {
  document.body.classList.remove("nav-open");
  const button = $("#menu-btn");
  if (button) button.setAttribute("aria-expanded", "false");
}

function route() {
  return window.KK_PAGE || "home";
}

function U(id) {
  return S?.users.find((user) => user.id === id) || null;
}

/* ---------- roles & system access ---------- */
function isDev(user = me) {
  return !!user && user.role === "developer";
}

function isAdmin(user = me) {
  return !!user && (user.role === "admin" || user.role === "developer");
}

function kickedNow(user) {
  return !!user && user.kickedUntil > now();
}

function accountBlocked(user) {
  return !!user && (user.status !== "active" || kickedNow(user));
}

function blockMessage(user) {
  const why = user && user.modReason ? ` Reason: ${user.modReason}` : "";
  if (user && user.status === "banned") return `This account has been banned from Kalye at Kultura.${why}`;
  if (kickedNow(user)) return `You were kicked from the station until ${new Date(user.kickedUntil).toLocaleString()}.${why}`;
  return "This account is suspended. Contact the station admin.";
}

function userStateLabel(user) {
  if (user.status === "banned") return "banned";
  if (user.status === "suspended") return "suspended";
  if (kickedNow(user)) return "kicked";
  return "active";
}

function canModerateUser(target) {
  if (!me || !isAdmin(me) || !target || target.id === me.id) return false;
  if ((target.role === "developer" || target.role === "admin") && !isDev(me)) return false;
  return true;
}

function roleLabel(role) {
  if (role === "developer") return "Developer";
  if (role === "admin") return "Admin";
  if (role === "dj") return "DJ";
  return "Member";
}

function rolePill(role) {
  if (role === "developer") return '<span class="pill role-dev">Developer</span>';
  if (role === "admin") return '<span class="pill role-admin">Admin</span>';
  if (role === "dj") return '<span class="pill role-dj">DJ</span>';
  return '<span class="pill">Member</span>';
}

function addMonths(date, months) {
  const result = new Date(date.getTime());
  const day = result.getDate();
  result.setDate(1);
  result.setMonth(result.getMonth() + months);
  const lastDay = new Date(result.getFullYear(), result.getMonth() + 1, 0).getDate();
  result.setDate(Math.min(day, lastDay));
  return result;
}

function accessTermMax(unit) {
  return unit === "days" ? 365 : 60;
}

function termLabel(amount, unit) {
  const n = Math.max(1, Math.round(Number(amount) || 1));
  if (unit === "days") return `${n} ${n === 1 ? "day" : "days"}`;
  return `${n} ${n === 1 ? "month" : "months"}`;
}

function accessTermNote(unit) {
  return `Enter 1 to ${accessTermMax(unit)} ${unit === "days" ? "days" : "months"}. The new term starts the moment you press the button.`;
}

function syncAccessForm() {
  const unitSelect = document.getElementById("au");
  const input = document.getElementById("am");
  const note = document.getElementById("am-note");
  if (!unitSelect || !input) return;
  const unit = unitSelect.value === "days" ? "days" : "months";
  input.max = String(accessTermMax(unit));
  if (note) note.textContent = accessTermNote(unit);
}

function systemExpiresAt() {
  const value = Number(S?.station?.accessExpiresAt) || 0;
  return value > 0 ? value : 0;
}

function systemExpired() {
  const expires = systemExpiresAt();
  return !!expires && now() >= expires;
}

function systemDaysLeft() {
  const expires = systemExpiresAt();
  if (!expires) return null;
  return Math.max(0, Math.ceil((expires - now()) / 86400000));
}

/* The station locks for everyone except the developer once the term ends. */
function systemLocked(user = me) {
  return systemExpired() && !isDev(user);
}

function fmtDateTime(timestamp) {
  const date = new Date(Number(timestamp) || 0);
  if (Number.isNaN(date.getTime()) || !timestamp) return "—";
  return date.toLocaleString("en-PH", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
}

function systemPill() {
  if (!isAdmin(me)) return "";
  const days = systemDaysLeft();
  if (days === null) return "";
  const tone = days === 0 ? "bad" : days <= 7 ? "bad" : days <= 14 ? "sun" : "good";
  const title = systemExpired()
    ? "Access term ended — waiting for the developer to reactivate"
    : `Access term ends ${fmtDateTime(systemExpiresAt())}`;
  return `<span class="pill sys-pill ${tone}" id="sys-pill" title="${esc(title)}">${days}d left</span>`;
}

function viewedUser() {
  const query = new URLSearchParams(location.search).get("u");
  return query ? U(query) : me;
}

function needLogin() {
  if (me) return false;
  modal("login");
  return true;
}

function validEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
}

function isoDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function fmtDate(value) {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" });
}

function fmtMonth(value) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString("en-PH", { month: "short" }).toUpperCase();
}

function fmtDay(value) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? "" : date.getDate();
}

function tTime(value) {
  const [hours, minutes] = String(value || "20:00").split(":").map(Number);
  const suffix = hours < 12 ? "AM" : "PM";
  return `${((hours + 11) % 12) + 1}:${String(minutes || 0).padStart(2, "0")} ${suffix}`;
}

function hourLabel(hours) {
  const normalized = ((hours % 24) + 24) % 24;
  const suffix = normalized < 12 ? "AM" : "PM";
  return `${normalized % 12 || 12}${suffix}`;
}

function ago(timestamp) {
  const minutes = Math.max(1, Math.round((now() - timestamp) / 60000));
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

function fmt(seconds) {
  const total = Math.max(0, Math.floor(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

function daySlots(day) {
  const sched = S?.station?.site?.schedule || {};
  return parseSlots(day === 6 ? sched.sat : day === 0 ? sched.sun : sched.wk);
}

/* One show per line: 6-9 | Title | Host | Description */
function parseSlots(text) {
  return String(text || "").split("\n").map((line) => {
    const [time, title, host, about] = line.split("|").map((part) => part.trim());
    const match = /^(\d{1,2})\s*-\s*(\d{1,2})$/.exec(time || "");
    if (!match || !title) return null;
    const start = Number(match[1]), end = Number(match[2]);
    return start < end && end <= 24 ? [start, end, title, host || "", about || ""] : null;
  }).filter(Boolean).sort((a, b) => a[0] - b[0]);
}

function program(date = new Date()) {
  const hour = date.getHours();
  return daySlots(date.getDay()).find((slot) => hour >= slot[0] && hour < slot[1]) || null;
}

function siteText(key, fallback) {
  return String(S?.station?.site?.[key] || "").trim() || fallback;
}

/* What the station is really broadcasting right now. */
function onAir() {
  const station = S?.station || {};
  const show = program();
  if (station.live) return { title: show?.[2] || "Live broadcast", sub: `${station.liveBy || "DJ"} · on air`, state: "LIVE" };
  if (realStream()) return { title: show?.[2] || "Station stream", sub: show?.[3] || "Online radio", state: "STREAM" };
  return { title: "Walang live ngayon", sub: show ? `Scheduled: ${show[2]}` : "Balik ka mamaya", state: "OFF AIR" };
}

function av(user, size = 40) {
  if (!user) {
    return `<span class="av" style="width:${size}px;height:${size}px;background:var(--surface-2);color:var(--muted)">?</span>`;
  }
  const color = /^#[0-9a-f]{6}$/i.test(user.color || "") ? user.color : "#df3f2a";
  const avatar = safeImageUrl(user.avatar);
  const style = avatar
    ? `background-image:url('${esc(cssUrl(avatar))}');background-color:${color}`
    : `background-color:${color}`;
  const initials = avatar
    ? ""
    : esc(String(user.name || "?").split(/\s+/).map((word) => word[0]).slice(0, 2).join("").toUpperCase());
  return `<span class="av" aria-hidden="true" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.36)}px;${style}">${initials}</span>`;
}

function whoLink(user) {
  if (!user) return "";
  return `<a class="user-link" href="profile.html?u=${encodeURIComponent(user.id)}">${esc(user.name)}</a>`;
}

function roleTag(user) {
  if (!user) return "";
  if (user.role === "developer") return '<span class="pill role-dev">Developer</span>';
  if (user.role === "admin") return '<span class="pill role-admin">Admin</span>';
  if (user.role === "dj") return '<span class="pill role-dj">DJ</span>';
  return "";
}

function activeGroup() {
  if (!openGroup || !S) return null;
  return (S.groups || []).find((group) => group.id === openGroup) || null;
}

function groupPosts(groupId) {
  return (S?.groupPosts || []).filter((post) => post.groupId === groupId).sort((a, b) => b.ts - a.ts);
}

function postCountLabel(count) {
  return `${count} ${count === 1 ? "post" : "posts"}`;
}

function groupCard(group) {
  const joined = me && group.members.includes(me.id);
  const members = group.members.map((id) => U(id)).filter(Boolean).slice(0, 3);
  return `<article class="card group-card">
    <div class="group-top">
      <span class="group-icon">${ICONS.users}</span>
      <span class="pill">${group.base + group.members.length} members</span>
    </div>
    <h3>${esc(group.name)}</h3>
    <p class="muted">${esc(group.about)}</p>
    <div class="group-foot">
      <div class="avatars">${members.map((member) => av(member, 26)).join("") || '<span class="muted small">Bagong grupo</span>'}</div>
      <div class="group-acts">
        <a class="btn sm" href="community.html?group=${encodeURIComponent(group.id)}">Discussion</a>
        <button class="btn sm ${joined ? "" : "primary"}" type="button" data-act="join" data-v="${group.id}">${joined ? "Leave" : "Join"}</button>
      </div>
    </div>
  </article>`;
}

function visiblePosts() {
  return S.posts.filter((post) => {
    if (post.hidden) return false;
    if (isAdmin(me)) return true;
    return post.reports.length < 2;
  });
}

function sortedPosts() {
  return visiblePosts().slice().sort((a, b) => (b.pinned - a.pinned) || b.ts - a.ts);
}

function upcoming() {
  const today = isoDate();
  return S.events.filter((event) => event.date >= today).sort((a, b) => a.date.localeCompare(b.date));
}

function postHTML(post) {
  const user = U(post.by);
  if (!user) return "";
  const liked = me && post.likes.includes(me.id);
  const canDelete = me && (me.id === post.by || isAdmin(me));
  return `<article class="card post ${post.pinned ? "pinned" : ""}">
    <header class="post-h">
      ${av(user, 44)}
      <div class="grow">
        <div class="post-who">${whoLink(user)} ${roleTag(user)} ${post.pinned ? '<span class="pill sun">Announcement</span>' : ""}${post.hidden ? '<span class="pill bad">Hidden</span>' : ""}</div>
        <div class="post-meta"><span>@${esc(user.handle || user.id)}</span><span class="dot"></span><time datetime="${new Date(post.ts).toISOString()}">${ago(post.ts)}</time></div>
      </div>
      ${canDelete ? `<button class="icon-btn subtle" type="button" data-act="delpost" data-v="${post.id}" aria-label="Delete post" title="Delete post">${ICONS.trash}</button>` : ""}
    </header>
    <div class="post-b">${esc(post.text)}</div>
    <footer class="post-f">
      <button class="lnk ${liked ? "liked" : ""}" type="button" data-act="like" data-v="${post.id}" aria-pressed="${!!liked}">${ICONS.heart}<span>${liked ? "Liked" : "Like"}</span><b>${post.likes.length}</b></button>
      <button class="lnk" type="button" data-act="report" data-v="${post.id}">${ICONS.flag}<span>Report</span></button>
    </footer>
  </article>`;
}

function ticket(event, full = false) {
  const date = new Date(`${event.date}T00:00:00`);
  const past = event.date < isoDate();
  const user = U(event.by);
  const going = me && event.going.includes(me.id);
  return `<article class="ticket ${past ? "past" : ""}">
    <div class="stub">
      <span>${fmtMonth(event.date)}</span>
      <b>${fmtDay(event.date)}</b>
      <em>${tTime(event.time)}</em>
    </div>
    <div class="tbody">
      <div class="ticket-top">
        <span class="pill">${esc(event.type)}</span>
        ${past ? '<span class="pill">Past</span>' : ""}
      </div>
      <h3>${esc(event.title)}</h3>
      <div class="ticket-meta">
        <span>${ICONS.pin}${esc(event.place)}</span>
        <span>${ICONS.users}${event.going.length} going</span>
      </div>
      ${full && event.about ? `<p class="ticket-about">${esc(event.about)}</p>` : ""}
      <div class="ticket-foot">
        <span class="muted small">${full && user ? `Posted by ${whoLink(user)}` : ""}</span>
        <span class="grow"></span>
        <button class="btn sm ${going ? "on" : "primary"}" type="button" data-act="rsvp" data-v="${event.id}">${going ? "Going ✓" : "I'm going"}</button>
        ${full && me && (isAdmin(me) || me.id === event.by) ? `<button class="icon-btn subtle" type="button" data-act="delevent" data-v="${event.id}" aria-label="Delete event" title="Delete event">${ICONS.trash}</button>` : ""}
      </div>
    </div>
  </article>`;
}

function tickerHTML() {
  const air = onAir();
  const bits = [
    `${air.state} · ${air.title}`,
    ...S.events.slice(0, 2).map((event) => `${event.title} · ${fmtDate(event.date)} · ${event.place}`),
    "Independent radio · Taguig City"
  ];
  const row = bits.map((bit) => `<span>${esc(bit)}</span>`).join("");
  return `<div class="ticker" aria-hidden="true"><div class="ticker-track">${row}${row}</div></div>`;
}

function isMissingTable(error) {
  const message = String(error?.message || "");
  return error?.code === "PGRST205" || /could not find the table|schema cache|relation .* does not exist/i.test(message);
}

async function sbLoad() {
  const query = (table) => SB.from(table).select("*");
  const results = await Promise.all([
    query("profiles"),
    SB.from("posts").select("*").order("created_at", { ascending: false }),
    query("post_likes"),
    query("post_reports"),
    query("groups"),
    query("group_members"),
    query("events"),
    query("event_rsvps"),
    SB.from("station").select("*").eq("id", 1).maybeSingle(),
    SB.from("partners").select("*"),
    SB.from("group_posts").select("*").order("created_at", { ascending: false }),
    SB.from("contents").select("*").order("created_at", { ascending: false })
  ]);
  const failed = results.slice(0, 9).find((result) => result.error);
  if (failed) throw failed.error;
  const [profiles, posts, likes, reports, groups, groupMembers, events, rsvps, station] = results.slice(0, 9).map((result) => result.data);
  const partnersResult = results[9];
  if (partnersResult.error && !isMissingTable(partnersResult.error)) console.warn("Partners failed to load", partnersResult.error);
  const partnerRows = partnersResult.error ? [] : (partnersResult.data || []);
  const groupPostsResult = results[10];
  if (groupPostsResult.error && !isMissingTable(groupPostsResult.error)) console.warn("Group posts failed to load", groupPostsResult.error);
  const groupPostRows = groupPostsResult.error ? [] : (groupPostsResult.data || []);
  const contentsResult = results[11];
  if (contentsResult.error && !isMissingTable(contentsResult.error)) console.warn("Contents failed to load", contentsResult.error);
  const contentRows = contentsResult.error ? [] : (contentsResult.data || []);
  const stationRow = station || {};
  S = {
    users: profiles.map((profile) => ({
      id: profile.id,
      handle: profile.handle || "",
      name: profile.name || "Member",
      role: profile.role || "member",
      status: profile.status || "active",
      kickedUntil: profile.kicked_until ? Date.parse(profile.kicked_until) || 0 : 0,
      modReason: profile.mod_reason || "",
      bio: profile.bio || "",
      loc: profile.location || "",
      links: profile.links || "",
      color: profile.color || "#df3f2a",
      avatar: profile.avatar_url || "",
      cover: profile.cover_url || "",
      joined: Date.parse(profile.created_at) || now(),
      email: "",
      groups: [],
      rsvp: []
    })),
    posts: posts.map((post) => ({
      id: post.id,
      by: post.author,
      ts: Date.parse(post.created_at) || now(),
      text: post.body,
      pinned: !!post.pinned,
      hidden: !!post.hidden,
      likes: likes.filter((like) => like.post_id === post.id).map((like) => like.user_id),
      reports: reports.filter((report) => report.post_id === post.id).map((report) => ({ by: report.user_id, reason: report.reason }))
    })),
    groups: groups.map((group) => ({
      id: group.id,
      name: group.name,
      about: group.about || "",
      base: 0,
      members: groupMembers.filter((member) => member.group_id === group.id).map((member) => member.user_id)
    })),
    events: events.map((event) => ({
      id: event.id,
      title: event.title,
      type: event.type || "Gig",
      date: event.event_date,
      time: String(event.event_time || "20:00").slice(0, 5),
      place: event.place,
      about: event.about || "",
      by: event.created_by,
      going: rsvps.filter((rsvp) => rsvp.event_id === event.id).map((rsvp) => rsvp.user_id)
    })),
    partners: partnerRows.map((partner) => ({
      id: partner.id,
      name: partner.name || "",
      kind: partner.kind || "community",
      about: partner.about || "",
      url: partner.url || "",
      logo: partner.logo_url || "",
      featured: !!partner.featured,
      by: partner.created_by || null,
      ts: Date.parse(partner.created_at) || 0
    })).sort((a, b) => Number(b.featured) - Number(a.featured) || b.ts - a.ts),
    partnersReady: !partnersResult.error,
    contents: contentRows.map((item) => ({
      id: item.id,
      title: item.title || "",
      kind: item.kind || "other",
      about: item.about || "",
      url: item.url || "",
      thumb: item.thumb_url || "",
      featured: !!item.featured,
      by: item.created_by || null,
      ts: Date.parse(item.created_at) || 0
    })),
    contentsReady: !contentsResult.error,
    groupPosts: groupPostRows.map((post) => ({
      id: post.id,
      groupId: post.group_id,
      by: post.author,
      ts: Date.parse(post.created_at) || 0,
      text: post.body || ""
    })).sort((a, b) => b.ts - a.ts),
    groupPostsReady: !groupPostsResult.error,
    station: {
      live: !!stationRow.live,
      liveBy: stationRow.live_by || "",
      site: stationRow.site || {},
      liveUrl: stationRow.live_url || "",
      mount: stationRow.mount || "",
      autodj: stationRow.autodj !== false,
      spam: stationRow.spam_filter !== false,
      links: stationRow.block_links !== false,
      captcha: stationRow.signup_check !== false,
      words: stationRow.blocked_words || "",
      accessExpiresAt: stationRow.access_expires_at ? Date.parse(stationRow.access_expires_at) || 0 : 0,
      accessAmount: Number(stationRow.access_amount ?? stationRow.access_months) || 3,
      accessUnit: stationRow.access_unit === "days" ? "days" : "months",
      accessUpdatedAt: stationRow.access_updated_at ? Date.parse(stationRow.access_updated_at) || 0 : 0
    }
  };
}

async function ensureProfile() {
  try {
    const result = await SB.rpc("ensure_profile");
    if (!result.error) await sbLoad();
  } catch (e) {}
}

async function adoptSession(session, reload = true) {
  if (!session) {
    me = null;
    return;
  }
  if (reload) await sbLoad();
  me = U(session.user.id) || null;
  if (!me) {
    await ensureProfile();
    me = U(session.user.id) || null;
  }
  if (me && accountBlocked(me)) {
    const blockedMessage = blockMessage(me);
    try {
      await SB.auth.signOut();
    } catch (e) {}
    me = null;
    toast(blockedMessage);
  }
}

async function sbBoot() {
  S = emptyState();
  window.SB_SETUP = false;
  window.SB_ERR = "";
  try {
    await sbLoad();
    const { data } = await SB.auth.getSession();
    await adoptSession(data.session, false);
    bindAuthEvents();
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) sbRefresh();
    });
    setInterval(sbRefresh, 45000);
  } catch (error) {
    console.error(error);
    if (isMissingTable(error)) {
      window.SB_SETUP = true;
      window.SB_ERR = error.message || "Missing tables";
    } else {
      window.SB_ERR = error.message || String(error);
    }
  }
}

async function sbRefresh() {
  if (window.SB_SETUP || window.SB_ERR) return;
  if (document.hidden || $("#modal").innerHTML) return;
  const active = document.activeElement;
  if (active && /INPUT|TEXTAREA|SELECT/.test(active.tagName)) return;
  try {
    await sbLoad();
    if (me) me = U(me.id) || null;
    render();
  } catch (error) {
    console.warn("Refresh failed", error);
  }
}

async function sbDone() {
  await sbLoad();
  if (me) me = U(me.id) || null;
  render();
}

function bindAuthEvents() {
  SB.auth.onAuthStateChange((event, session) => {
    if (event === "PASSWORD_RECOVERY") {
      setTimeout(async () => {
        try {
          if (session) await adoptSession(session, false);
        } catch (e) {}
        render();
        modal("newpass");
      }, 0);
      return;
    }
    if (event === "INITIAL_SESSION") return;
    if (event === "SIGNED_OUT") {
      me = null;
      setTimeout(() => render(), 0);
      return;
    }
    if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED" || event === "USER_UPDATED") {
      if (!session) return;
      clearTimeout(authSyncTimer);
      authSyncTimer = setTimeout(async () => {
        try {
          await sbLoad();
          me = U(session.user.id) || null;
          render();
        } catch (error) {
          console.warn("Auth sync failed", error);
        }
      }, 0);
    }
  });
}

/* ---------- rendering ---------- */
function setPageMeta(name, user) {
  const meta = META[name] || META.home;
  let title = meta.title;
  let description = meta.desc;
  if (name === "profile" && user) {
    title = `${user.name} — Kalye at Kultura`;
    description = `${user.name} (@${user.handle || user.id}) on Kalye at Kultura Radyo.`;
  }
  document.title = title;
  const descriptionMeta = document.querySelector('meta[name="description"]');
  if (descriptionMeta) descriptionMeta.setAttribute("content", description);
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) ogTitle.setAttribute("content", title);
  const ogDescription = document.querySelector('meta[property="og:description"]');
  if (ogDescription) ogDescription.setAttribute("content", description);
}

function render() {
  if (!S) return;
  const name = route();
  const profileUser = name === "profile" ? viewedUser() : null;
  setPageMeta(name, profileUser);
  renderNav(name);
  renderAuth();

  const view = $("#view");
  if (!view) return;
  let html = "";
  if (window.SB_SETUP) html = vSetup();
  else if (window.SB_ERR) html = vError();
  else if (systemLocked()) html = vLocked();
  else if (name === "home") html = vHome();
  else if (name === "schedule") html = vSchedule();
  else if (name === "community") html = vCommunity();
  else if (name === "events") html = vEvents();
  else if (name === "contents") html = vContents();
  else if (name === "bands") html = vBands();
  else if (name === "live") {
    html = vLive();
    setTimeout(chatSync, 0);
  }
  else if (name === "partners") html = vPartners();
  else if (name === "about") html = vAbout();
  else if (name === "profile") html = vProfile(profileUser);
  else if (name === "admin") html = vAdmin();
  else html = vHome();

  if (!window.SB_SETUP && !window.SB_ERR && systemExpired() && isDev(me)) html = devBanner() + html;
  view.innerHTML = html;
  view.classList.toggle("anim", animate);
  if (animate) {
    view.querySelectorAll(".ticket,.post,.slot,.tile,.card,.prof,.empty").forEach((element, index) => {
      element.style.setProperty("--i", Math.min(index, 12));
    });
  }
  animate = false;
  setPlayBtn();
  tick();
  closeMobileNav();
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
}

function renderNav(name) {
  const items = NAV.slice();
  if (me) items.push(["profile", "Profile"]);
  if (isAdmin(me)) items.push(["admin", isDev(me) ? "Developer" : "Admin"]);
  const viewingOther = name === "profile" && params.get("u") && (!me || params.get("u") !== me.id);
  const current = viewingOther ? "" : name;
  const nav = $("#nav");
  if (!nav) return;
  nav.innerHTML = items.map(([key, label]) => `<a href="${PAGES[key]}"${key === current ? ' aria-current="page"' : ""}>${label}</a>`).join("");
}

function renderAuth() {
  const targetTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  const themeIcon = targetTheme === "light" ? ICONS.sun : ICONS.moon;
  let html = `${systemPill()}<button class="icon-btn" type="button" data-act="theme" aria-label="Switch to ${targetTheme} theme" title="Switch theme">${themeIcon}</button>`;
  if (me) {
    const firstName = String(me.name || "Profile").split(/\s+/)[0];
    html += `<a class="user-chip" href="profile.html" aria-label="Your profile">${av(me, 30)}<span class="user-name">${esc(firstName)}</span></a>`;
    html += `<button class="icon-btn" type="button" data-act="logout" aria-label="Log out" title="Log out">${ICONS.logout}</button>`;
  } else {
    html += `<button class="btn sm ghost hide-xs" type="button" data-act="login">Log in</button>`;
    html += `<button class="btn sm primary" type="button" data-act="signup">Join</button>`;
  }
  const auth = $("#auth");
  if (auth) auth.innerHTML = html;
}

function vHome() {
  const show = program();
  const live = !!S.station?.live;
  const air = onAir();
  const nextEvents = upcoming().slice(0, 3);
  const feed = sortedPosts().slice(0, 3);
  return `<main>
    <section class="hero">
      <div class="hero-in">
        <div class="hero-copy">
          <div class="hero-kicker">
            <span class="live-dot ${live ? "" : "off"}"></span>
            <span class="eyebrow">Independent radio · Taguig City</span>
          </div>
          <h1>${siteText("headline", "") ? esc(siteText("headline", "")) : "Ang tunog ng <em>kalye</em>.<br>Ang boses ng <em>kultura</em>."}</h1>
          <p class="lead">${esc(siteText("lead", "Online radyo at creative collective mula sa Taguig City. Makinig, tumuklas ng gigs, at makilala ang mga artist at creatives sa bawat eksena."))}</p>
          <div class="hero-actions">
            <button class="btn primary lg" type="button" data-act="play-big"><span data-play-icon>${playing ? ICONS.pause : ICONS.play}</span><span data-play-label>${playing ? "Pause stream" : "Listen live"}</span></button>
            ${me
              ? `<a class="btn lg" href="community.html">Join the community ${ICONS.arrow}</a>`
              : `<button class="btn lg" type="button" data-act="signup">Join the community ${ICONS.arrow}</button>`}
          </div>
          <div class="hero-meta">
            <div><b>${S.groups.length}</b><span>Community groups</span></div>
          </div>
        </div>
        <aside class="onair" aria-label="Now playing">
          <div class="onair-top">
            <span class="live-chip"><i></i>${air.state}</span>
          </div>
          <div class="onair-show" id="np-show">${esc(air.title)}</div>
          <div class="onair-host" id="np-host">${esc(air.sub)}</div>
          <div class="onair-actions">
            <button class="pbtn-lg" type="button" data-act="play-big" aria-label="${playing ? "Pause radio" : "Play radio"}"><span data-play-icon>${playing ? ICONS.pause : ICONS.play}</span></button>
            <div><b data-play-state>${playing ? "You are tuned in" : "Press play to listen"}</b></div>
          </div>
          <div class="vinyl" aria-hidden="true"></div>
        </aside>
      </div>
    </section>
    <section class="banner-band" aria-label="Kalye at Kultura Production">
      <a href="contents.html" class="banner-link"><img class="banner-img" src="assets/kalye-banner.webp" alt="Kalye at Kultura Production. Respeto sa kalye. Pagmamahal sa kultura. Short films, music, events." loading="lazy"></a>
    </section>
    ${tickerHTML()}
    <section class="sec">
      <div class="sec-h">
        <div><span class="eyebrow">On the calendar</span><h2>Paparating na gigs at events</h2></div>
        <a class="section-link" href="events.html">All events ${ICONS.arrow}</a>
      </div>
      ${nextEvents.length
        ? `<div class="tickets">${nextEvents.map((event) => ticket(event)).join("")}</div>`
        : `<div class="empty"><h3>Wala pang naka-schedule</h3><p>Mag-post ng gig o event para makita ito sa home page.</p></div>`}
    </section>
    <section class="sec cols">
      <div class="stack">
        <div class="sec-h">
          <div><span class="eyebrow">The tambayan</span><h2>From the community</h2></div>
          <a class="section-link" href="community.html">See all ${ICONS.arrow}</a>
        </div>
        ${feed.length ? feed.map(postHTML).join("") : `<div class="empty"><h3>Bagong tambayan</h3><p>Wala pang post. Ikaw ang mauna.</p></div>`}
      </div>
      <aside class="stack">
        ${show ? `<div class="card">
          <span class="eyebrow">${live ? "Live now" : "On the schedule"}</span>
          <h3 style="margin:10px 0 4px">${esc(show[2])}</h3>
          <p class="muted small">${esc(show[3])} · ${hourLabel(show[0])}–${hourLabel(show[1])}</p>
          <p class="small" style="margin-top:8px">${esc(show[4])}</p>
          <a class="section-link" href="schedule.html" style="margin-top:14px">Full schedule ${ICONS.arrow}</a>
        </div>` : ""}
        ${bandChart()}
        <div class="card dark">
          <span class="eyebrow" style="color:var(--sun)">Join the collective</span>
          <h3>May gig ka? May demo? May kuwento?</h3>
          <p class="muted" style="margin-top:6px">Post it on the tambayan or send it to the station. The community page is open to every scene.</p>
          <div class="row wrap2" style="margin-top:14px">
            ${me ? `<a class="btn primary sm" href="community.html">Open community</a>` : `<button class="btn primary sm" type="button" data-act="signup">Create account</button>`}
            <button class="btn sm" type="button" data-act="play-big">Listen live</button>
          </div>
        </div>
      </aside>
    </section>
    ${S.groups.length ? `<section class="sec">
      <div class="sec-h">
        <div><span class="eyebrow">Find your people</span><h2>Mga grupo sa station</h2></div>
        <a class="section-link" href="community.html">All groups ${ICONS.arrow}</a>
      </div>
      <div class="grid">${S.groups.slice(0, 4).map(groupCard).join("")}</div>
    </section>` : ""}
  </main>`;
}

function vSchedule() {
  const list = daySlots(schedDay);
  const today = new Date();
  const isToday = schedDay === today.getDay();
  const hour = today.getHours();
  const show = program();
  return `<main>
    <header class="page-head">
      <div>
        <span class="eyebrow">Programming</span>
        <h1>The week on air</h1>
        <p class="lead">Live shows and community voices. All times are Philippine Standard Time (GMT+8).</p>
      </div>
      <div class="actions"><button class="btn primary" type="button" data-act="play-big"><span data-play-icon>${playing ? ICONS.pause : ICONS.play}</span><span data-play-label>${playing ? "Pause stream" : "Listen live"}</span></button></div>
    </header>
    <div class="days" role="tablist" aria-label="Day of the week">
      ${DAYS.map((day, index) => `<button class="btn sm ${index === schedDay ? "on" : ""}" type="button" role="tab" aria-selected="${index === schedDay}" data-act="day" data-v="${index}">${day}${index === today.getDay() ? " · today" : ""}</button>`).join("")}
    </div>
    <div class="cols schedule-cols" style="margin-top:18px">
      <div class="sched">
        ${list.length ? "" : `<div class="empty"><h3>Wala pang schedule</h3><p>Shows will appear here once the station adds them.</p></div>`}
        ${list.map((slot) => {
          const isNow = isToday && hour >= slot[0] && hour < slot[1];
          return `<div class="slot ${isNow ? "now" : ""}">
            <span class="t">${hourLabel(slot[0])} – ${hourLabel(slot[1])}</span>
            <div class="slot-main">
              <div class="row wrap2"><b>${esc(slot[2])}</b>${isNow ? '<span class="pill accent">On air</span>' : ""}</div>
              <p>${esc(slot[4])}</p>
              <span class="slot-host">${esc(slot[3])}</span>
              ${isAdmin(me) ? `<div class="row" style="margin-top:8px"><button class="btn sm" type="button" data-act="sedit" data-v="${slot[0]}">Edit</button><button class="btn sm danger" type="button" data-act="sdel" data-v="${slot[0]}">Delete</button></div>` : ""}
            </div>
            <span class="pill sun" ${slot[3] ? "" : "hidden"}>${esc(slot[3])}</span>
          </div>`;
        }).join("")}
        ${isAdmin(me) ? scheduleForm() : ""}
      </div>
      <aside class="stack">
        ${show ? `<div class="card">
          <span class="eyebrow">Scheduled now</span>
          <h3>${esc(show[2])}</h3>
          <p class="muted small" style="margin-top:4px">${esc(show[3])} · ${hourLabel(show[0])}–${hourLabel(show[1])}</p>
        </div>` : ""}
        <div class="card dark">
          <span class="eyebrow" style="color:var(--sun)">Pitch a show</span>
          <h3>May ideya ka para sa isang programa?</h3>
          <p class="muted" style="margin-top:6px">Send a concept, a playlist, or a demo. The station is built with the community.</p>
          <a class="btn primary sm" href="community.html" style="margin-top:14px">Open the tambayan</a>
        </div>
      </aside>
    </div>
  </main>`;
}

function groupPostHTML(post, canModerate = false) {
  const user = U(post.by);
  const canDelete = !!me && (me.id === post.by || canModerate);
  return `<article class="card gpost">
    <header class="post-h">
      ${av(user, 38)}
      <div class="grow">
        <div class="post-who">${whoLink(user) || '<span class="muted">Former member</span>'}${roleTag(user)}</div>
        <div class="post-meta">${user ? `<span>@${esc(user.handle || user.id)}</span><span class="dot"></span>` : ""}<time datetime="${new Date(post.ts).toISOString()}">${ago(post.ts)}</time></div>
      </div>
      ${canDelete ? `<button class="icon-btn subtle" type="button" data-act="gdel" data-v="${esc(post.id)}" aria-label="Delete group post" title="Delete group post">${ICONS.trash}</button>` : ""}
    </header>
    <div class="post-b">${esc(post.text)}</div>
  </article>`;
}

function vGroup(group) {
  const joined = !!me && group.members.includes(me.id);
  const canModerate = isAdmin(me);
  const ready = S.groupPostsReady !== false;
  const posts = ready ? groupPosts(group.id) : [];
  const members = group.members.map((id) => U(id)).filter(Boolean);
  const memberCount = group.base + group.members.length;
  const safeName = esc(group.name);
  let prompt = "";
  if (!ready) {
    prompt = `<div class="card notice-card">
      <div class="row" style="align-items:flex-start">
        <span class="group-icon">${ICONS.spark}</span>
        <div class="grow">
          <h3>Group discussions are almost ready</h3>
          <p class="muted small" style="margin-top:4px">${canModerate
            ? "Run the updated schema.sql in the Supabase SQL Editor to turn on group discussions. Until then, messages cannot be loaded or posted."
            : "The station is still setting up group discussions. Check back soon to read and join the conversation."}</p>
        </div>
      </div>
      ${canModerate ? '<p class="small notice-hint">Open Supabase, run <span class="mono">schema.sql</span>, then refresh this page.</p>' : ""}
    </div>`;
  } else if (joined) {
    prompt = `<form class="card composer" data-form="gpost" novalidate>
      <input type="hidden" name="group" value="${esc(group.id)}">
      <div class="row" style="align-items:flex-start">
        ${av(me, 42)}
        <div class="grow">
          <textarea id="gtext" name="text" maxlength="500" placeholder="Share a gig tip, ask the group, or say hello to ${safeName}." aria-label="Write a message to ${safeName}" required></textarea>
        </div>
      </div>
      <div class="composer-foot">
        <span class="muted small grow">Posting as <b>${esc(me.name)}</b></span>
        <span class="char-count" id="gcount">0 / 500</span>
        <button class="btn primary" type="submit">Post to group</button>
      </div>
      <div class="err" id="gerr" role="alert"></div>
    </form>`;
  } else if (me) {
    prompt = `<div class="card join-card">
      <div class="row">
        <span class="group-icon">${ICONS.users}</span>
        <div class="grow"><h3>Join ${safeName} to join the discussion</h3><p class="muted small">Everyone can read the group feed. Only members can post messages.</p></div>
      </div>
      <div class="row wrap2" style="margin-top:14px">
        <button class="btn primary" type="button" data-act="join" data-v="${esc(group.id)}">Join group</button>
      </div>
    </div>`;
  } else {
    prompt = `<div class="card join-card">
      <div class="row">
        <span class="group-icon">${ICONS.users}</span>
        <div class="grow"><h3>Join the conversation</h3><p class="muted small">Log in or create an account, then join this group to post messages.</p></div>
      </div>
      <div class="row wrap2" style="margin-top:14px">
        <button class="btn primary" type="button" data-act="login">Log in</button>
        <button class="btn" type="button" data-act="signup">Create account</button>
      </div>
    </div>`;
  }
  const switcher = S.groups.map((item) => {
    const current = item.id === group.id;
    const count = groupPosts(item.id).length;
    return `<a class="side-link ${current ? "on" : ""}" href="community.html?group=${encodeURIComponent(item.id)}"${current ? ' aria-current="page"' : ""}>
      <span class="grow"><b>${esc(item.name)}</b><span class="muted small">${item.base + item.members.length} members${ready ? ` \u00b7 ${postCountLabel(count)}` : ""}</span></span>
      ${current ? '<span class="pill accent">Viewing</span>' : ""}
    </a>`;
  }).join("");
  return `<main>
    <header class="page-head group-head">
      <div>
        <a class="back-link" href="community.html">${ICONS.arrow}<span>Community</span></a>
        <span class="eyebrow">Group discussion</span>
        <h1>${safeName}</h1>
        <p class="lead">${esc(group.about || "A group for Kalye at Kultura members.")}</p>
        <div class="row wrap2 group-meta">
          <span class="pill">${memberCount} members</span>
          ${ready ? `<span class="pill">${postCountLabel(posts.length)}</span>` : ""}
          ${joined ? '<span class="pill good">You are a member</span>' : ""}
        </div>
      </div>
      <div class="actions">
        <a class="btn" href="community.html">All groups</a>
        ${me ? (joined
          ? `<button class="btn" type="button" data-act="join" data-v="${esc(group.id)}">Leave group</button>`
          : `<button class="btn primary" type="button" data-act="join" data-v="${esc(group.id)}">Join group</button>`) : ""}
      </div>
    </header>
    <div class="cols">
      <div class="stack">
        ${prompt}
        <div class="row wrap2" style="justify-content:space-between">
          <div><span class="eyebrow">Discussion</span><h2>Group posts</h2></div>
          ${ready ? `<span class="muted small">${posts.length} ${posts.length === 1 ? "message" : "messages"} \u00b7 newest first</span>` : ""}
        </div>
        ${!ready
          ? ""
          : posts.length
            ? `<div class="gfeed">${posts.map((post) => groupPostHTML(post, canModerate)).join("")}</div>`
            : `<div class="empty"><h3>Wala pang usapan dito</h3><p>${joined ? "Ikaw ang mauna \u2014 say hello to the group." : "No one has posted in this group yet."}</p></div>`}
      </div>
      <aside class="stack">
        <div class="card">
          <div class="row"><h3 class="grow">Members</h3><span class="pill">${memberCount}</span></div>
          <div class="gmem-list">
            ${members.length
              ? members.map((member) => `<a class="gmem" href="profile.html?u=${encodeURIComponent(member.id)}">${av(member, 30)}<span class="grow"><b>${esc(member.name)}</b></span>${roleTag(member)}</a>`).join("")
              : '<p class="muted small">No members yet. Be the first to join!</p>'}
          </div>
        </div>
        <div class="card">
          <div class="row"><h3 class="grow">Groups</h3><span class="pill">${S.groups.length}</span></div>
          <div class="gswitcher">${switcher || '<p class="muted small">No groups yet.</p>'}</div>
        </div>
        <div class="card">
          <span class="eyebrow">Group rules</span>
          <h3>Keep it good</h3>
          <div class="stack" style="gap:8px;margin-top:10px">
            <p class="small muted">Anyone can read; only members of this group can post.</p>
            <p class="small muted">No spam, scams, or unsolicited links. New members cannot post links yet.</p>
            <p class="small muted">You can delete your own posts. Admins can remove any post.</p>
          </div>
        </div>
      </aside>
    </div>
  </main>`;
}

function vCommunity() {
  const group = activeGroup();
  if (group) return vGroup(group);
  const posts = communityTab === "announcements" ? sortedPosts().filter((post) => post.pinned) : sortedPosts();
  const canAnnounce = me && (isAdmin(me) || me.role === "dj");
  return `<main>
    <header class="page-head">
      <div>
        <span class="eyebrow">Community</span>
        <h1>Ang tambayan</h1>
        <p class="lead">Share a gig, find a bandmate, ask for a shoutout, or just talk about the scene. Keep it respectful and keep it local.</p>
      </div>
      <div class="actions">
        ${me ? `<a class="btn" href="events.html">Post a gig ${ICONS.arrow}</a>` : `<button class="btn primary" type="button" data-act="signup">Join the tambayan ${ICONS.arrow}</button>`}
      </div>
    </header>
    <div class="cols">
      <div class="stack">
        ${me ? `<form class="card composer" data-form="post" novalidate>
          <div class="row" style="align-items:flex-start">
            ${av(me, 42)}
            <div class="grow">
              <textarea id="ptext" name="text" maxlength="500" placeholder="Ano ang balita sa kalye? Share a gig, a demo, or a shoutout…" required></textarea>
            </div>
          </div>
          <div class="composer-foot">
            ${canAnnounce ? `<label class="check"><input type="checkbox" name="ann" id="pann"> <span>Post as announcement</span></label>` : ""}
            <span class="grow"></span>
            <span class="char-count" id="pcount">0 / 500</span>
            <button class="btn primary" type="submit">Post</button>
          </div>
          <div class="err" id="perr" role="alert"></div>
        </form>` : `<div class="card join-card">
          <div class="row">
            <span class="group-icon">${ICONS.users}</span>
            <div class="grow"><h3>Join the tambayan</h3><p class="muted small">Create an account to post, like, join groups, and RSVP to gigs.</p></div>
          </div>
          <div class="row wrap2" style="margin-top:14px">
            <button class="btn primary" type="button" data-act="signup">Create account</button>
            <button class="btn" type="button" data-act="login">Log in</button>
          </div>
        </div>`}
        <div class="row wrap2" style="justify-content:space-between">
          <div><span class="eyebrow">The feed</span><h2>${communityTab === "announcements" ? "Announcements" : "Latest posts"}</h2></div>
          <div class="days" role="group" aria-label="Filter posts">
            <button class="btn sm ${communityTab === "latest" ? "on" : ""}" type="button" data-act="ctab" data-v="latest">Latest</button>
            <button class="btn sm ${communityTab === "announcements" ? "on" : ""}" type="button" data-act="ctab" data-v="announcements">Announcements</button>
          </div>
        </div>
        ${posts.length ? posts.map(postHTML).join("") : `<div class="empty"><h3>Wala pang post dito</h3><p>${communityTab === "announcements" ? "Wala pang announcement. Bumalik mamaya." : "Ikaw ang mauna sa usapan."}</p></div>`}
      </div>
      <aside class="stack">
        <div class="card">
          <div class="row"><h3 class="grow">Groups</h3><span class="pill">${S.groups.length}</span></div>
          <div class="stack" style="gap:12px;margin-top:12px">
            ${S.groups.map((group) => {
              const joined = me && group.members.includes(me.id);
              const count = groupPosts(group.id).length;
              return `<div class="side-group">
                <a class="side-group-main" href="community.html?group=${encodeURIComponent(group.id)}">
                  <b>${esc(group.name)}</b>
                  <span class="muted small">${group.base + group.members.length} members${S.groupPostsReady !== false ? ` \u00b7 ${postCountLabel(count)}` : ""}</span>
                </a>
                <button class="btn sm ${joined ? "" : "primary"}" type="button" data-act="join" data-v="${group.id}">${joined ? "Leave" : "Join"}</button>
              </div>`;
            }).join("") || '<p class="muted small">No groups yet.</p>'}
          </div>
        </div>
        <div class="card">
          <span class="eyebrow">House rules</span>
          <h3>Keep the tambayan good</h3>
          <div class="stack" style="gap:8px;margin-top:10px">
            <p class="small muted">Respeto muna. No harassment, hate, or doxxing.</p>
            <p class="small muted">No spam, scams, or unsolicited links. New members cannot post links yet.</p>
            <p class="small muted">Two reports hide a post until an admin reviews it.</p>
            <p class="small muted">Post your own work. Credit collaborators and photographers.</p>
          </div>
        </div>
        <div class="card dark">
          <span class="eyebrow" style="color:var(--sun)">Station radio</span>
          <h3>Makinig habang nagbabasa</h3>
          <p class="muted" style="margin-top:6px">The player stays with you across the site. Press play when a host is live.</p>
          <button class="btn primary sm" type="button" data-act="play-big" style="margin-top:14px"><span data-play-icon>${playing ? ICONS.pause : ICONS.play}</span><span data-play-label>${playing ? "Pause stream" : "Listen live"}</span></button>
        </div>
      </aside>
    </div>
  </main>`;
}

function vEvents() {
  const today = isoDate();
  const all = S.events.slice().sort((a, b) => a.date.localeCompare(b.date));
  const filtered = eventFilter === "upcoming"
    ? all.filter((event) => event.date >= today)
    : eventFilter === "past"
      ? all.filter((event) => event.date < today).reverse()
      : all;
  return `<main>
    <header class="page-head">
      <div>
        <span class="eyebrow">On the calendar</span>
        <h1>Gigs &amp; events</h1>
        <p class="lead">Gigs, open mics, festivals, and meetups from Taguig's independent creative scene. Post your own and get it on the radio.</p>
      </div>
      <div class="actions">
        ${me
          ? `<a class="btn primary" href="#event-form">Post a gig ${ICONS.arrow}</a>`
          : `<button class="btn primary" type="button" data-act="signup">Post a gig ${ICONS.arrow}</button>`}
      </div>
    </header>
    <div class="row wrap2" style="justify-content:space-between;margin-bottom:18px">
      <div class="days" role="group" aria-label="Filter events">
        ${[["upcoming", "Upcoming"], ["past", "Past"], ["all", "All"]].map(([key, label]) => `<button class="btn sm ${eventFilter === key ? "on" : ""}" type="button" data-act="efilter" data-v="${key}">${label}</button>`).join("")}
      </div>
      <span class="muted small">${filtered.length} ${filtered.length === 1 ? "event" : "events"}</span>
    </div>
    <div class="cols">
      <div class="stack">
        ${filtered.length
          ? filtered.map((event) => ticket(event, true)).join("")
          : `<div class="empty"><h3>Wala pang event dito</h3><p>${eventFilter === "past" ? "Wala pang nakaraang event." : "Mag-post ng gig, open mic, o meetup para makita ito ng community."}</p></div>`}
      </div>
      <aside class="stack" id="event-form">
        ${me ? `<form class="card form" data-form="event" novalidate>
          <div><span class="eyebrow">Promote your gig</span><h3>Post an event</h3></div>
          <div class="field"><label for="et">Title</label><input type="text" id="et" name="title" maxlength="80" required placeholder="Band, artist, or event name"></div>
          <div class="field"><label for="ety">Type</label><select id="ety" name="type"><option>Gig</option><option>Open mic</option><option>Festival</option><option>Meetup</option><option>Album launch</option></select></div>
          <div class="field-row">
            <div class="field"><label for="ed">Date</label><input type="date" id="ed" name="date" min="${today}" required></div>
            <div class="field"><label for="etm">Time</label><input type="time" id="etm" name="time" value="20:00" required></div>
          </div>
          <div class="field"><label for="ep">Venue</label><input type="text" id="ep" name="place" maxlength="80" required placeholder="Venue, city"></div>
          <div class="field"><label for="ea">Details</label><textarea id="ea" name="about" maxlength="300" placeholder="Lineup, entry fee, how to get there"></textarea></div>
          <div class="err" id="eerr" role="alert"></div>
          <button class="btn primary" type="submit">Post event</button>
        </form>` : `<div class="card join-card">
          <div class="row">
            <span class="group-icon">${ICONS.spark}</span>
            <div class="grow"><h3>Promote your gig</h3><p class="muted small">Log in to post your band, gig, or community event on the radio and the events page.</p></div>
          </div>
          <div class="row wrap2" style="margin-top:14px">
            <button class="btn primary" type="button" data-act="login">Log in</button>
            <button class="btn" type="button" data-act="signup">Create account</button>
          </div>
        </div>`}
        <div class="card">
          <span class="eyebrow">Tips</span>
          <h3>Make your post useful</h3>
          <div class="stack" style="gap:8px;margin-top:10px">
            <p class="small muted">Include the venue, set time, and entry fee.</p>
            <p class="small muted">Tag the lineup and link to a demo or poster if you have one.</p>
            <p class="small muted">Post at least a week ahead so the hosts can read it on air.</p>
          </div>
        </div>
      </aside>
    </div>
  </main>`;
}

function partnerCard(partner) {
  const logo = safeImageUrl(partner.logo);
  const url = safeHttpUrl(partner.url);
  const host = url ? partnerHost(url) : "";
  return `<article class="card partner-card${partner.featured ? " featured" : ""}">
    <div class="partner-head">
      ${logo
        ? `<span class="partner-logo has-img${logo.startsWith("assets/partners/") ? " dark" : ""}"><img src="${esc(logo)}" alt="${esc(partner.name)} logo" loading="lazy"></span>`
        : `<span class="partner-logo" aria-hidden="true">${esc(partnerInitials(partner.name))}</span>`}
      <div class="partner-tags">
        <span class="pill">${esc(partnerKindLabel(partner.kind))}</span>
        ${partner.featured ? '<span class="pill sun">Featured</span>' : ""}
      </div>
    </div>
    <div class="partner-body">
      <h3>${esc(partner.name)}</h3>
      ${partner.about ? `<p class="muted small">${esc(partner.about)}</p>` : ""}
    </div>
    ${url ? `<a class="section-link partner-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Visit ${esc(host || "website")} ${ICONS.arrow}</a>` : ""}
  </article>`;
}

function youtubeId(url) {
  const match = String(url || "").match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/i);
  return match ? match[1] : "";
}

function contentThumb(item) {
  const custom = safeImageUrl(item.thumb, false);
  if (custom) return custom;
  const yt = youtubeId(item.url);
  return yt ? `https://img.youtube.com/vi/${yt}/hqdefault.jpg` : "";
}

function contentKindLabel(kind) {
  const found = CONTENT_KINDS.find(([value]) => value === kind);
  return found ? found[1] : "Other";
}

function contentCard(item) {
  const thumb = contentThumb(item);
  const url = safeHttpUrl(item.url);
  const canDelete = me && (isAdmin(me) || (me.role === "dj" && item.by === me.id));
  const verb = item.kind === "music" ? "Listen" : item.kind === "event" ? "Details" : "Watch";
  return `<article class="card content-card${item.featured ? " featured" : ""}">
    <div class="content-thumb ${thumb ? "" : "ph"} k-${esc(item.kind)}">
      ${thumb ? `<img src="${esc(thumb)}" alt="" loading="lazy">` : `<span aria-hidden="true">${esc(contentKindLabel(item.kind))}</span>`}
    </div>
    <div class="content-body">
      <div class="row wrap2"><span class="pill">${esc(contentKindLabel(item.kind))}</span>${item.featured ? '<span class="pill sun">Featured</span>' : ""}</div>
      <h3>${esc(item.title)}</h3>
      ${item.about ? `<p class="muted small">${esc(item.about)}</p>` : ""}
    </div>
    <div class="row wrap2 content-foot">
      ${item.href ? `<a class="btn sm primary" href="${esc(item.href)}">${verb} ${ICONS.arrow}</a>` : url ? `<a class="btn sm primary" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${verb} ${ICONS.arrow}</a>` : ""}
      ${canDelete && !item.href ? `<button class="btn sm" type="button" data-act="cedit" data-v="${esc(item.id)}">Edit</button><button class="btn sm danger" type="button" data-act="cdel" data-v="${esc(item.id)}">Remove</button>` : ""}
    </div>
  </article>`;
}

/* One band per line, best first: Band | Song | link */
function parseChart(text) {
  return String(text || "").split("\n").map((line) => {
    const [band, song, url] = line.split("|").map((part) => part.trim());
    return band ? { band, song: song || "", url: safeHttpUrl(url || "") } : null;
  }).filter(Boolean).slice(0, 10);
}

function bandChart() {
  const site = S?.station?.site || {};
  const rows = parseChart(site.chart);
  if (!rows.length) return "";
  const before = parseChart(site.chartPrev).map((row) => row.band.toLowerCase());
  const move = (band, i) => {
    if (!before.length) return "";
    const was = before.indexOf(band.toLowerCase());
    if (was < 0) return "NEW";
    return was === i ? "=" : was > i ? `▲${was - i}` : `▼${i - was}`;
  };
  return `<div class="card" style="margin-bottom:16px"><span class="eyebrow">Band chart</span><h3 style="margin:8px 0">Top ${rows.length}</h3>
    <ol style="list-style:none;margin:0;padding:0">${rows.map((row, i) => `<li style="display:flex;gap:12px;align-items:baseline;padding:8px 0;border-top:1px solid #8884">
      <b style="min-width:2ch">${i + 1}</b>
      <span style="flex:1;min-width:0;overflow-wrap:anywhere"><b>${esc(row.band)}</b>${row.song ? ` <span class="muted small">${esc(row.song)}</span>` : ""}</span>
      <span class="muted small">${move(row.band, i)}</span>
      ${row.url ? `<a class="small" href="${esc(row.url)}" target="_blank" rel="noopener noreferrer">Listen</a>` : ""}
    </li>`).join("")}</ol></div>`;
}

/* ---------- admin editing: schedule and band list ---------- */
let showEdit = null;
let bandEdit = null;
const schedKey = () => (schedDay === 6 ? "sat" : schedDay === 0 ? "sun" : "wk");
const field = (id, name, label, value, extra = "") => `<div class="field"><label for="${id}">${label}</label><input id="${id}" name="${name}" value="${esc(value ?? "")}" ${extra}></div>`;
const formEnd = (editing, cancel, label) => `<div class="err" id="eerr" role="alert"></div><div class="row"><button class="btn primary" type="submit">${editing ? "Save changes" : label}</button>${editing ? `<button class="btn" type="button" data-act="${cancel}" data-v="">Cancel</button>` : ""}</div>`;

function scheduleForm() {
  const slot = daySlots(schedDay).find((row) => row[0] === showEdit);
  const day = { wk: "Monday to Friday", sat: "Saturday", sun: "Sunday" }[schedKey()];
  return `<form class="card form" data-form="show" novalidate>
    <h3>${slot ? "Edit show" : "Add show"} · ${day}</h3>
    <div class="field-row">${field("sh-s", "start", "Start hour (0-23)", slot?.[0], 'type="number" min="0" max="23"')}${field("sh-e", "end", "End hour (1-24)", slot?.[1], 'type="number" min="1" max="24"')}</div>
    <div class="field-row">${field("sh-t", "title", "Show title", slot?.[2], 'maxlength="80"')}${field("sh-h", "host", "Host", slot?.[3], 'maxlength="60"')}</div>
    ${field("sh-a", "about", "Description", slot?.[4], 'maxlength="200"')}
    ${formEnd(slot, "sedit", "Add show")}
  </form>`;
}

async function saveSite(changes, message) {
  const site = { ...(S.station.site || {}), ...changes };
  const result = await SB.from("station").update({ site }).eq("id", 1);
  if (result.error) throw result.error;
  await sbDone();
  render();
  toast(message);
}

function saveSlots(slots, message) {
  const text = slots.sort((a, b) => a[0] - b[0]).map((r) => `${r[0]}-${r[1]} | ${r.slice(2).join(" | ")}`).join("\n");
  return saveSite({ schedule: { ...(S.station.site?.schedule || {}), [schedKey()]: text } }, message);
}

function bandList() {
  return Array.isArray(S?.station?.site?.bands) ? S.station.site.bands : [];
}

function vBands() {
  const bands = bandList();
  const admin = isAdmin(me);
  const edit = bands.find((band) => band.id === bandEdit);
  return `<main>
    <header class="page-head"><div><span class="eyebrow">Bands</span><h1>Mga <em class="serif" style="color:var(--accent)">banda</em>.</h1><p class="lead">Local bands featured by the station.</p></div></header>
    <section class="sec">
      ${bandChart()}
      <div class="contents-grid">${bands.length ? bands.map((band) => `<article class="card">
        ${safeImageUrl(band.image, false) ? `<img src="${esc(safeImageUrl(band.image, false))}" alt="${esc(band.name)}" loading="lazy" style="width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:10px;margin-bottom:10px">` : ""}
        ${band.genre ? `<span class="pill">${esc(band.genre)}</span>` : ""}
        <h3 style="margin:8px 0 4px">${esc(band.name)}</h3>
        ${band.about ? `<p class="muted small">${esc(band.about)}</p>` : ""}
        <div class="row wrap2" style="margin-top:10px">
          ${safeHttpUrl(band.url) ? `<a class="btn sm primary" href="${esc(safeHttpUrl(band.url))}" target="_blank" rel="noopener noreferrer">Listen / follow</a>` : ""}
          ${admin ? `<button class="btn sm" type="button" data-act="bedit" data-v="${esc(band.id)}">Edit</button><button class="btn sm danger" type="button" data-act="bdel" data-v="${esc(band.id)}">Delete</button>` : ""}
        </div>
      </article>`).join("") : `<div class="empty"><h3>Wala pang banda</h3><p>${admin ? "Add the first band with the form below." : "Bands will appear here once the station adds them."}</p></div>`}</div>
    </section>
    ${admin ? `<section class="sec"><form class="card form" data-form="band" novalidate>
      <h3>${edit ? "Edit band" : "Add band"}</h3>
      <div class="field-row">${field("bn", "name", "Band name", edit?.name, 'maxlength="80"')}${field("bg", "genre", "Genre", edit?.genre, 'maxlength="40"')}</div>
      ${field("ba", "about", "Short description", edit?.about, 'maxlength="280"')}
      ${field("bu", "url", "Link (Facebook, Spotify, YouTube)", edit?.url, 'type="url" maxlength="300"')}
      <div class="field"><label for="bp">Band photo (optional)</label><input type="file" id="bp" name="photo" accept="image/png,image/jpeg,image/webp"></div>
      ${edit?.image ? '<label class="small"><input type="checkbox" name="removephoto" value="1"> Remove the current photo</label>' : ""}
      ${formEnd(edit, "bedit", "Add band")}
    </form></section>` : ""}
  </main>`;
}

/* ---------- song requests ---------- */
let requests = [];
const isStaff = () => !!me && !accountBlocked(me) && ["dj", "admin", "developer"].includes(me.role);

function requestList() {
  if (!requests.length) return '<p class="muted small">No requests yet.</p>';
  const staff = isStaff();
  return requests.map((row) => `<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:8px 0;border-top:1px solid #8884">
    <span style="flex:1;min-width:180px;overflow-wrap:anywhere"><b>${esc(row.song)}</b><br><span class="muted small">from ${esc(row.name)}${row.note ? ` · ${esc(row.note)}` : ""}</span></span>
    ${row.played ? '<span class="pill sun">Played</span>' : staff ? `<button class="btn sm" type="button" data-act="rplayed" data-v="${Number(row.id)}">Mark played</button>` : ""}
    ${staff || row.user_id === me?.id ? `<button class="btn sm danger" type="button" data-act="rdel" data-v="${Number(row.id)}">Remove</button>` : ""}
  </div>`).join("");
}

async function requestSync() {
  const box = document.getElementById("req-list");
  if (!box || !SB || document.hidden) return;
  const since = new Date(Date.now() - 12 * 3600 * 1000).toISOString();
  const { data, error } = await SB.from("song_requests").select("*").gte("created_at", since).order("played").order("id").limit(50);
  if (error) return void (box.textContent = "Song requests are not available yet.");
  requests = data;
  const html = requestList();
  if (box.innerHTML !== html) box.innerHTML = html;
}

function requestCard(live) {
  const form = !live
    ? '<p class="muted small">Requests open when a DJ is live.</p>'
    : !me || accountBlocked(me)
      ? '<p class="muted small">Log in to request a song.</p><div class="row"><button class="btn primary" type="button" data-act="login">Log in</button></div>'
      : `<form class="form" data-form="request" novalidate>
          <div class="field"><label for="rq-s">Song and artist</label><input id="rq-s" name="song" maxlength="100"></div>
          <div class="field"><label for="rq-n">Message (optional)</label><input id="rq-n" name="note" maxlength="120"></div>
          <div class="err" id="rqerr" role="alert"></div>
          <div class="row"><button class="btn primary" type="submit">Send request</button></div>
        </form>`;
  return `<div class="card"><span class="eyebrow">Song requests</span><h3 style="margin:8px 0">Request a song</h3>${form}<div id="req-list" style="margin-top:14px">${requestList()}</div></div>`;
}

function vLive() {
  const live = !!S.station?.live;
  const air = onAir();
  const staff = !!me && !accountBlocked(me) && ["dj", "admin", "developer"].includes(me.role);
  const canEnd = live && staff && (S.station.liveBy === me.name || isAdmin(me));
  return `<main>
    <header class="page-head"><div><span class="eyebrow">${air.state}</span><h1>${live ? "Live <em class=\"serif\" style=\"color:var(--accent)\">ngayon</em>." : "Walang live ngayon."}</h1><p class="lead">${esc(live ? `${air.title} · ${air.sub}` : "Balik ka mamaya, or check the schedule.")}</p></div></header>
    <section class="sec stack">
      <div class="card">
        <span class="eyebrow">Listen</span>
        <div class="onair-actions" style="margin-top:10px">
          <button class="pbtn-lg" type="button" data-act="play-big" aria-label="${playing ? "Pause" : "Play"}"><span data-play-icon>${playing ? ICONS.pause : ICONS.play}</span></button>
          <div><b data-play-state>${playing ? "You are tuned in" : "Press play to listen"}</b></div>
        </div>
      </div>
      <div id="chat-slot"></div>
      ${requestCard(live)}
      ${staff ? `<div class="card form">
        <div><span class="eyebrow">DJ booth</span><h3>${live ? "You can manage the broadcast here" : "Go live"}</h3></div>
        ${goLiveForm()}
        ${canEnd ? `<div class="row"><button class="btn on" type="button" data-act="golive">End broadcast</button></div>` : ""}
      </div>` : `<p class="muted small">Are you a DJ? Log in with your DJ account to go live.</p>`}
    </section>
  </main>`;
}

function vContents() {
  const staff = !!me && ["dj", "admin", "developer"].includes(me.role);
  const ready = S.contentsReady !== false;
  const gigs = upcoming().map((event) => ({
    id: `gig-${event.id}`,
    title: event.title,
    kind: "event",
    about: `${fmtDate(event.date)} · ${event.place}${event.about ? ` — ${event.about}` : ""}`,
    url: "",
    thumb: "",
    featured: false,
    href: "events.html"
  }));
  const library = (S.contents || []).slice().sort((a, b) => Number(b.featured) - Number(a.featured) || b.ts - a.ts);
  const pool = library.concat(gigs);
  const filters = [["all", "All"], ["short_film", "Short films"], ["music", "Music"], ["event", "Events"]];
  const shown = contentFilter === "all" ? pool : pool.filter((item) => item.kind === contentFilter);
  const edit = (S.contents || []).find((item) => item.id === contentEdit);
  const form = staff && ready ? `<form class="card form" data-form="content" novalidate>
      <div><span class="eyebrow">Station staff</span><h3>${edit ? "Edit content" : "Add content"}</h3></div>
      <div class="field-row">
        <div class="field"><label for="cnt">Title</label><input type="text" id="cnt" name="title" value="${esc(edit?.title || "")}" maxlength="100" required placeholder="e.g. Kalye Stories — Episode 1"></div>
        <div class="field"><label for="cnk">Type</label><select id="cnk" name="kind">${CONTENT_KINDS.map(([value, label]) => `<option value="${value}" ${edit?.kind === value ? "selected" : ""}>${label}</option>`).join("")}</select></div>
      </div>
      <div class="field-row">
        <div class="field"><label for="cnu">Watch / listen link (optional)</label><input type="url" id="cnu" name="url" value="${esc(edit?.url || "")}" maxlength="300" placeholder="https://youtube.com/watch?v=..."></div>
        <div class="field"><label for="cni">Cover image link (optional)</label><input type="url" id="cni" name="thumb" value="${esc(edit?.thumb || "")}" maxlength="300" placeholder="https://... (YouTube links get one automatically)"></div>
      </div>
      <div class="field"><label for="cna">Short description (optional)</label><textarea id="cna" name="about" maxlength="280" rows="3">${esc(edit?.about || "")}</textarea></div>
      ${isAdmin(me) ? '<label class="check"><input type="checkbox" name="featured" value="1" ${edit?.featured ? "checked" : ""}> Feature this on top</label>' : ""}
      <div class="err" id="cterr" role="alert"></div>
      <div class="row"><button class="btn primary" type="submit">${edit ? "Save changes" : "Publish"}</button>${edit ? '<button class="btn" type="button" data-act="cedit" data-v="">Cancel</button>' : ""}</div>
    </form>` : "";
  const empty = !ready
    ? `<div class="empty"><h3>Contents are not set up yet</h3><p>${isAdmin(me) ? "Run the updated schema.sql once in the Supabase SQL Editor, then reload." : "Check back soon."}</p></div>`
    : `<div class="empty"><h3>Wala pang content dito</h3><p>${staff ? "Use the form to publish the first short film, track, or event." : "Short films, music, and events from the station will show up here."}</p></div>`;
  return `<main>
    <section class="banner-band first">
      <img class="banner-img" src="assets/kalye-banner.webp" alt="Kalye at Kultura Production. Respeto sa kalye. Pagmamahal sa kultura. Short films, music, events.">
    </section>
    <header class="page-head">
      <div>
        <span class="eyebrow">Contents</span>
        <h1>Short films, music &amp; <em class="serif" style="color:var(--accent)">events</em>.</h1>
        <p class="lead">Ang mga gawa ng kalye at kultura: panoorin, pakinggan, at sumama.</p>
      </div>
    </header>
    ${bandChart()}
    <section class="sec" aria-label="Contents">
      <div class="row wrap2 content-filters">
        ${filters.map(([key, label]) => `<button class="btn sm ${contentFilter === key ? "on" : ""}" type="button" data-act="cfilter" data-v="${key}">${label}</button>`).join("")}
        <span class="pill">${shown.length} item${shown.length === 1 ? "" : "s"}</span>
      </div>
      <div class="contents-grid">${shown.length ? shown.map(contentCard).join("") : empty}</div>
    </section>
    ${form ? `<section class="sec">${form}</section>` : ""}
  </main>`;
}

function vPartners() {
  const partners = (S.partners || []);
  const manage = me && isAdmin(me);
  const featuredCount = partners.filter((partner) => partner.featured).length;
  const list = partners.length
    ? `<section aria-label="Station partners">
        <div class="sec-h">
          <div><span class="eyebrow">Our partners</span><h2>Mga katuwang ng istasyon</h2></div>
          <div class="row wrap2"><span class="pill">${partners.length} partner${partners.length === 1 ? "" : "s"}</span>${featuredCount ? `<span class="pill sun">${featuredCount} featured</span>` : ""}</div>
        </div>
        <div class="partners-grid">${partners.map(partnerCard).join("")}</div>
      </section>`
    : `<div class="empty partner-empty">
        <span class="eyebrow" style="margin-bottom:10px">Partners</span>
        <h3>Wala pang partner na nakalista</h3>
        <p>We are still gathering the first batch of partners for the station. If you would like to work with Kalye at Kultura, reach out through the tambayan.</p>
        <div class="row wrap2" style="justify-content:center;margin-top:16px">
          ${manage ? `<a class="btn primary" href="admin.html?tab=partners">Add the first partner ${ICONS.arrow}</a>` : `<a class="btn primary" href="#become-partner">Become a partner ${ICONS.arrow}</a>`}
        </div>
      </div>`;
  return `<main>
    <header class="page-head">
      <div>
        <span class="eyebrow">Mga katuwang</span>
        <h1>Kasama namin sa <em class="serif" style="color:var(--accent)">kalye</em>.</h1>
        <p class="lead">Ang mga organisasyon, venue, media, at sponsor na tumutulong sa Kalye at Kultura Radyo na panatilihing buhay ang tunog at kultura ng komunidad.</p>
      </div>
      <div class="actions">
        ${manage ? `<a class="btn primary" href="admin.html?tab=partners">Manage partners ${ICONS.arrow}</a>` : `<a class="btn" href="#become-partner">Become a partner ${ICONS.arrow}</a>`}
      </div>
    </header>
    ${list}
    <section class="sec" id="become-partner">
      <div class="card pad-lg partner-cta">
        <div class="stack" style="gap:10px;max-width:60ch">
          <div><span class="eyebrow">Makipag-partner</span><h2>Gusto mo bang maging katuwang?</h2></div>
          <p class="muted">Whether you run a venue, a band, a school org, or a local business, there is a place for you here. Partner through gigs, radio segments, community events, and station projects.</p>
        </div>
        <div class="row wrap2">
          ${me
            ? `<a class="btn primary" href="community.html">Open the tambayan ${ICONS.arrow}</a>`
            : `<button class="btn primary" type="button" data-act="signup">Create an account ${ICONS.arrow}</button><a class="btn" href="community.html">Visit the tambayan</a>`}
        </div>
      </div>
    </section>
  </main>`;
}

const ABOUT_DEFAULT = "Nagsimula kami sa pag-oorganisa ng mga music gig at community events. Sa paglipas ng panahon, pinalawak namin ang aming mga proyekto tungo sa paggawa ng short films at iba pang creative productions.\n\nBagama't nagsisimula pa lamang kami sa larangan ng film production, patuloy kaming natututo, lumilikha at naghahanap ng mga oportunidad upang maipakita ang talento ng mga independent artists at creatives.\n\nAng radyo at ang community page ay bahagi ng parehong hangarin: bigyan ng espasyo ang mga eksenang madalas hindi naririnig.";

function vAbout() {
  return `<main>
    <header class="page-head">
      <div>
        <span class="eyebrow">Tungkol sa amin</span>
        <h1>Isang kultura,<br>maraming <em class="serif" style="color:var(--accent)">kalye</em>.</h1>
        <p class="lead">Ang Kalye at Kultura Production ay isang independent creative production na nagsimula sa Taguig City, binuo mula sa pagmamahal sa musika, sining, pelikula, at kultura ng komunidad.</p>
      </div>
    </header>
    <section class="card pad-lg" style="background:linear-gradient(135deg,var(--dark),var(--dark-2));color:var(--dark-fg);border-color:rgba(255,255,255,.1)">
      <span class="eyebrow" style="color:var(--sun)">Aming layunin</span>
      <p class="serif" style="font-size:clamp(1.7rem,4vw,3rem);line-height:1.18;max-width:26ch;color:var(--dark-fg)">Bawat lugar ay may sariling kultura, talento at kuwentong dapat marinig at makita.</p>
      <p class="muted" style="margin-top:18px;max-width:62ch">Layunin naming makapag-organisa ng mga event sa iba't ibang lugar at komunidad upang magkaroon ng pagkakataong magkakilala, magtulungan at magpalitan ng ideya ang mga taong kabilang sa iba't ibang eksena.</p>
    </section>
    <section class="sec cols">
      <div class="stack">
        <div><span class="eyebrow">The story</span><h2>Mula sa isang gig</h2></div>
        ${siteText("about", ABOUT_DEFAULT).split(/\n\s*\n/).map((text) => `<p class="lead">${esc(text)}</p>`).join("")}
      </div>
      <aside class="stack">
        <div class="card">
          <div class="row"><span class="group-icon">${ICONS.radio}</span><div class="grow"><span class="eyebrow" style="margin:0">Musika</span><h3>Mga music gig</h3></div></div>
          <p class="muted small" style="margin-top:10px">Dito kami nagsimula. Mga gig para sa mga banda at solo artists sa iba't ibang eksena.</p>
          <a class="section-link" href="events.html" style="margin-top:12px">Tingnan ang mga event ${ICONS.arrow}</a>
        </div>
        <div class="card">
          <div class="row"><span class="group-icon">${ICONS.users}</span><div class="grow"><span class="eyebrow" style="margin:0">Komunidad</span><h3>Community events</h3></div></div>
          <p class="muted small" style="margin-top:10px">Mga pagtitipon sa iba't ibang lugar para magkakilala, magtulungan at magpalitan ng ideya.</p>
          <a class="section-link" href="community.html" style="margin-top:12px">Pumunta sa community ${ICONS.arrow}</a>
        </div>
        <div class="card">
          <div class="row"><span class="group-icon">${ICONS.film}</span><div class="grow"><span class="eyebrow" style="margin:0">Pelikula</span><h3>Short films</h3></div></div>
          <p class="muted small" style="margin-top:10px">Ang bago naming larangan. Patuloy kaming natututo at lumilikha kasama ang mga independent creatives.</p>
        </div>
      </aside>
    </section>
    <section class="sec">
      <div class="sec-h"><div><span class="eyebrow">How we grow</span><h2>Tatlong yugto, isang komunidad</h2></div></div>
      <div class="grid">
        <div class="card"><span class="eyebrow">01 · Simula</span><h3>Isang maliit na gig</h3><p class="muted small" style="margin-top:8px">Nabuo ang komunidad ng mga musikero, gig goer, at volunteers na gustong magpatuloy.</p></div>
        <div class="card"><span class="eyebrow">02 · Paglago</span><h3>Tuloy-tuloy na events</h3><p class="muted small" style="margin-top:8px">Naging regular ang gigs, radio shows, at community groups sa iba't ibang eksena.</p></div>
        <div class="card"><span class="eyebrow">03 · Bagong larangan</span><h3>Pelikula at collaborations</h3><p class="muted small" style="margin-top:8px">Pumasok kami sa short films at creative productions, kasama ang mga bagong collaborator.</p></div>
      </div>
    </section>
    <section class="sec card pad-lg" style="display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap">
      <div><span class="eyebrow">Sumali sa amin</span><h2 style="font-size:clamp(1.8rem,3.5vw,2.7rem)">May kuwento ka? May gig ka?</h2><p class="muted" style="margin-top:6px">The tambayan is open. Create an account, post your work, and tune in.</p></div>
      <div class="row wrap2">${me ? `<a class="btn primary" href="community.html">Open community ${ICONS.arrow}</a>` : `<button class="btn primary" type="button" data-act="signup">Create account ${ICONS.arrow}</button>`}<button class="btn" type="button" data-act="play-big"><span data-play-icon>${playing ? ICONS.pause : ICONS.play}</span><span data-play-label>${playing ? "Pause stream" : "Listen live"}</span></button></div>
    </section>
  </main>`;
}

function goLiveForm() {
  const voice = `<div class="row wrap2">
    ${voiceMic
      ? `<button class="btn" type="button" data-act="vmute">${voiceMic.getAudioTracks()[0].enabled ? "Mute mic" : "Unmute mic"}</button><span class="pill accent">Mic is live · <span id="v-count">${voicePeers.size}</span> listening</span>`
      : `<button class="btn primary" type="button" data-act="vstart">Go live with voice</button>`}
  </div>
  <p class="hint">Voice only, straight from your mic. Stay on this page while talking; open other pages in a new tab. Up to ${VOICE_MAX} listeners.</p>`;
  return `${voice}<form class="form" data-form="golive" novalidate>
    <div class="field"><label for="gl">YouTube live link (optional)</label><input type="url" id="gl" name="url" value="${esc(voiceLive() ? "" : S.station.liveUrl)}" placeholder="https://youtube.com/live/..."></div>
    <div class="err" id="glerr" role="alert"></div>
    <div class="row"><button class="btn primary" type="submit">${S.station.live ? "Update link" : "Go live"}</button></div>
  </form>`;
}

function vProfile(user) {
  if (!user && !me) {
    return `<main><div class="empty" style="margin-top:48px"><h3>Log in to see your profile</h3><p>Your profile keeps your posts, groups, and events in one place.</p><div class="row wrap2" style="justify-content:center;margin-top:16px"><button class="btn primary" type="button" data-act="login">Log in</button><button class="btn" type="button" data-act="signup">Create account</button></div></div></main>`;
  }
  if (!user) {
    return `<main><div class="empty" style="margin-top:48px"><h3>Profile not found</h3><p>That profile does not exist or was removed.</p><a class="btn primary" href="community.html" style="margin-top:14px">Back to community</a></div></main>`;
  }
  const own = me && me.id === user.id;
  const color = /^#[0-9a-f]{6}$/i.test(user.color || "") ? user.color : "#df3f2a";
  const posts = S.posts.filter((post) => post.by === user.id && !post.hidden).sort((a, b) => b.ts - a.ts);
  const groups = S.groups.filter((group) => group.members.includes(user.id));
  const going = S.events.filter((event) => event.going.includes(user.id)).sort((a, b) => a.date.localeCompare(b.date));
  const coverUrl = safeImageUrl(user.cover);
  const coverStyle = coverUrl
    ? `background-image:linear-gradient(180deg,rgba(21,18,14,.06),rgba(21,18,14,.44)),url('${esc(cssUrl(coverUrl))}')`
    : `background:linear-gradient(125deg,${color},#171410)`;
  const linkItems = String(user.links || "").split(/[\n,]+/).map((item) => item.trim()).filter(Boolean);
  const joined = Number.isFinite(user.joined)
    ? new Date(user.joined).toLocaleDateString("en-PH", { month: "short", year: "numeric" })
    : "—";
  const liveMine = S.station?.live && (S.station.liveBy === me?.name || isAdmin(me));
  return `<main class="stack" style="gap:22px">
    <div class="prof">
      <div class="cover" style="${coverStyle}"></div>
      <div class="prof-b">
        <div class="prof-top">
          ${av(user, 104)}
          <div class="grow">
            <div class="row wrap2"><h2>${esc(user.name)}</h2>${roleTag(user)}</div>
            <div class="prof-handle">@${esc(user.handle || user.id)}${user.loc ? ` · ${esc(user.loc)}` : ""}</div>
          </div>
          <div class="prof-actions">
            ${own ? `<button class="btn" type="button" data-act="editprof">${editing ? "Cancel" : "Edit profile"}</button>` : ""}
            <button class="btn" type="button" data-act="share">${ICONS.share}<span>Share</span></button>
          </div>
        </div>
        <p class="prof-bio">${user.bio ? esc(user.bio) : '<span class="muted">No bio yet.</span>'}</p>
        ${linkItems.length ? `<div class="profile-links">${linkItems.map((item) => {
          if (/^https?:\/\//i.test(item)) {
            const label = item.replace(/^https?:\/\//i, "").replace(/\/$/, "");
            return `<a href="${esc(item)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
          }
          return `<span class="pill">${esc(item)}</span>`;
        }).join("")}</div>` : ""}
        <div class="stats">
          <div><b>${posts.length}</b><span>Posts</span></div>
          <div><b>${groups.length}</b><span>Groups</span></div>
          <div><b>${going.length}</b><span>Going to</span></div>
          <div><b>${esc(joined)}</b><span>Joined</span></div>
        </div>
      </div>
    </div>
    ${own && editing ? `<form class="card form" data-form="profile" novalidate>
      <div class="row wrap2" style="justify-content:space-between"><h3>Edit profile</h3><span class="label">Public profile</span></div>
      <div class="field-row">
        <div class="field"><label for="pn">Display name</label><input type="text" id="pn" name="name" value="${esc(user.name)}" maxlength="40" required></div>
        <div class="field"><label for="pl">Location</label><input type="text" id="pl" name="loc" value="${esc(user.loc)}" maxlength="60" placeholder="Taguig City"></div>
      </div>
      <div class="field"><label for="pb">Bio</label><textarea id="pb" name="bio" maxlength="240" placeholder="Tell the community about your work, your band, or your scene.">${esc(user.bio)}</textarea></div>
      <div class="field"><label for="pk">Links or socials</label><input type="text" id="pk" name="links" value="${esc(user.links)}" maxlength="160" placeholder="bandcamp.com/yourband, facebook.com/yourpage"></div>
      <div class="field-row">
        <div class="field"><label for="pa">Profile picture</label><input type="file" id="pa" name="avatar" accept="image/*"></div>
        <div class="field"><label for="pc">Cover photo</label><input type="file" id="pc" name="cover" accept="image/*"></div>
      </div>
      <div class="row"><span class="grow"></span><button class="btn primary" type="submit">Save changes</button></div>
    </form>` : ""}
    ${own && me && (me.role === "dj" || isAdmin(me)) ? `<div class="card dj-card">
      <div class="row wrap2">
        <div class="grow"><span class="eyebrow" style="color:var(--sun)">DJ booth</span><h3>Go live</h3><p class="muted" style="margin-top:4px">Talk live with your mic, or paste a YouTube live link.</p></div>
        ${liveMine ? `<button class="btn on" type="button" data-act="golive">End broadcast</button>` : ""}
      </div>
      ${goLiveForm()}
    </div>` : ""}
    <div class="cols">
      <div class="stack">
        <div class="sec-h" style="margin-bottom:0"><div><span class="eyebrow">Activity</span><h2>Posts</h2></div></div>
        ${posts.length ? posts.map(postHTML).join("") : `<div class="empty"><h3>Wala pang post</h3><p>${own ? "Share your first update on the community page." : "This member has not posted yet."}</p>${own ? `<a class="btn primary" href="community.html" style="margin-top:14px">Write a post</a>` : ""}</div>`}
      </div>
      <aside class="stack">
        <div class="card">
          <div class="row"><h3 class="grow">Groups</h3><span class="pill">${groups.length}</span></div>
          <div class="stack" style="gap:10px;margin-top:12px">
            ${groups.map((group) => `<div class="row"><span class="grow"><a class="group-link" href="community.html?group=${encodeURIComponent(group.id)}">${esc(group.name)}</a></span><span class="pill">${group.base + group.members.length}</span></div>`).join("") || '<p class="muted small">No groups yet.</p>'}
          </div>
          <a class="section-link" href="community.html" style="margin-top:14px">Find a group ${ICONS.arrow}</a>
        </div>
        <div class="card">
          <div class="row"><h3 class="grow">Going to</h3><span class="pill">${going.length}</span></div>
          <div class="stack" style="gap:10px;margin-top:12px">
            ${going.slice(0, 5).map((event) => `<div class="row"><span class="grow"><b style="font-size:13px">${esc(event.title)}</b><span class="muted small" style="display:block">${fmtDate(event.date)}</span></span></div>`).join("") || '<p class="muted small">No events yet.</p>'}
          </div>
          <a class="section-link" href="events.html" style="margin-top:14px">Browse events ${ICONS.arrow}</a>
        </div>
      </aside>
    </div>
  </main>`;
}

function vLocked() {
  const adminView = me && isAdmin(me);
  const expires = systemExpiresAt();
  return `<main class="locked">
    <div class="locked-card">
      <span class="eyebrow">Station paused</span>
      <h1>Naka-pause muna ang istasyon.</h1>
      <p class="lead">The Kalye at Kultura system has reached the end of its access term. The site and the radio player are paused until the developer reactivates the system.</p>
      ${adminView ? `<div class="locked-info">
        <div><span class="label">Days left</span><b>0 days</b></div>
        <div><span class="label">Term ended</span><b>${esc(fmtDateTime(expires))}</b></div>
      </div>
      <p class="hint">Only the developer account can reactivate the system. Sign out, log in as the developer, open the Developer tab in the control room, and press the reactivate button.</p>` : `<p class="hint">Only the developer can reactivate the system. Please check back soon.</p>`}
      <div class="row wrap2" style="margin-top:18px">
        ${me
          ? `<button class="btn primary" type="button" data-act="logout">Sign out${adminView ? " &amp; switch account" : ""}</button>`
          : `<button class="btn primary" type="button" data-act="login">Log in</button>`}
        <a class="btn" href="index.html">Refresh</a>
      </div>
    </div>
  </main>`;
}

function devBanner() {
  return `<div class="dev-alert" role="alert">
    <div class="dev-alert-in">
      <div class="grow"><b>System paused.</b> <span>The access term ended ${esc(fmtDateTime(systemExpiresAt()))} (0 days left). Members and admins are locked out and the radio is stopped until you reactivate it.</span></div>
      <button class="btn sm primary" type="button" data-act="devpanel">Open Developer panel</button>
    </div>
  </div>`;
}

function vAdmin() {
  if (!isAdmin(me)) {
    return `<main><div class="empty" style="margin-top:48px"><h3>Admins only</h3><p>The control room is available to station admins and the developer. Log in with an admin account to continue.</p><a class="btn primary" href="index.html" style="margin-top:14px">Back to the station</a></div></main>`;
  }
  const station = S.station || emptyState().station;
  const queue = S.posts.filter((post) => post.reports.length);
  const partnerTotal = (S.partners || []).length;
  const dev = isDev(me);
  const tabs = [
    ["analytics", "Analytics"],
    ["stream", "Radio stream"],
    ["site", "Site content"],
    ["help", "How to edit"],
    ["mod", `Moderation${queue.length ? ` (${queue.length})` : ""}`],
    ["partners", `Partners${partnerTotal ? ` (${partnerTotal})` : ""}`],
    ["users", "Users"],
    ["safety", "Spam controls"]
  ];
  if (dev) tabs.push(["developer", "Developer"]);
  if (!tabs.some(([key]) => key === adminTab)) adminTab = "analytics";
  let body = "";
  if (adminTab === "analytics") {
    body = vAnalytics();
  }
  if (adminTab === "stream") {
    body = `<div class="card stack">
      <div class="row wrap2"><div class="grow"><span class="eyebrow">Broadcast</span><h3>Stream status</h3></div><span class="pill ${station.live ? "accent" : "good"}">${station.live ? `Live: ${esc(station.liveBy)}` : "Off air"}</span></div>
      ${goLiveForm()}
      ${station.live ? `<div class="row"><button class="btn on" type="button" data-act="golive">End live broadcast</button></div>` : ""}
      <form class="form" data-form="station">
        <div class="field"><label for="sm">24/7 stream URL (optional: Zeno.FM, Icecast, AzuraCast)</label><input type="text" id="sm" name="mount" value="${esc(station.mount)}" placeholder="https://..."></div>
        <div class="row"><button class="btn primary" type="submit">Save stream URL</button></div>
      </form>
      <p class="hint">When you are live with a YouTube link, listeners get the YouTube player. Otherwise they get the stream URL, if set.</p>
    </div>`;
  }
  if (adminTab === "mod") {
    body = `<div class="stack">${queue.map((post) => {
      const user = U(post.by);
      return `<div class="card stack">
        <div class="row wrap2"><b class="grow">${user ? esc(user.name) : "Unknown member"}</b><span class="pill bad">${post.reports.length} report${post.reports.length > 1 ? "s" : ""}</span></div>
        <p class="post-b">${esc(post.text)}</p>
        <div class="muted small">${post.reports.map((report) => `${esc(report.reason)} by ${esc(U(report.by)?.name || "member")}`).join(" · ")}</div>
        <div class="row wrap2">
          <button class="btn sm danger" type="button" data-act="modremove" data-v="${post.id}">Remove post</button>
          <button class="btn sm" type="button" data-act="modclear" data-v="${post.id}">Dismiss reports</button>
          ${user && user.role === "member" ? `<button class="btn sm danger" type="button" data-act="ban" data-v="${user.id}">Suspend author</button>` : ""}
        </div>
      </div>`;
    }).join("") || '<div class="empty"><h3>Queue is clear</h3><p>Posts with two or more reports are hidden from members until reviewed.</p></div>'}</div>`;
  }
  if (adminTab === "users") {
    const roles = dev ? ["member", "dj", "admin", "developer"] : ["member", "dj", "admin"];
    body = `<div class="tbl"><table>
      <thead><tr><th>User</th><th>Handle</th><th>Role</th><th>Status</th><th></th></tr></thead>
      <tbody>${S.users.map((user) => {
        const self = user.id === me.id;
        const protectedDev = user.role === "developer" && !dev;
        const lockedRole = self || protectedDev;
        const roleCell = lockedRole
          ? `${roleTag(user) || '<span class="pill">Member</span>'}`
          : `<select data-act="role" data-v="${user.id}" aria-label="Role for ${esc(user.name)}">${roles.map((role) => `<option value="${role}" ${user.role === role ? "selected" : ""}>${roleLabel(role)}</option>`).join("")}</select>`;
        return `<tr>
        <td><div class="row">${av(user, 30)}<span>${esc(user.name)}${self ? ' <span class="muted small">(you)</span>' : ""}</span></div></td>
        <td class="muted">@${esc(user.handle || user.id)}</td>
        <td>${roleCell}</td>
        <td><span class="pill ${userStateLabel(user) === "active" ? "good" : "bad"}">${esc(userStateLabel(user))}</span>${kickedNow(user) ? `<div class="muted small">until ${esc(new Date(user.kickedUntil).toLocaleString())}</div>` : ""}</td>
        <td>${self || protectedDev ? "" : `<div class="row wrap2 user-actions">${userActions(user)}</div>`}</td>
      </tr>`;
      }).join("")}</tbody>
    </table></div>
    <p class="hint">${dev ? "As the developer you can assign roles including developer and manage every account except your own." : "Admins can manage members, DJs, and other admins. Developer accounts and the developer role can only be managed by a developer."}</p>`;
  }
  if (adminTab === "safety") {
    body = `<div class="card stack">
      <div class="switch"><div><b>Spam filter</b><div class="muted">Rejects posts that match the blocked words.</div></div><button class="tg" type="button" role="switch" data-act="tg" data-v="spam" aria-checked="${station.spam}" aria-label="Spam filter"></button></div>
      <div class="switch"><div><b>Block links from new members</b><div class="muted">Members cannot post links in their first posts.</div></div><button class="tg" type="button" role="switch" data-act="tg" data-v="links" aria-checked="${station.links}" aria-label="Block links"></button></div>
      <div class="switch"><div><b>Sign-up check</b><div class="muted">Asks a simple question when someone registers.</div></div><button class="tg" type="button" role="switch" data-act="tg" data-v="captcha" aria-checked="${station.captcha}" aria-label="Sign-up check"></button></div>
      <form class="form" data-form="words">
        <div class="field"><label for="bw">Blocked words and phrases (one per line)</label><textarea id="bw" name="words">${esc(station.words)}</textarea></div>
        <button class="btn primary" type="submit">Save list</button>
      </form>
      <p class="hint">Rate limit: more than 3 posts in one minute is rejected for every member. The spam rules are enforced in the database, not just the browser.</p>
    </div>`;
  }
  if (adminTab === "help") {
    const guide = [
      ["Home text, About and schedule", "Open Site content, type your changes, then press Save content. Schedule lines look like: 18-21 | Show title | Host | Description."],
      ["Schedule", "Open the Schedule page, pick a day, then add, edit or delete shows."],
      ["Band list", "Open the Bands page to add, edit or delete bands. To add a picture, press Edit, choose a file under Band photo, then Save changes."],
      ["Band chart", "Open Site content and type one band per line, best first: Band | Song | link. Saving a new order shows which bands moved up or down."],
      ["Partners and their links", "Open Partners. Press Edit on a partner to change the name, description, link or logo, or use the form to add one. Links start with https://."],
      ["Contents (mixes, videos, posts)", "Open the Contents page. Use Add content, or press Edit or Delete on an item."],
      ["Events", "Open the Events page to add or delete events. To change one, delete it and add it again."],
      ["Users", "Open Users. Kick removes someone for a set time. Suspend blocks the account until you press Restore. Ban is permanent until you press Unban."],
      ["Going live", "Open the Live page or Radio stream. Press Go live with voice, or paste a YouTube live link. Press End broadcast when done."],
      ["Song requests", "Listeners send requests on the Live page. DJs and admins can mark them played or remove them."],
      ["Live comments", "Comments show on the Live page while the station is live, and behind the Live comments button on other pages. Admins and DJs can delete any message with the × button."]
    ];
    body = `<div class="card"><span class="eyebrow">Guide</span><h3>How to edit the site</h3>${guide.map(([title, text]) => `<h4 style="margin:16px 0 4px">${title}</h4><p class="muted small">${text}</p>`).join("")}</div>`;
  }
  if (adminTab === "site") {
    const site = station.site || {};
    const area = (name, label, value, hint) => `<div class="field"><label for="st-${name}">${label}</label><textarea id="st-${name}" name="${name}" rows="5" placeholder="${esc(hint)}">${esc(value || "")}</textarea></div>`;
    const sched = site.schedule || {};
    const example = "18-21 | Show title | Host | Short description";
    body = `<form class="card form" data-form="site">
      <div><span class="eyebrow">Website text</span><h3>Site content</h3><p class="muted small">Leave a text field blank to use the original wording.</p></div>
      <div class="field"><label for="st-head">Home headline</label><input type="text" id="st-head" name="headline" maxlength="120" value="${esc(site.headline || "")}"></div>
      ${area("lead", "Home intro", site.lead, "")}
      ${area("about", "About story (blank line between paragraphs)", siteText("about", ABOUT_DEFAULT), "")}
      <p class="hint">Schedule: one show per line as start-end | title | host | description, in 24-hour time.</p>
      ${area("wk", "Monday to Friday", sched.wk, example)}
      ${area("sat", "Saturday", sched.sat, example)}
      ${area("sun", "Sunday", sched.sun, example)}
      ${area("chart", "Band chart (top 10, best first)", site.chart, "Band name | Song title | https://link")}
      <div class="row"><button class="btn primary" type="submit">Save content</button></div>
    </form>`;
  }
  if (adminTab === "partners") {
    body = adminPartners();
  }
  if (adminTab === "developer") {
    body = vDeveloper();
  }
  return `<main class="stack" style="gap:22px">
    <header class="page-head" style="margin-bottom:0">
      <div><span class="eyebrow">${dev ? "Developer console" : "Station admin"}</span><h1>Control room</h1><p class="lead">${dev ? "See how the station is doing, manage the community, and control how long the system stays active." : "See how the station is doing, then manage the stream, moderation queue, members, and safety rules."}</p></div>
      <div class="actions"><a class="btn" href="index.html">View station ${ICONS.arrow}</a></div>
    </header>
    <div class="tiles">
      <div class="tile"><span class="label">Members</span><b>${S.users.length}</b></div>
      <div class="tile sun"><span class="label">Posts</span><b>${S.posts.length}</b></div>
      <div class="tile ${queue.length ? "good" : ""}"><span class="label">Open reports</span><b style="color:${queue.length ? "var(--bad)" : "inherit"}">${queue.length}</b></div>
      <div class="tile"><span class="label">Events</span><b>${S.events.length}</b></div>
    </div>
    ${systemPanel()}
    <div class="days admin-tabs" role="tablist" aria-label="Control room sections">${tabs.map(([key, label]) => `<button class="btn sm ${adminTab === key ? "on" : ""}" type="button" role="tab" aria-selected="${adminTab === key}" data-act="atab" data-v="${key}">${label}</button>`).join("")}</div>
    ${body}
  </main>`;
}

function systemPanel() {
  const station = S.station || emptyState().station;
  const dev = isDev(me);
  const expired = systemExpired();
  const expires = systemExpiresAt();
  const days = systemDaysLeft();
  const unit = station.accessUnit === "days" ? "days" : "months";
  const max = accessTermMax(unit);
  const amount = Math.min(max, Math.max(1, Math.round(Number(station.accessAmount)) || 3));
  const updated = Number(station.accessUpdatedAt) || 0;
  const tone = expired || days <= 7 ? "bad" : days <= 14 ? "sun" : "good";
  const statusPill = expired
    ? '<span class="pill bad">Paused · 0 days left</span>'
    : `<span class="pill ${tone}">Active · ${days} ${days === 1 ? "day" : "days"} left</span>`;
  return `<section class="card stack access-card" aria-label="System access">
    <div class="row wrap2">
      <div class="grow">
        <span class="eyebrow">System access</span>
        <h3>${expired ? (dev ? "System is paused" : "System paused — developer needed") : "System is active"}</h3>
        <p class="muted small" style="margin-top:4px">The station works for a set number of days or months. When the term ends, every page locks and the radio pauses until the developer reactivates it.</p>
      </div>
      ${statusPill}
    </div>
    <div class="access-grid">
      <div><span class="label">Term length</span><b id="access-term">${termLabel(amount, unit)}</b></div>
      <div><span class="label">Days left</span><b>${days === null ? "—" : days}</b></div>
      <div><span class="label">${expired ? "Expired on" : "Expires on"}</span><b>${expires ? esc(fmtDateTime(expires)) : "Not set"}</b></div>
      <div><span class="label">Last updated</span><b>${updated ? esc(fmtDateTime(updated)) : "—"}</b></div>
    </div>
    ${dev ? `<form class="form access-form" data-form="access" novalidate>
      <div class="access-row">
        <div class="field grow">
          <label for="am">How long should the system work?</label>
          <input type="number" id="am" name="amount" min="1" max="${max}" step="1" value="${amount}" inputmode="numeric" required>
        </div>
        <div class="field access-unit-field">
          <label for="au">Unit</label>
          <select id="au" name="unit" aria-label="Access term unit">
            <option value="days" ${unit === "days" ? "selected" : ""}>Days</option>
            <option value="months" ${unit === "months" ? "selected" : ""}>Months</option>
          </select>
        </div>
        <button class="btn primary" type="submit">${expired ? "Reactivate system" : "Restart access term"}</button>
      </div>
      <span class="field-note" id="am-note">${accessTermNote(unit)}</span>
      <div class="err" id="aerr" role="alert"></div>
    </form>
    <p class="hint">${expired ? "Only you can see this button. Pressing it starts a fresh term from today and unlocks the station for everyone." : "Pressing the button restarts the term from today. Only the developer account can see or use these controls."}</p>` : `<p class="hint">Only the developer account can change the term or reactivate the system. Remaining days are shown only to admins and the developer.</p>`}
  </section>`;
}

function vDeveloper() {
  return `<div class="stack">
    <div class="card stack">
      <div class="row wrap2">
        <div class="grow"><span class="eyebrow">Developer account</span><h3>${esc(me.name)}</h3></div>
        <span class="pill role-dev">Developer</span>
      </div>
      <div class="access-grid">
        <div><span class="label">Handle</span><b>@${esc(me.handle || me.id)}</b></div>
        <div><span class="label">Role</span><b>developer</b></div>
        <div><span class="label">Data mode</span><b>Supabase (live)</b></div>
        <div><span class="label">Data store</span><b>Supabase project</b></div>
      </div>
      <p class="hint">The developer role can do everything an admin can do, plus set the access term. Only the developer can see the reactivation button. Admins and the developer can see the remaining days; members and guests cannot.</p>
    </div>
    <div class="card stack">
      <div><span class="eyebrow">Access &amp; security</span><h3>How the time limit is enforced</h3></div>
      <div class="stack" style="gap:10px">
        <p class="small muted"><b>1.</b> The single <code>station</code> row stores <code>access_expires_at</code>, <code>access_amount</code>, <code>access_unit</code> (<code>days</code> or <code>months</code>), and <code>access_updated_at</code>.</p>
        <p class="small muted"><b>2.</b> The Supabase RPC <code>set_access_term(p_amount, p_unit)</code> is developer-only, restarts the term from <code>now()</code>, and accepts 1–365 days or 1–60 months.</p>
        <p class="small muted"><b>3.</b> Row Level Security blocks writes while the term is expired using <code>public.system_active()</code>; the browser also locks every page for non-developers.</p>
        <p class="small muted"><b>4.</b> When the term ends the station pauses for members, guests, and admins. The developer still sees the site with a reactivation alert until they press the button.</p>
      </div>
    </div>
    <div class="card stack">
      <div><span class="eyebrow">Supabase</span><h3>Promote a developer account</h3></div>
      <p class="muted small">Run the updated <code>schema.sql</code> once, then promote your auth user in the SQL Editor:</p>
      <pre class="code-block">update public.profiles
set role = 'developer'
where id = '${esc(me.id)}';</pre>
      <p class="hint">Non-developers cannot assign the developer role or edit developer accounts; database triggers enforce it.</p>
    </div>
  </div>`;
}

function userActions(user) {
  const buttons = [];
  const allowed = canModerateUser(user);
  if (user.status === "banned") {
    if (allowed) buttons.push(`<button class="btn sm" type="button" data-act="unban" data-v="${user.id}">Unban</button>`);
    return buttons.join("");
  }
  if (allowed) {
    if (kickedNow(user)) buttons.push(`<button class="btn sm" type="button" data-act="unkick" data-v="${user.id}">Lift kick</button>`);
    else if (user.status === "active") buttons.push(`<button class="btn sm danger" type="button" data-act="kick" data-v="${user.id}">Kick</button>`);
    buttons.push(`<button class="btn sm danger" type="button" data-act="banuser" data-v="${user.id}">Ban</button>`);
  }
  if (allowed) buttons.push(`<button class="btn sm ${user.status === "active" ? "danger" : ""}" type="button" data-act="ban" data-v="${user.id}">${user.status === "active" ? "Suspend" : "Restore"}</button>`);
  return buttons.join("");
}

function moderateModal(data) {
  const target = U(data?.id);
  const mode = data?.mode === "ban" ? "ban" : "kick";
  if (!target) return "";
  const title = mode === "ban" ? `Ban ${esc(target.name)}` : `Kick ${esc(target.name)}`;
  const sub = mode === "ban"
    ? "A ban is permanent until an admin lifts it. They are removed from every group, signed out, and their email cannot be used to sign up again."
    : "A kick removes them from every group and signs them out for a set time. They can come back after it ends.";
  return `${authHeader(title, sub)}
    <form class="form" data-form="moderate" novalidate>
      <input type="hidden" name="id" value="${esc(target.id)}">
      <input type="hidden" name="mode" value="${mode}">
      ${mode === "kick" ? `<div class="field"><label for="mkh">Kick for</label><select id="mkh" name="hours"><option value="1">1 hour</option><option value="24" selected>24 hours</option><option value="72">3 days</option><option value="168">7 days</option><option value="720">30 days</option></select></div>` : ""}
      <div class="field"><label for="mkr">Reason (shown to them when they try to log in)</label><textarea id="mkr" name="reason" maxlength="200" rows="3" placeholder="e.g. Spamming links in the tambayan"></textarea></div>
      <div class="err" id="merr" role="alert"></div>
      <div class="row wrap2">
        <button class="btn danger" type="submit">${mode === "ban" ? "Ban user" : "Kick user"}</button>
        <button class="btn" type="button" data-act="close">Cancel</button>
      </div>
    </form>`;
}

function adminPartners() {
  const partners = S.partners || [];
  const ready = S.partnersReady !== false;
  if (!ready) {
    return `<div class="card stack">
      <div><span class="eyebrow">Partners</span><h3>The partners table is not ready</h3></div>
      <p class="muted small">Run the updated <code>schema.sql</code> once in the Supabase SQL Editor. It adds the <code>partners</code> table and the <code>partners</code> storage bucket. Then reload this page.</p>
    </div>`;
  }
  let edit = partnerEdit ? partners.find((partner) => partner.id === partnerEdit) : null;
  if (partnerEdit && !edit) partnerEdit = null;
  const editLogo = edit ? safeImageUrl(edit.logo) : "";
  const form = `<form class="card form partner-form" data-form="partner" novalidate>
    <div class="row wrap2" style="justify-content:space-between">
      <div><span class="eyebrow">${edit ? "Edit partner" : "Add a partner"}</span><h3>${edit ? esc(edit.name) : "New partner"}</h3></div>
      ${edit ? '<span class="pill sun">Editing</span>' : ""}
    </div>
    <input type="hidden" name="id" value="${edit ? esc(edit.id) : ""}">
    <div class="field-row">
      <div class="field"><label for="ptn">Partner name</label><input type="text" id="ptn" name="name" maxlength="80" value="${edit ? esc(edit.name) : ""}" placeholder="e.g. Taguig Artists Collective" required></div>
      <div class="field"><label for="ptk">Partner type</label><select id="ptk" name="kind">${PARTNER_KINDS.map(([value, label]) => `<option value="${value}" ${(edit ? edit.kind : "community") === value ? "selected" : ""}>${label}</option>`).join("")}</select></div>
    </div>
    <div class="field-row">
      <div class="field"><label for="ptu">Website or social link (optional)</label><input type="url" id="ptu" name="url" maxlength="200" value="${edit ? esc(edit.url) : ""}" placeholder="https://example.com"></div>
      <div class="field"><label for="ptl">Logo (optional)</label><input type="file" id="ptl" name="logo" accept="image/png,image/jpeg,image/webp,image/gif"><span class="field-note">PNG, JPG, WebP, or GIF up to 1 MB. Square logos look best.</span></div>
    </div>
    <div class="field"><label for="pta">Short description (optional)</label><textarea id="pta" name="about" maxlength="280" rows="3" placeholder="What they do and how they partner with the station.">${edit ? esc(edit.about) : ""}</textarea></div>
    <div class="row wrap2 partner-form-foot">
      <label class="check"><input type="checkbox" name="featured" value="1" ${edit && edit.featured ? "checked" : ""}> <span>Feature this partner at the top of the partners page</span></label>
      ${edit && editLogo ? `<label class="check"><input type="checkbox" name="removelogo" value="1"> <span>Remove current logo</span></label>` : ""}
    </div>
    ${edit && editLogo ? `<div class="partner-current"><span class="label">Current logo</span><span class="partner-logo has-img sm"><img src="${esc(editLogo)}" alt=""></span></div>` : ""}
    <div class="row wrap2">
      <button class="btn primary" type="submit">${edit ? "Save changes" : "Add partner"}</button>
      ${edit ? '<button class="btn" type="button" data-act="pcancel">Cancel</button>' : ""}
    </div>
    <div class="err" id="pterr" role="alert"></div>
  </form>`;
  const list = partners.length
    ? `<div class="stack" style="gap:12px">
        ${partners.map((partner) => {
          const logo = safeImageUrl(partner.logo);
          const url = safeHttpUrl(partner.url);
          return `<div class="card partner-admin-row${partner.featured ? " featured" : ""}">
            ${logo ? `<span class="partner-logo has-img sm"><img src="${esc(logo)}" alt="" loading="lazy"></span>` : `<span class="partner-logo sm" aria-hidden="true">${esc(partnerInitials(partner.name))}</span>`}
            <div class="grow partner-admin-main">
              <div class="row wrap2"><b>${esc(partner.name)}</b><span class="pill">${esc(partnerKindLabel(partner.kind))}</span>${partner.featured ? '<span class="pill sun">Featured</span>' : ""}</div>
              ${url ? `<a class="small muted partner-admin-url" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(partnerHost(url))}</a>` : ""}
              ${partner.about ? `<p class="muted small partner-admin-about">${esc(partner.about)}</p>` : ""}
            </div>
            <div class="row wrap2 partner-admin-actions">
              <button class="btn sm" type="button" data-act="pedit" data-v="${esc(partner.id)}">Edit</button>
              <button class="btn sm danger" type="button" data-act="pdel" data-v="${esc(partner.id)}">Delete</button>
            </div>
          </div>`;
        }).join("")}
      </div>`
    : `<div class="empty"><h3>Wala pang partner</h3><p>Add the first partner using the form above. It will appear on the Partners page right away.</p></div>`;
  return `<div class="stack">
    ${form}
    <div class="stack" style="gap:12px">
      <div class="row wrap2" style="justify-content:space-between">
        <div><span class="eyebrow">On the partners page</span><h3>${partners.length} partner${partners.length === 1 ? "" : "s"}</h3></div>
        <a class="section-link" href="partners.html">View partners page ${ICONS.arrow}</a>
      </div>
      ${list}
    </div>
  </div>`;
}

function rankRows(rows, emptyText) {
  if (!rows.length) return `<p class="muted small">${esc(emptyText)}</p>`;
  const max = Math.max(1, ...rows.map((row) => row.value));
  return `<div class="rank-list">${rows.map((row, index) => {
    const width = row.value > 0 ? Math.max(5, Math.round((row.value / max) * 100)) : 0;
    return `<div class="rank-row">
      <span class="rank-n">${index + 1}</span>
      <div class="grow">
        <div class="rank-top"><span class="rank-label">${row.label}</span><span class="mono muted small">${esc(String(row.value))}${esc(row.suffix || "")}</span></div>
        <div class="rank-track"><i style="width:${width}%"></i></div>
      </div>
    </div>`;
  }).join("")}</div>`;
}

function vAnalytics() {
  const users = S.users || [];
  const posts = S.posts || [];
  const events = S.events || [];
  const groups = S.groups || [];
  const today = isoDate();
  const totalLikes = posts.reduce((sum, post) => sum + post.likes.length, 0);
  const totalReports = posts.reduce((sum, post) => sum + post.reports.length, 0);
  const totalRsvps = events.reduce((sum, event) => sum + event.going.length, 0);
  const upcomingEvents = events.filter((event) => event.date >= today);
  const hiddenPosts = posts.filter((post) => post.hidden).length;
  const queue = posts.filter((post) => post.reports.length).length;
  const enabledUsers = users.filter((user) => user.status === "active");
  const authors = new Set(posts.map((post) => post.by).filter((id) => U(id)));
  const roleCounts = ["member", "dj", "admin", "developer"].map((role) => ({
    role,
    count: users.filter((user) => user.role === role).length
  }));
  const maxRole = Math.max(1, ...roleCounts.map((item) => item.count));

  const dayKeys = [];
  for (let offset = 13; offset >= 0; offset -= 1) {
    const date = new Date(now() - offset * 86400000);
    dayKeys.push({
      key: isoDate(date),
      weekday: date.toLocaleDateString("en-PH", { weekday: "short" }),
      dayNum: date.getDate(),
      long: date.toLocaleDateString("en-PH", { month: "short", day: "numeric" }),
      count: 0
    });
  }
  const dayMap = new Map(dayKeys.map((day) => [day.key, day]));
  posts.forEach((post) => {
    const day = dayMap.get(isoDate(new Date(post.ts)));
    if (day) day.count += 1;
  });
  const maxDay = Math.max(1, ...dayKeys.map((day) => day.count));
  const recentPosts = dayKeys.reduce((sum, day) => sum + day.count, 0);
  const chart = `<div class="chart" role="img" aria-label="Posts per day over the last 14 days, ${recentPosts} total">
    ${dayKeys.map((day) => {
      const height = day.count ? Math.max(6, Math.round((day.count / maxDay) * 100)) : 0;
      return `<div class="bar-col" title="${esc(day.long)}: ${day.count} ${day.count === 1 ? "post" : "posts"}">
        <span class="bar-val">${day.count || ""}</span>
        <div class="bar-track"><i style="height:${height}%"></i></div>
        <span class="bar-lab">${esc(day.weekday)}</span>
        <span class="bar-date">${day.dayNum}</span>
      </div>`;
    }).join("")}
  </div>`;

  const statRows = [
    ["Avg likes per post", posts.length ? (totalLikes / posts.length).toFixed(1) : "0.0"],
    ["Avg RSVPs per event", events.length ? (totalRsvps / events.length).toFixed(1) : "0.0"],
    ["Posts per active member", enabledUsers.length ? (posts.length / enabledUsers.length).toFixed(1) : "0.0"],
    ["Members who posted", `${users.filter((user) => authors.has(user.id)).length} of ${users.length}`],
    ["Report rate", `${posts.length ? Math.round((totalReports / posts.length) * 100) : 0}%`],
    ["Moderation queue", `${queue} open · ${hiddenPosts} hidden`]
  ];

  const roleHtml = roleCounts.map((item) => {
    const width = item.count ? Math.max(6, Math.round((item.count / maxRole) * 100)) : 0;
    return `<div class="role-row">
      <span class="role-name">${rolePill(item.role)}</span>
      <b class="mono">${item.count}</b>
      <div class="role-track"><i style="width:${width}%"></i></div>
    </div>`;
  }).join("");

  const topPosts = posts.slice()
    .sort((a, b) => b.likes.length - a.likes.length || b.ts - a.ts)
    .slice(0, 5)
    .map((post) => {
      const text = String(post.text || "").replace(/\s+/g, " ").trim();
      const short = text.length > 52 ? `${text.slice(0, 52)}…` : text;
      return {
        label: `${post.hidden ? '<span class="pill bad">Hidden</span> ' : ""}${esc(short || "(empty)")}`,
        value: post.likes.length,
        suffix: " likes"
      };
    });

  const activity = users.map((user) => {
    const authored = posts.filter((post) => post.by === user.id).length;
    const likesGiven = posts.reduce((sum, post) => sum + (post.likes.includes(user.id) ? 1 : 0), 0);
    const eventsCreated = events.filter((event) => event.by === user.id).length;
    const rsvps = events.reduce((sum, event) => sum + (event.going.includes(user.id) ? 1 : 0), 0);
    const groupsJoined = groups.filter((group) => group.members.includes(user.id)).length;
    return { user, score: authored * 3 + likesGiven + eventsCreated * 2 + rsvps + groupsJoined, authored };
  }).filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.user.name.localeCompare(b.user.name))
    .slice(0, 5)
    .map((item) => ({
      label: `<span class="rank-who">${av(item.user, 24)}${whoLink(item.user)}${roleTag(item.user)}</span>`,
      value: item.score,
      suffix: " pts"
    }));

  const rsvpRows = events.slice()
    .sort((a, b) => b.going.length - a.going.length || a.date.localeCompare(b.date))
    .slice(0, 5)
    .map((event) => ({
      label: `${esc(event.title)} <span class="muted small">· ${esc(fmtDate(event.date))}</span>`,
      value: event.going.length,
      suffix: " going"
    }));

  const groupRows = groups.map((group) => ({
    label: esc(group.name),
    value: group.base + group.members.length,
    suffix: " members"
  })).sort((a, b) => b.value - a.value).slice(0, 5);

  return `<div class="stack analytics">
    <div class="tiles analytics-kpis">
      <div class="tile"><span class="label">Members</span><b>${users.length}</b><span class="tile-sub">${enabledUsers.length} active</span></div>
      <div class="tile sun"><span class="label">Posts</span><b>${posts.length}</b><span class="tile-sub">${recentPosts} in last 14 days</span></div>
      <div class="tile good"><span class="label">Likes</span><b>${totalLikes}</b><span class="tile-sub">Across all posts</span></div>
      <div class="tile"><span class="label">RSVPs</span><b>${totalRsvps}</b><span class="tile-sub">${events.length} events</span></div>
      <div class="tile"><span class="label">Upcoming events</span><b>${upcomingEvents.length}</b><span class="tile-sub">Today or later</span></div>
      <div class="tile sun"><span class="label">Groups</span><b>${groups.length}</b><span class="tile-sub">${groups.reduce((sum, group) => sum + group.members.length, 0)} joined</span></div>
    </div>
    <div class="analytics-grid">
      <section class="card stack analytics-span">
        <div class="row wrap2"><div class="grow"><span class="eyebrow">Last 14 days</span><h3>Posting activity</h3></div><span class="pill">${recentPosts} ${recentPosts === 1 ? "post" : "posts"}</span></div>
        ${chart}
      </section>
      <section class="card stack">
        <div><span class="eyebrow">Engagement</span><h3>How the tambayan is doing</h3></div>
        <div class="stat-list">${statRows.map(([label, value]) => `<div class="stat-row"><span class="muted">${esc(label)}</span><b>${esc(value)}</b></div>`).join("")}</div>
      </section>
      <section class="card stack">
        <div><span class="eyebrow">Community</span><h3>Members by role</h3></div>
        <div class="role-list">${roleHtml}</div>
      </section>
      <section class="card stack">
        <div><span class="eyebrow">Popular</span><h3>Top posts by likes</h3></div>
        ${rankRows(topPosts, "No posts yet.")}
      </section>
      <section class="card stack">
        <div><span class="eyebrow">People</span><h3>Most active members</h3></div>
        ${rankRows(activity, "No activity yet.")}
      </section>
      <section class="card stack">
        <div><span class="eyebrow">Calendar</span><h3>RSVPs by event</h3></div>
        ${rankRows(rsvpRows, "No events yet.")}
      </section>
      <section class="card stack">
        <div><span class="eyebrow">Groups</span><h3>Group sizes</h3></div>
        ${rankRows(groupRows, "No groups yet.")}
      </section>
    </div>
  </div>`;
}

function vSetup() {
  return `<main class="setup">
    <div class="setup-card">
      <div>
        <span class="eyebrow">One last step</span>
        <h1>The station database is not set up yet.</h1>
        <p class="lead">Your Supabase project is online, but the tables that power profiles, posts, and events are missing. Run <b>schema.sql</b> once in the SQL Editor, then refresh this page.</p>
      </div>
      <ol class="setup-steps">
        <li>Open your Supabase project → <b>SQL Editor</b>.</li>
        <li>Paste the contents of <b>schema.sql</b> and press <b>Run</b>.</li>
        <li>Come back here and refresh. Sign up, then make yourself admin with the SQL at the bottom of the file.</li>
      </ol>
      <div class="setup-actions">
        <a class="btn primary" href="https://supabase.com/dashboard/project/ubfbyghvfhuwfyqeneof/sql/new" target="_blank" rel="noopener">Open SQL Editor ${ICONS.arrow}</a>
        <a class="btn" href="schema.sql" download>Download schema.sql</a>
      </div>
      <p class="hint">The site is already connected to <b>ubfbyghvfhuwfyqeneof.supabase.co</b> using the publishable key. No service-role key is used in the browser.</p>
      <details><summary>Technical details</summary><pre>${esc(window.SB_ERR || "Missing tables")}</pre></details>
    </div>
  </main>`;
}

function vError() {
  return `<main class="setup">
    <div class="setup-card">
      <span class="eyebrow">Connection problem</span>
      <h1>We couldn't load the station.</h1>
      <p class="lead">${esc(window.SB_ERR || "The database did not respond.")}</p>
      <div class="setup-actions">
        <button class="btn primary" type="button" data-act="reload">Try again</button>
      </div>
      <p class="hint">If this keeps happening, check the Supabase URL and publishable key in app.js, and make sure the project is not paused.</p>
    </div>
  </main>`;
}

/* ---------- modal & auth ---------- */
const BRAND_MARK = '<svg viewBox="0 0 44 44" width="30" height="30" aria-hidden="true"><rect width="44" height="44" rx="10" fill="currentColor"/><path d="M13 11v22M13 22l9-11M13 22l10 11" stroke="var(--brand-ink)" stroke-width="3.2"/><circle cx="31" cy="13" r="4" fill="var(--accent)"/></svg>';

function authHeader(title, subtitle) {
  return `<div class="brand-mini"><span class="brand-mark">${BRAND_MARK}</span><span>Kalye at Kultura Radyo</span></div>
    <div class="modal-head">
      <div><h2 id="mt">${title}</h2><p>${subtitle}</p></div>
      <button class="modal-close" type="button" data-act="close" aria-label="Close">${ICONS.close}</button>
    </div>`;
}

function authTabs(active) {
  return `<div class="auth-tabs" role="tablist" aria-label="Account">
    <button type="button" role="tab" aria-selected="${active === "login"}" data-act="authtab" data-v="login">Log in</button>
    <button type="button" role="tab" aria-selected="${active === "signup"}" data-act="authtab" data-v="signup">Sign up</button>
  </div>`;
}

function authLogin() {
  return `${authHeader("Welcome back", "Log in to post, RSVP, and join the tambayan.")}
    ${authTabs("login")}
    <form class="form" data-form="login" novalidate>
      <div class="field"><label for="le">Email</label><input type="email" id="le" name="email" required autocomplete="email" placeholder="you@example.com"></div>
      <div class="field"><label for="lp">Password</label><div class="pw-wrap"><input type="password" id="lp" name="pw" required autocomplete="current-password" placeholder="Your password"><button class="pw-toggle" type="button" data-act="pwtoggle" aria-label="Show password">${ICONS.eye}</button></div></div>
      <div class="err" id="merr" role="alert"></div>
      <button class="btn primary lg" type="submit">Log in</button>
      <div class="auth-alt"><a href="#" data-act="forgot">Forgot password?</a><span>New here? <a href="#" data-act="authtab" data-v="signup">Create an account</a></span></div>
    </form>`;
}

function authSignup() {
  const showCaptcha = S?.station?.captcha !== false;
  return `${authHeader("Join the station", "Create an account for the community, events, and radio.")}
    ${authTabs("signup")}
    <form class="form" data-form="signup" novalidate>
      <div class="field"><label for="sn">Display name</label><input type="text" id="sn" name="name" maxlength="40" required autocomplete="nickname" placeholder="How should we call you?"></div>
      <div class="field"><label for="se">Email</label><input type="email" id="se" name="email" required autocomplete="email" placeholder="you@example.com"></div>
      <div class="field"><label for="sp">Password</label><div class="pw-wrap"><input type="password" id="sp" name="pw" minlength="8" required autocomplete="new-password" placeholder="At least 8 characters"><button class="pw-toggle" type="button" data-act="pwtoggle" aria-label="Show password">${ICONS.eye}</button></div><div class="pw-meter" id="pw-meter" data-score="0" aria-hidden="true"><i></i><i></i><i></i><i></i></div><span class="field-note">Use 8+ characters. A mix of letters, numbers, and symbols is stronger.</span></div>
      <div class="field"><label for="sp2">Confirm password</label><div class="pw-wrap"><input type="password" id="sp2" name="pw2" required autocomplete="new-password" placeholder="Type it again"><button class="pw-toggle" type="button" data-act="pwtoggle" aria-label="Show password">${ICONS.eye}</button></div></div>
      ${showCaptcha ? `<div class="field"><label for="sc">Quick check: ${cap[0]} + ${cap[1]} = ?</label><input type="text" id="sc" name="cap" inputmode="numeric" required autocomplete="off" placeholder="Your answer"></div>` : ""}
      <label class="check"><input type="checkbox" name="terms" required> <span>I agree to keep the tambayan respectful and follow the community guidelines.</span></label>
      <div class="err" id="merr" role="alert"></div>
      <button class="btn primary lg" type="submit">Create account</button>
      <p class="auth-note">Already have an account? <a href="#" data-act="authtab" data-v="login">Log in</a></p>
    </form>`;
}

function authReset() {
  return `${authHeader("Reset your password", "We'll email you a secure link to choose a new password.")}
    <form class="form" data-form="reset" novalidate>
      <div class="field"><label for="re">Email</label><input type="email" id="re" name="email" required autocomplete="email" placeholder="you@example.com"></div>
      <div class="err" id="merr" role="alert"></div>
      <button class="btn primary lg" type="submit">Send reset link</button>
      <p class="auth-note"><a href="#" data-act="authtab" data-v="login">Back to log in</a></p>
    </form>`;
}

function authNewPass() {
  return `${authHeader("Choose a new password", "You are signed in through a recovery link.")}
    <form class="form" data-form="newpass" novalidate>
      <div class="field"><label for="np">New password</label><div class="pw-wrap"><input type="password" id="np" name="pw" minlength="8" required autocomplete="new-password" placeholder="At least 8 characters"><button class="pw-toggle" type="button" data-act="pwtoggle" aria-label="Show password">${ICONS.eye}</button></div><div class="pw-meter" id="pw-meter" data-score="0" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div>
      <div class="field"><label for="np2">Confirm new password</label><div class="pw-wrap"><input type="password" id="np2" name="pw2" required autocomplete="new-password" placeholder="Type it again"><button class="pw-toggle" type="button" data-act="pwtoggle" aria-label="Show password">${ICONS.eye}</button></div></div>
      <div class="err" id="merr" role="alert"></div>
      <button class="btn primary lg" type="submit">Save new password</button>
    </form>`;
}

function modal(kind, data) {
  const holder = $("#modal");
  if (!holder) return;
  if (!kind) {
    holder.innerHTML = "";
    document.body.classList.remove("modal-open");
    return;
  }
  if (kind === "signup") {
    cap = [2 + Math.floor(Math.random() * 7), 2 + Math.floor(Math.random() * 7)];
  }
  let inner = "";
  if (kind === "login") inner = authLogin();
  else if (kind === "signup") inner = authSignup();
  else if (kind === "reset") inner = authReset();
  else if (kind === "newpass") inner = authNewPass();
  else if (kind === "moderate") inner = moderateModal(data);
  else {
    holder.innerHTML = "";
    document.body.classList.remove("modal-open");
    return;
  }
  holder.innerHTML = `<div class="ov" data-act="closeov"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="mt">${inner}</div></div>`;
  document.body.classList.add("modal-open");
  const first = holder.querySelector("input:not([type=checkbox]):not([type=hidden]),select,textarea") || holder.querySelector("button");
  if (first) setTimeout(() => first.focus(), 60);
}

function scorePassword(value) {
  let score = 0;
  if (value.length >= 8) score += 1;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score += 1;
  if (/\d/.test(value)) score += 1;
  if (/[^A-Za-z0-9]/.test(value)) score += 1;
  return Math.min(4, score);
}

function updatePasswordMeter(input) {
  const meter = input.closest("form")?.querySelector(".pw-meter");
  if (meter) meter.dataset.score = String(scorePassword(input.value));
}

function togglePw(button) {
  const wrap = button.closest(".pw-wrap");
  const input = wrap?.querySelector("input");
  if (!input) return;
  const show = input.type === "password";
  input.type = show ? "text" : "password";
  button.innerHTML = show ? ICONS.eyeOff : ICONS.eye;
  button.setAttribute("aria-label", show ? "Hide password" : "Show password");
}

function setFormBusy(form, busy, label) {
  const button = form.querySelector('button[type="submit"]');
  if (!button) return;
  if (busy) {
    if (!button.dataset.label) button.dataset.label = button.innerHTML;
    button.disabled = true;
    button.innerHTML = `<span class="spinner"></span><span>${esc(label || "Please wait…")}</span>`;
  } else {
    button.disabled = false;
    if (button.dataset.label) {
      button.innerHTML = button.dataset.label;
      delete button.dataset.label;
    }
  }
}

function showErr(id, text) {
  const element = document.getElementById(id);
  if (!element) return;
  element.textContent = text || "";
  element.classList.toggle("show", !!text);
}

function authError(error) {
  const message = String(error?.message || "");
  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) return "Email or password is incorrect.";
  if (lower.includes("email not confirmed")) return "Email confirmation is still turned on in Supabase. Turn off Confirm email in the Supabase dashboard, then log in.";
  if (lower.includes("user already registered") || lower.includes("already registered")) return "That email already has an account. Log in instead.";
  if (lower.includes("password should be at least") || lower.includes("password is too short")) return "Use at least 8 characters for your password.";
  if (lower.includes("rate limit") || error?.status === 429) return "Too many attempts. Please wait a minute and try again.";
  if (lower.includes("failed to fetch") || lower.includes("network")) return "Could not reach the server. Check your connection and try again.";
  if (lower.includes("database error saving new user")) return "Your account was created, but the profile could not be saved. The station database may need setup. Please contact the admin.";
  if (lower.includes("set_access_term") && (lower.includes("could not find") || lower.includes("does not exist"))) return "The station database needs the updated schema.sql. Run it in the Supabase SQL Editor, then try again.";
  if (lower.includes("partners") && (lower.includes("could not find") || lower.includes("does not exist") || lower.includes("schema cache"))) return "The partners feature needs the updated schema.sql. Run it in the Supabase SQL Editor, then try again.";
  if (lower.includes("bucket not found")) return "The partners logo bucket is missing. Run the updated schema.sql in the Supabase SQL Editor, then try again.";
  if (lower.includes("group_posts") && (lower.includes("could not find") || lower.includes("does not exist") || lower.includes("schema cache"))) return "Group discussions need the updated schema.sql. Run it in the Supabase SQL Editor, then try again.";
  if (lower.includes("permission denied") || lower.includes("row-level security")) return "This action is not allowed for your account.";
  if (lower.includes("relation") && lower.includes("does not exist")) return "The station database is not set up yet. Run schema.sql in Supabase, then refresh.";
  return message || "Something went wrong. Please try again.";
}

async function sharePage() {
  const payload = { title: document.title, text: "Kalye at Kultura Radyo", url: location.href };
  try {
    if (navigator.share) {
      await navigator.share(payload);
      return;
    }
    await navigator.clipboard.writeText(location.href);
    toast("Link copied to clipboard.");
  } catch (error) {
    if (error?.name !== "AbortError") toast("Could not share. Copy the address bar link instead.");
  }
}

/* ---------- player ---------- */
function realStream() {
  const mount = S?.station?.mount || "";
  return mount && !/example\./i.test(mount) ? mount : "";
}

function liveVideoId() {
  return S?.station?.live ? youtubeId(S.station.liveUrl) : "";
}

/* Lives outside #view so re-rendering never restarts the video. */
function videoSync() {
  const onStage = window.KK_PAGE === "live";
  const id = (onStage || playing) && !systemLocked() ? liveVideoId() : "";
  let dock = document.getElementById("kk-yt");
  if (!id) return void dock?.remove();
  if (dock?.dataset.id === id) return;
  dock?.remove();
  dock = document.createElement("div");
  dock.id = "kk-yt";
  dock.dataset.id = id;
  dock.className = onStage ? "stage" : "float";
  dock.style.cssText = onStage
    ? "width:min(900px,calc(100% - 24px));margin:16px auto 0;aspect-ratio:16/9;background:#000"
    : "position:fixed;right:12px;bottom:calc(96px + env(safe-area-inset-bottom,0px));width:min(360px,calc(100vw - 24px));aspect-ratio:16/9;z-index:60;background:#000;box-shadow:0 8px 30px #0006";
  dock.innerHTML = `<iframe src="https://www.youtube.com/embed/${id}?autoplay=${onStage && !playing ? 0 : 1}&playsinline=1" title="Live broadcast" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen style="width:100%;height:100%;border:0"></iframe>`;
  const view = document.getElementById("view");
  if (onStage && view) view.before(dock);
  else document.body.appendChild(dock);
}

/* Picks up a DJ going live or off air without a page reload. */
async function pollLive() {
  if (!SB || !S) return;
  const { data } = await SB.from("station").select("*").eq("id", 1).maybeSingle();
  if (!data) return;
  const next = { live: !!data.live, liveBy: data.live_by || "", liveUrl: data.live_url || "", mount: data.mount || "" };
  if (Object.keys(next).every((key) => S.station[key] === next[key])) return;
  Object.assign(S.station, next);
  if (voiceMic && !voiceLive()) voiceStop();
  streamSync();
  if (!document.activeElement?.closest("form")) render();
}

function streamSync() {
  videoSync();
  voiceSync();
  const url = liveVideoId() || voiceLive() ? "" : realStream();
  if (playing && url) {
    if (!audio) {
      audio = new Audio();
      audio.preload = "none";
    }
    if (audio.dataset.src !== url) {
      audio.src = url;
      audio.dataset.src = url;
    }
    audio.volume = (Number($("#vol")?.value) || 70) / 100;
    audio.play().catch(() => {
      playing = false;
      setPlayBtn();
      toast("Press play to start the stream.");
    });
  } else if (audio) {
    audio.pause();
  }
}

function setPlayBtn() {
  const icon = playing ? ICONS.pause : ICONS.play;
  const button = $("#pbtn");
  if (button) {
    button.innerHTML = icon;
    button.setAttribute("aria-label", playing ? "Pause radio" : "Play radio");
  }
  $$("[data-play-icon]").forEach((element) => {
    element.innerHTML = icon;
  });
  $$("[data-play-label]").forEach((element) => {
    element.textContent = playing ? "Pause stream" : "Listen live";
  });
  $$("[data-play-state]").forEach((element) => {
    element.textContent = playing ? "You are tuned in" : "Press play to listen";
  });
  const player = $("#player");
  if (player) player.classList.toggle("playing", playing);
  document.body.classList.toggle("is-playing", playing);
}

function playToggle() {
  if (systemLocked()) {
    toast("The station is paused until the developer reactivates it.");
    playing = false;
    setPlayBtn();
    return;
  }
  if (!playing && !liveVideoId() && !voiceLive() && !realStream()) {
    toast("Walang live broadcast ngayon.");
    return;
  }
  playing = !playing;
  setPlayBtn();
  tick();
  try {
    sessionStorage.setItem("kk-play", playing ? "1" : "0");
  } catch (e) {}
  streamSync();
  if (playing) toast("Connecting to the broadcast…");
}

function setText(id, value) {
  const element = document.getElementById(id);
  if (!element || element.textContent === value) return;
  const hadText = element.textContent.trim() !== "";
  element.textContent = value;
  if (hadText && (id === "pb-title" || id === "np-title")) {
    element.classList.remove("swap");
    void element.offsetWidth;
    element.classList.add("swap");
  }
}

function tick() {
  if (!S) return;
  const air = onAir();
  setText("pb-title", air.title);
  setText("pb-sub", air.sub);
  setText("pb-state", air.state);
  setText("np-show", air.title);
  setText("np-host", air.sub);
  const pill = document.getElementById("sys-pill");
  if (pill) {
    const days = systemDaysLeft();
    if (days !== null) {
      const tone = days === 0 || days <= 7 ? "bad" : days <= 14 ? "sun" : "good";
      const nextText = `${days}d left`;
      if (pill.textContent !== nextText) pill.textContent = nextText;
      const nextClass = `pill sys-pill ${tone}`;
      if (pill.className !== nextClass) pill.className = nextClass;
      pill.title = systemExpired() ? "Access term ended — waiting for the developer to reactivate" : `Access term ends ${fmtDateTime(systemExpiresAt())}`;
    }
  }
  const locked = systemLocked();
  if (tick.locked !== undefined && tick.locked !== locked) {
    tick.locked = locked;
    render();
    return;
  }
  tick.locked = locked;
}

/* ---------- voice live (WebRTC; Supabase Realtime only introduces the two sides) ---------- */
const VOICE_MAX = 25;
const VOICE_ICE = { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] };
let voiceMic = null, voiceDj = null, voiceRoom = null, voiceAudio = null, voicePc = null, voiceTimer = null;
const voicePeers = new Map();

function voiceLive() {
  return !!S?.station?.live && S.station.liveUrl === "voice";
}

function voiceChannel(onMessage, onReady) {
  const channel = SB.channel("kk-voice");
  const send = (message) => channel.send({ type: "broadcast", event: "rtc", payload: message });
  channel.on("broadcast", { event: "rtc" }, ({ payload }) => onMessage(payload, send));
  channel.subscribe((status) => { if (status === "SUBSCRIBED") onReady(send); });
  return channel;
}

function voiceCount() {
  setText("v-count", String(voicePeers.size));
}

function dropPeer(id) {
  voicePeers.get(id)?.close();
  voicePeers.delete(id);
  voiceCount();
}

async function voiceStart() {
  if (!navigator.mediaDevices || !window.RTCPeerConnection) return toast("This browser cannot broadcast. Use Chrome or Safari over https.");
  let mic;
  try {
    mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
  } catch (e) {
    return toast("Allow microphone access to go live.");
  }
  playing = false;
  setPlayBtn();
  streamSync();
  const result = await SB.rpc("go_live", { p_url: "voice" });
  if (result.error) {
    mic.getTracks().forEach((track) => track.stop());
    return toast("Could not go live. Run the updated schema.sql, then try again.");
  }
  voiceStop();
  voiceMic = mic;
  voiceDj = voiceChannel(async (message, send) => {
    if (message.to !== "dj") return;
    const id = message.from;
    if (message.join) {
      dropPeer(id);
      if (voicePeers.size >= VOICE_MAX) return;
      const pc = new RTCPeerConnection(VOICE_ICE);
      voicePeers.set(id, pc);
      voiceCount();
      voiceMic.getTracks().forEach((track) => pc.addTrack(track, voiceMic));
      pc.onicecandidate = (e) => e.candidate && send({ to: id, ice: e.candidate });
      pc.onconnectionstatechange = () => {
        if (["failed", "closed"].includes(pc.connectionState) && voicePeers.get(id) === pc) dropPeer(id);
      };
      await pc.setLocalDescription(await pc.createOffer());
      send({ to: id, sdp: pc.localDescription });
    } else if (message.bye) dropPeer(id);
    else if (message.sdp) await voicePeers.get(id)?.setRemoteDescription(message.sdp);
    else if (message.ice) await voicePeers.get(id)?.addIceCandidate(message.ice).catch(() => {});
  }, () => {});
  await sbDone();
  toast("Your mic is live");
}

function voiceStop() {
  if (!voiceMic) return;
  voiceMic.getTracks().forEach((track) => track.stop());
  voiceMic = null;
  Array.from(voicePeers.keys()).forEach(dropPeer);
  SB.removeChannel(voiceDj);
  voiceDj = null;
}

/* Listener side: connects while playing a voice broadcast, disconnects otherwise. */
function voiceSync() {
  const wanted = playing && voiceLive() && !voiceMic && !systemLocked() && !!window.RTCPeerConnection;
  if (!wanted) {
    if (!voiceRoom) return;
    clearInterval(voiceTimer);
    voicePc?.close();
    voiceAudio.srcObject = null;
    SB.removeChannel(voiceRoom);
    voiceRoom = voicePc = null;
    return;
  }
  if (voiceRoom) return;
  const me_ = Math.random().toString(36).slice(2);
  voiceAudio = voiceAudio || new Audio();
  voiceAudio.volume = (Number($("#vol")?.value) || 70) / 100;
  voiceRoom = voiceChannel(async (message, send) => {
    if (message.to !== me_) return;
    if (message.sdp) {
      voicePc?.close();
      const pc = (voicePc = new RTCPeerConnection(VOICE_ICE));
      pc.onicecandidate = (e) => e.candidate && send({ to: "dj", from: me_, ice: e.candidate });
      pc.ontrack = (e) => {
        voiceAudio.srcObject = e.streams[0];
        voiceAudio.play().catch(() => toast("Tap pause, then play, to hear the DJ."));
      };
      await pc.setRemoteDescription(message.sdp);
      await pc.setLocalDescription(await pc.createAnswer());
      send({ to: "dj", from: me_, sdp: pc.localDescription });
    } else if (message.ice) await voicePc?.addIceCandidate(message.ice).catch(() => {});
  }, (send) => {
    const join = () => {
      if (!voicePc || ["failed", "disconnected", "closed"].includes(voicePc.connectionState)) send({ to: "dj", from: me_, join: true });
    };
    join();
    clearInterval(voiceTimer);
    voiceTimer = setInterval(join, 6000);
  });
}

document.addEventListener("input", (event) => {
  if (event.target.id === "vol" && voiceAudio) voiceAudio.volume = Number(event.target.value) / 100;
});
window.addEventListener?.("beforeunload", (event) => {
  if (voiceMic) event.preventDefault();
});

/* ---------- live chat (shown only while the station is live) ---------- */
let chatOpen = false;
let chatNode = null; // kept so typed text survives page re-renders

function chatBuild() {
  const dock = document.createElement("div");
  dock.id = "kk-chat";
  dock.innerHTML = `<style>
    #kk-chat{position:fixed;left:12px;bottom:calc(96px + env(safe-area-inset-bottom,0px));z-index:55;width:min(320px,calc(100vw - 24px));display:flex;flex-direction:column;align-items:flex-start;gap:8px}
    #kk-chat .box{width:100%;background:#fff;color:#161616;border:2px solid #161616;border-radius:12px;padding:10px;box-shadow:0 8px 30px #0005}
    #kk-chat .log{height:min(240px,35vh);overflow-y:auto;font-size:14px;overflow-wrap:anywhere}
    #kk-chat form{display:flex;gap:6px;margin-top:8px}
    #kk-chat input{flex:1;min-width:0;font-size:16px;padding:6px 8px;color:#161616;background:#fff;border:1px solid #999;border-radius:8px}
    #kk-chat .del{border:0;background:none;color:#a00;cursor:pointer}
    @media (max-width:760px){body:has(#kk-yt.float) #kk-chat{bottom:calc(104px + min(360px,100vw - 24px) * .5625)}body:has(#kk-yt.float) #kk-chat .log{height:20vh}}
    #kk-chat.inline{position:static;width:100%}
    #kk-chat.inline .toggle{display:none}
    #kk-chat.inline .box{box-shadow:none}
    #kk-chat.inline .log{height:320px}
  </style>
  <div class="box" hidden><b>Live comments</b><div class="log" aria-live="polite"></div>
    <form><input maxlength="200" placeholder="Write a comment" aria-label="Comment"><button class="btn sm primary">Send</button></form>
  </div>
  <button type="button" class="btn primary toggle">Live comments</button>`;
  dock.querySelector(".toggle").onclick = () => {
    chatOpen = !chatOpen;
    chatSync();
  };
  dock.querySelector("form").onsubmit = async (event) => {
    event.preventDefault();
    const input = dock.querySelector("input");
    const body = input.value.trim();
    if (!body) return;
    if (!me || accountBlocked(me)) return toast("Log in to comment.");
    const { error } = await SB.from("live_chat").insert({ body });
    if (error) return toast(/slow down/i.test(error.message) ? "Slow down a little." : "Message not sent.");
    input.value = "";
    chatSync();
  };
  dock.querySelector(".log").onclick = async (event) => {
    const id = event.target.dataset?.del;
    if (!id) return;
    await SB.from("live_chat").delete().eq("id", id);
    chatSync();
  };
  document.body.appendChild(dock);
  return dock;
}

async function chatSync() {
  if (!SB || !S?.station?.live || systemLocked()) {
    chatNode?.remove();
    return;
  }
  chatNode = chatNode || chatBuild();
  const dock = chatNode;
  const slot = document.getElementById("chat-slot");
  const inline = !!slot;
  dock.classList.toggle("inline", inline);
  const home = slot || document.body;
  if (dock.parentNode !== home) home.appendChild(dock);
  dock.querySelector(".box").hidden = !inline && !chatOpen;
  dock.querySelector(".toggle").textContent = chatOpen ? "Close comments" : "Live comments";
  if ((!inline && !chatOpen) || document.hidden) return;
  const since = new Date(Date.now() - 6 * 3600 * 1000).toISOString();
  const { data, error } = await SB.from("live_chat").select("*").gte("created_at", since).order("id", { ascending: false }).limit(50);
  const log = dock.querySelector(".log");
  if (error) return void (log.textContent = "Comments are not available yet.");
  const staff = !!me && ["dj", "admin", "developer"].includes(me.role);
  const html = data.reverse().map((row) => `<p style="margin:6px 0"><b>${esc(row.name)}</b> ${esc(row.body)}${staff ? ` <button type="button" class="del" data-del="${Number(row.id)}" aria-label="Delete message">×</button>` : ""}</p>`).join("") || "<p>No comments yet.</p>";
  if (log.dataset.html === html) return;
  const atEnd = log.scrollHeight - log.scrollTop - log.clientHeight < 40;
  log.dataset.html = html;
  log.innerHTML = html;
  if (atEnd) log.scrollTop = log.scrollHeight;
}

document.addEventListener("click", (event) => {
  const link = event.target.closest?.("a[href]");
  if (window.KK_PAGE !== "live" || !S?.station?.live || !link) return;
  if (/^[\w-]+\.html/.test(link.getAttribute("href"))) link.target = "_blank";
}, true);

/* ---------- event wiring ---------- */
const SB_ACTS = new Set(["like", "report", "delpost", "gdel", "join", "rsvp", "delevent", "golive", "tg", "modremove", "modclear", "ban", "pdel", "unban", "unkick", "cdel"]);

function bindGlobalEvents() {
  document.addEventListener("click", async (event) => {
    const trigger = event.target.closest("[data-act]");
    if (!trigger) return;
    const action = trigger.dataset.act;
    const value = trigger.dataset.v;

    if (trigger.tagName === "SELECT") return;
    if (trigger.tagName === "A" && trigger.getAttribute("href") === "#") event.preventDefault();

    if (action === "closeov") {
      if (event.target === trigger) modal(null);
      return;
    }
    if (action === "close") {
      modal(null);
      return;
    }
    if (action === "menu") {
      event.preventDefault();
      const open = document.body.classList.toggle("nav-open");
      trigger.setAttribute("aria-expanded", String(open));
      return;
    }
    if (action === "theme") {
      toggleTheme();
      return;
    }
    if (action === "play" || action === "play-big") {
      playToggle();
      return;
    }
    if (action === "login" || action === "signup") {
      event.preventDefault();
      modal(action);
      return;
    }
    if (action === "authtab") {
      event.preventDefault();
      modal(value);
      return;
    }
    if (action === "forgot") {
      event.preventDefault();
      modal("reset");
      return;
    }
    if (action === "pwtoggle") {
      togglePw(trigger);
      return;
    }
    if (action === "devpanel") {
      adminTab = "developer";
      location.href = "admin.html?tab=developer";
      return;
    }
    if (action === "logout") {
      await doLogout();
      return;
    }
    if (action === "day") {
      schedDay = Number(value);
      animate = true;
      render();
      return;
    }
    if (action === "atab") {
      adminTab = value;
      if (adminTab !== "partners") partnerEdit = null;
      animate = true;
      render();
      return;
    }
    if (action === "pedit") {
      const partner = (S?.partners || []).find((item) => item.id === value);
      if (!partner || !isAdmin(me)) return;
      partnerEdit = value;
      adminTab = "partners";
      animate = true;
      render();
      const partnerForm = $("#view form[data-form=\"partner\"]");
      if (partnerForm) partnerForm.scrollIntoView({ block: "start" });
      return;
    }
    if (action === "pcancel") {
      partnerEdit = null;
      render();
      return;
    }
    if (action === "ctab") {
      communityTab = value;
      animate = true;
      render();
      return;
    }
    if (action === "efilter") {
      eventFilter = value;
      animate = true;
      render();
      return;
    }
    if (action === "editprof") {
      editing = !editing;
      render();
      return;
    }
    if (action === "share") {
      await sharePage();
      return;
    }
    if (action === "reload") {
      location.reload();
      return;
    }
    if (action === "kick" || action === "banuser") {
      if (!canModerateUser(U(value))) {
        toast("Only a developer can kick or ban an admin or developer.");
        return;
      }
      modal("moderate", { id: value, mode: action === "kick" ? "kick" : "ban" });
      return;
    }
    if (action === "vstart") {
      await voiceStart();
      return;
    }
    if (action === "vmute" && voiceMic) {
      const mic = voiceMic.getAudioTracks()[0];
      mic.enabled = !mic.enabled;
      render();
      return;
    }
    if (action === "sedit" || action === "bedit") {
      if (action === "sedit") showEdit = value === "" ? null : Number(value);
      else bandEdit = value || null;
      render();
      $(`#view form[data-form="${action === "sedit" ? "show" : "band"}"]`)?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    if (action === "sdel" && isAdmin(me)) {
      showEdit = null;
      await saveSlots(daySlots(schedDay).filter((row) => row[0] !== Number(value)), "Show removed");
      return;
    }
    if (action === "bdel" && isAdmin(me)) {
      bandEdit = null;
      await saveSite({ bands: bandList().filter((band) => band.id !== value) }, "Band removed");
      return;
    }
    if (action === "rplayed" || action === "rdel") {
      const table = SB.from("song_requests");
      result = await (action === "rdel" ? table.delete() : table.update({ played: true })).eq("id", value);
      if (result.error) throw result.error;
      await requestSync();
      return;
    }
    if (action === "cedit") {
      contentEdit = value || null;
      render();
      $('#view form[data-form="content"]')?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    if (action === "cfilter") {
      contentFilter = value;
      render();
      return;
    }
    if (["like", "report", "join", "rsvp", "gdel"].includes(action) && needLogin()) return;
    if (SB_ACTS.has(action)) {
      await sbAct(action, value);
      return;
    }

  });

  document.addEventListener("click", (event) => {
    if (event.target.closest("#nav a")) closeMobileNav();
    if (!event.target.closest(".top")) closeMobileNav();
  });

  document.addEventListener("change", async (event) => {
    if (event.target.id === "au") {
      syncAccessForm();
      return;
    }
    const select = event.target.closest('select[data-act="role"]');
    if (!select) return;
    await sbAct("role", select.dataset.v, select.value);
  });

  document.addEventListener("input", (event) => {
    const target = event.target;
    if (target.id === "ptext" || target.id === "gtext") {
      const count = document.getElementById(target.id === "ptext" ? "pcount" : "gcount");
      if (count) {
        count.textContent = `${target.value.length} / 500`;
        count.classList.toggle("over", target.value.length > 500);
      }
    }
    if (target.id === "sp" || target.id === "np") updatePasswordMeter(target);
    if (target.id === "vol") {
      if (audio) audio.volume = Number(target.value) / 100;
      try {
        localStorage.setItem("kk-vol", target.value);
      } catch (e) {}
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      modal(null);
      closeMobileNav();
    }
  });

  document.addEventListener("submit", async (event) => {
    const form = event.target.closest("form[data-form]");
    if (!form) return;
    event.preventDefault();
    const kind = form.dataset.form;
    const data = Object.fromEntries(new FormData(form).entries());
    await sbSubmit(kind, data, form, showErr);
  });
}

function afterLogout() {
  const name = route();
  if (name === "profile" || name === "admin") {
    location.href = "index.html";
    return;
  }
  render();
  toast("Logged out");
}

async function doLogout() {
  try {
    await SB.auth.signOut();
  } catch (e) {}
  me = null;
  afterLogout();
}

/* ---------- Supabase actions ---------- */
async function sbAct(action, value, extra) {
  try {
    let result;
    if (action === "like") {
      const post = S.posts.find((item) => item.id === value);
      if (!post) return;
      const liked = post.likes.includes(me.id);
      result = liked
        ? await SB.from("post_likes").delete().eq("post_id", value).eq("user_id", me.id)
        : await SB.from("post_likes").insert({ post_id: value, user_id: me.id });
      if (result.error) throw result.error;
      await sbDone();
      return;
    }
    if (action === "report") {
      const post = S.posts.find((item) => item.id === value);
      if (!post) return;
      if (post.reports.some((report) => report.by === me.id)) {
        toast("You already reported this post.");
        return;
      }
      result = await SB.from("post_reports").insert({ post_id: value, user_id: me.id, reason: "Reported by member" });
      if (result.error) throw result.error;
      await sbDone();
      toast("Reported. Admins will review it.");
      return;
    }
    if (action === "delpost" || action === "modremove") {
      result = await SB.from("posts").delete().eq("id", value);
      if (result.error) throw result.error;
      await sbDone();
      toast(action === "modremove" ? "Post removed" : "Post deleted");
      return;
    }
    if (action === "gdel") {
      const post = (S.groupPosts || []).find((item) => item.id === value);
      if (!post || !me) return;
      if (post.by !== me.id && !isAdmin(me)) return;
      result = await SB.from("group_posts").delete().eq("id", value);
      if (result.error) throw result.error;
      await sbDone();
      toast("Group post deleted");
      return;
    }
    if (action === "join") {
      const group = S.groups.find((item) => item.id === value);
      if (!group) return;
      const joined = group.members.includes(me.id);
      result = joined
        ? await SB.from("group_members").delete().eq("group_id", value).eq("user_id", me.id)
        : await SB.from("group_members").insert({ group_id: value, user_id: me.id });
      if (result.error) throw result.error;
      await sbDone();
      toast(joined ? "Left group" : "Joined group");
      return;
    }
    if (action === "rsvp") {
      const eventItem = S.events.find((item) => item.id === value);
      if (!eventItem) return;
      const going = eventItem.going.includes(me.id);
      result = going
        ? await SB.from("event_rsvps").delete().eq("event_id", value).eq("user_id", me.id)
        : await SB.from("event_rsvps").insert({ event_id: value, user_id: me.id });
      if (result.error) throw result.error;
      await sbDone();
      toast(going ? "RSVP cancelled" : "You're going");
      return;
    }
    if (action === "delevent") {
      result = await SB.from("events").delete().eq("id", value);
      if (result.error) throw result.error;
      await sbDone();
      toast("Event deleted");
      return;
    }
    if (action === "golive") {
      const end = S.station.live && (S.station.liveBy === me.name || isAdmin(me));
      result = await SB.rpc("set_live", { p_live: !end });
      if (result.error) throw result.error;
      if (end) voiceStop();
      await sbDone();
      streamSync();
      toast(end ? "Broadcast ended" : "You are live on air");
      return;
    }
    if (action === "tg") {
      const column = { autodj: "autodj", spam: "spam_filter", links: "block_links", captcha: "signup_check" }[value];
      if (!column) return;
      result = await SB.from("station").update({ [column]: !S.station[value] }).eq("id", 1);
      if (result.error) throw result.error;
      await sbDone();
      return;
    }
    if (action === "modclear") {
      result = await SB.from("post_reports").delete().eq("post_id", value);
      if (result.error) throw result.error;
      result = await SB.from("posts").update({ hidden: false }).eq("id", value);
      if (result.error) throw result.error;
      await sbDone();
      toast("Reports cleared");
      return;
    }
    if (action === "pdel") {
      if (!isAdmin(me)) return;
      result = await SB.from("partners").delete().eq("id", value);
      if (result.error) throw result.error;
      if (partnerEdit === value) partnerEdit = null;
      await sbDone();
      toast("Partner removed");
      return;
    }
    if (action === "ban") {
      const target = U(value);
      if (!target || target.id === me.id) return;
      if (!canModerateUser(target)) {
        toast("Only a developer can suspend an admin or developer.");
        return;
      }
      const nextStatus = target.status === "active" ? "suspended" : "active";
      result = await SB.from("profiles").update({ status: nextStatus }).eq("id", value);
      if (result.error) throw result.error;
      await sbDone();
      toast(`${target.name} ${nextStatus === "active" ? "restored" : "suspended"}`);
      return;
    }
    if (action === "unban" || action === "unkick") {
      if (!canModerateUser(U(value))) return;
      result = await SB.rpc("moderate_user", { p_user: value, p_action: action, p_hours: 0, p_reason: "" });
      if (result.error) throw result.error;
      await sbDone();
      toast(action === "unban" ? "User unbanned" : "Kick lifted");
      return;
    }
    if (action === "cdel") {
      result = await SB.from("contents").delete().eq("id", value);
      if (result.error) throw result.error;
      await sbDone();
      toast("Content removed");
      return;
    }
    if (action === "role") {
      if (!isAdmin(me) || !extra || !["member", "dj", "admin", "developer"].includes(extra)) return;
      const target = U(value);
      if (!target || target.id === me.id) {
        toast("You cannot change your own role.");
        render();
        return;
      }
      if ((target.role === "developer" || extra === "developer") && !isDev(me)) {
        toast("Only a developer can assign or change the developer role.");
        render();
        return;
      }
      result = await SB.from("profiles").update({ role: extra }).eq("id", value);
      if (result.error) throw result.error;
      await sbDone();
      toast("Role updated");
    }
  } catch (error) {
    toast(authError(error));
    render();
  }
}

async function upl(bucket, dataUrl) {
  const blob = await (await fetch(dataUrl)).blob();
  const path = `${me.id}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`;
  const { error } = await SB.storage.from(bucket).upload(path, blob, { contentType: "image/jpeg", upsert: true });
  if (error) throw error;
  return SB.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}

async function uplRaw(bucket, file, folder) {
  const nameExt = String(file.name || "").split(".").pop();
  const typeExt = String(file.type || "").split("/").pop();
  const ext = (/^(png|jpe?g|webp|gif)$/i.test(nameExt) ? nameExt : typeExt || "png").toLowerCase().replace("jpeg", "jpg");
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
  const { error } = await SB.storage.from(bucket).upload(path, file, { contentType: file.type || "image/png", upsert: true });
  if (error) throw error;
  return SB.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}

async function sbSubmit(kind, data, form, err) {
  const busyLabel = kind === "login" ? "Logging in…" : kind === "signup" ? "Creating account…" : kind === "reset" ? "Sending link…" : kind === "newpass" ? "Saving…" : "Saving…";
  setFormBusy(form, true, busyLabel);
  try {
    if (kind === "login") {
      const email = String(data.email || "").trim();
      if (!validEmail(email)) return err("merr", "Enter a valid email address.");
      if (!data.pw) return err("merr", "Enter your password.");
      const { data: result, error } = await SB.auth.signInWithPassword({ email, password: String(data.pw) });
      if (error) return err("merr", authError(error));
      await sbLoad();
      me = U(result.user.id) || null;
      if (!me) {
        await ensureProfile();
        me = U(result.user.id) || null;
      }
      if (!me) return err("merr", "You are signed in, but your profile could not be loaded. Ask the station admin to run schema.sql.");
      if (accountBlocked(me)) {
        const blockedMessage = blockMessage(me);
        await SB.auth.signOut();
        me = null;
        return err("merr", blockedMessage);
      }
      modal(null);
      render();
      toast(`Welcome back, ${me.name}`);
      return;
    }
    if (kind === "signup") {
      const name = String(data.name || "").trim();
      const email = String(data.email || "").trim().toLowerCase();
      const password = String(data.pw || "");
      if (name.length < 2) return err("merr", "Tell us your display name (at least 2 characters).");
      if (!validEmail(email)) return err("merr", "Enter a valid email address.");
      if (password.length < 8) return err("merr", "Use at least 8 characters for your password.");
      if (password !== data.pw2) return err("merr", "The passwords do not match.");
      if (!data.terms) return err("merr", "Please agree to the community guidelines.");
      if (S?.station?.captcha && Number(data.cap) !== cap[0] + cap[1]) return err("merr", "The quick check is wrong. Try again.");
      const options = { data: { name } };
      if (AUTH_REDIRECT) options.emailRedirectTo = AUTH_REDIRECT;
      const { data: result, error } = await SB.auth.signUp({ email, password, options });
      if (error) return err("merr", authError(error));
      if (result.user && result.user.identities && result.user.identities.length === 0) {
        return err("merr", "That email already has an account. Log in instead.");
      }
      if (!result.session) {
        return err("merr", "Your account was created, but email confirmation is still turned on in Supabase. Ask the station admin to turn off Confirm email, then log in.");
      }
      await sbLoad();
      me = U(result.user.id) || null;
      if (!me) {
        await ensureProfile();
        me = U(result.user.id) || null;
      }
      modal(null);
      location.href = "profile.html?edit=1";
      return;
    }
    if (kind === "reset") {
      const email = String(data.email || "").trim();
      if (!validEmail(email)) return err("merr", "Enter a valid email address.");
      const { error } = await SB.auth.resetPasswordForEmail(email, AUTH_REDIRECT ? { redirectTo: AUTH_REDIRECT } : undefined);
      if (error) return err("merr", authError(error));
      modal(null);
      toast("If that email has an account, a reset link is on its way.");
      return;
    }
    if (kind === "newpass") {
      const password = String(data.pw || "");
      if (password.length < 8) return err("merr", "Use at least 8 characters for your password.");
      if (password !== data.pw2) return err("merr", "The passwords do not match.");
      const { error } = await SB.auth.updateUser({ password });
      if (error) return err("merr", authError(error));
      await sbLoad();
      const { data: sessionData } = await SB.auth.getSession();
      me = sessionData.session ? U(sessionData.session.user.id) || null : null;
      try {
        if (location.hash) history.replaceState(null, "", location.pathname + location.search);
      } catch (e) {}
      modal(null);
      render();
      toast("Password updated. You are signed in.");
      return;
    }
    if (kind === "post") {
      if (!me) return;
      const text = String(data.text || "").trim();
      if (!text) return err("perr", "Write something first.");
      if (text.length > 500) return err("perr", "Keep it under 500 characters.");
      const result = await SB.from("posts").insert({ author: me.id, body: text, pinned: !!data.ann && me.role !== "member" });
      if (result.error) return err("perr", result.error.message);
      await sbDone();
      toast("Posted");
      return;
    }
    if (kind === "gpost") {
      if (!me) return err("gerr", "Log in to join the discussion.");
      const group = (S?.groups || []).find((item) => item.id === String(data.group || ""));
      if (!group) return err("gerr", "That group no longer exists. Go back to the community page and pick another group.");
      if (S.groupPostsReady === false) return err("gerr", "Group discussions need the updated schema.sql. Run it in the Supabase SQL Editor, then try again.");
      if (!group.members.includes(me.id)) return err("gerr", "Join this group before posting.");
      const text = String(data.text || "").trim();
      if (!text) return err("gerr", "Write something first.");
      if (text.length > 500) return err("gerr", "Keep it under 500 characters.");
      const result = await SB.from("group_posts").insert({ group_id: group.id, author: me.id, body: text });
      if (result.error) return err("gerr", authError(result.error));
      await sbDone();
      toast("Posted to group");
      return;
    }
    if (kind === "event") {
      if (!me) return;
      const title = String(data.title || "").trim();
      const place = String(data.place || "").trim();
      if (title.length < 2) return err("eerr", "Add an event title.");
      if (!data.date) return err("eerr", "Choose a date.");
      if (data.date < isoDate()) return err("eerr", "Choose today or a later date.");
      if (!place) return err("eerr", "Add a venue.");
      const result = await SB.from("events").insert({
        title,
        type: data.type || "Gig",
        event_date: data.date,
        event_time: data.time || "20:00",
        place,
        about: String(data.about || "").trim(),
        created_by: me.id
      }).select().single();
      if (result.error) return err("eerr", result.error.message);
      const rsvp = await SB.from("event_rsvps").insert({ event_id: result.data.id, user_id: me.id });
      if (rsvp.error) throw rsvp.error;
      eventFilter = "upcoming";
      await sbDone();
      toast("Event posted");
      return;
    }
    if (kind === "profile") {
      if (!me) return;
      const avatar = await fileData(form.avatar?.files?.[0], 320);
      const cover = await fileData(form.cover?.files?.[0], 1200);
      const update = {
        name: String(data.name || "").trim() || me.name,
        location: String(data.loc || "").trim(),
        bio: String(data.bio || "").trim(),
        links: String(data.links || "").trim()
      };
      if (avatar) update.avatar_url = await upl("avatars", avatar);
      if (cover) update.cover_url = await upl("covers", cover);
      const result = await SB.from("profiles").update(update).eq("id", me.id);
      if (result.error) throw result.error;
      editing = false;
      await sbDone();
      toast("Profile saved");
      return;
    }
    if (kind === "golive") {
      const url = String(data.url || "").trim();
      if (url ? !youtubeId(url) || !safeHttpUrl(url) : !S.station.mount) return err("glerr", "Paste a YouTube video or live link.");
      const result = await SB.rpc("go_live", { p_url: url });
      if (result.error) throw result.error;
      voiceStop();
      await sbDone();
      streamSync();
      toast("You are live on air");
      return;
    }
    if (kind === "request") {
      const song = String(data.song || "").trim();
      if (!song) return err("rqerr", "Type the song you want.");
      const result = await SB.from("song_requests").insert({ song, note: String(data.note || "").trim() });
      if (result.error) return err("rqerr", /slow down/i.test(result.error.message) ? "Wait a minute before your next request." : "Request not sent.");
      $("#view form[data-form=request]")?.reset();
      await requestSync();
      toast("Request sent to the DJ");
      return;
    }
    if (kind === "show") {
      if (!isAdmin(me)) return;
      const clean = (key) => String(data[key] || "").replace(/[|\r\n]/g, " ").trim();
      const start = Number(clean("start") || NaN), end = Number(clean("end") || NaN);
      if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || start >= end || end > 24) return err("eerr", "Use whole hours. The end must be after the start.");
      if (!clean("title")) return err("eerr", "Enter the show title.");
      const others = daySlots(schedDay).filter((row) => row[0] !== showEdit);
      if (others.some((row) => start < row[1] && end > row[0])) return err("eerr", "That time overlaps another show.");
      const editing = showEdit !== null;
      showEdit = null;
      await saveSlots([...others, [start, end, clean("title"), clean("host"), clean("about")]], editing ? "Show updated" : "Show added");
      return;
    }
    if (kind === "band") {
      if (!isAdmin(me)) return;
      const clean = (key) => String(data[key] || "").trim();
      if (!clean("name")) return err("eerr", "Enter the band name.");
      if (clean("url") && !safeHttpUrl(clean("url"))) return err("eerr", "The link must start with https://");
      const band = { id: bandEdit || String(Date.now()), name: clean("name"), genre: clean("genre"), about: clean("about"), url: clean("url") };
      band.image = data.removephoto === "1" ? "" : bandList().find((row) => row.id === bandEdit)?.image || "";
      const photo = form.photo?.files?.[0];
      if (photo?.size) {
        const small = await fileData(photo, 900);
        if (!small) return err("eerr", "That file is not a readable image. Use JPG or PNG.");
        band.image = await upl("partners", small);
      }
      const bands = bandEdit ? bandList().map((row) => (row.id === bandEdit ? band : row)) : [...bandList(), band];
      bandEdit = null;
      await saveSite({ bands }, "Band saved");
      return;
    }
    if (kind === "site") {
      if (!isAdmin(me)) return;
      const text = (key) => String(data[key] || "").trim();
      const bad = ["wk", "sat", "sun"].some((key) => text(key).split("\n").filter((line) => line.trim()).length !== parseSlots(text(key)).length);
      if (bad) return toast("Check the schedule lines: 18-21 | Title | Host | Description");
      const site = { ...(S.station.site || {}), headline: text("headline"), lead: text("lead"), about: text("about"), schedule: { wk: text("wk"), sat: text("sat"), sun: text("sun") } };
      const old = S.station.site || {};
      site.chart = text("chart");
      site.chartPrev = site.chart === (old.chart || "") ? old.chartPrev || "" : old.chart || "";
      const result = await SB.from("station").update({ site }).eq("id", 1);
      if (result.error) throw result.error;
      await sbDone();
      toast("Site content saved");
      return;
    }
    if (kind === "station") {
      if (!isAdmin(me)) return;
      const result = await SB.from("station").update({
        mount: String(data.mount || "").trim()
      }).eq("id", 1);
      if (result.error) throw result.error;
      await sbDone();
      toast("Stream settings saved");
      return;
    }
    if (kind === "words") {
      if (!isAdmin(me)) return;
      const result = await SB.from("station").update({ blocked_words: String(data.words || "") }).eq("id", 1);
      if (result.error) throw result.error;
      await sbDone();
      toast("Blocked list saved");
      return;
    }
    if (kind === "moderate") {
      if (!isAdmin(me)) return err("merr", "Only admins can do this.");
      const target = U(String(data.id || ""));
      if (!canModerateUser(target)) return err("merr", "You cannot moderate this account.");
      const mode = data.mode === "ban" ? "ban" : "kick";
      const reason = String(data.reason || "").trim().slice(0, 200);
      const hours = mode === "kick" ? Math.max(1, Math.min(720, parseInt(data.hours, 10) || 24)) : 0;
      const { error } = await SB.rpc("moderate_user", { p_user: target.id, p_action: mode, p_hours: hours, p_reason: reason });
      if (error) {
        if (/moderate_user/i.test(String(error.message || "")) && /find|exist|cache/i.test(String(error.message || ""))) {
          return err("merr", "Run the updated schema.sql in Supabase first to enable kick and ban.");
        }
        throw error;
      }
      modal(null);
      await sbDone();
      toast(mode === "ban" ? `${target.name} was banned` : `${target.name} was kicked for ${hours >= 24 ? `${Math.round(hours / 24)} day${hours >= 48 ? "s" : ""}` : `${hours} hour`}`);
      return;
    }
    if (kind === "content") {
      if (!me || !["dj", "admin", "developer"].includes(me.role)) return err("cterr", "Only DJs and admins can add contents.");
      if (S.contentsReady === false) return err("cterr", "Run the updated schema.sql in Supabase first to enable contents.");
      const title = String(data.title || "").trim();
      if (title.length < 2 || title.length > 100) return err("cterr", "Enter a title (2 to 100 characters).");
      const contentKind = CONTENT_KINDS.some(([value]) => value === data.kind) ? data.kind : "";
      if (!contentKind) return err("cterr", "Choose a content type.");
      const about = String(data.about || "").trim();
      if (about.length > 280) return err("cterr", "Keep the description under 280 characters.");
      let url = "";
      if (String(data.url || "").trim()) {
        url = safeHttpUrl(data.url);
        if (!url || url.length > 300) return err("cterr", "Enter a full link starting with http:// or https:// (300 characters max).");
      }
      let thumb = "";
      if (String(data.thumb || "").trim()) {
        thumb = safeImageUrl(data.thumb, false);
        if (!thumb || thumb.length > 300) return err("cterr", "The cover image must be a full http(s) link (300 characters max).");
      }
      const row = { title, kind: contentKind, about, url, thumb_url: thumb };
      if (isAdmin(me)) row.featured = data.featured === "1";
      const insert = contentEdit
        ? await SB.from("contents").update(row).eq("id", contentEdit)
        : await SB.from("contents").insert({ ...row, created_by: me.id });
      if (insert.error) throw insert.error;
      form.reset();
      contentFilter = "all";
      await sbDone();
      toast(contentEdit ? "Content updated" : "Content published");
      contentEdit = null;
      render();
      return;
    }
    if (kind === "partner") {
      if (!isAdmin(me)) return err("pterr", "Only admins and the developer can manage partners.");
      if (S.partnersReady === false) return err("pterr", "Run the updated schema.sql in Supabase first to enable partners.");
      const id = String(data.id || "").trim();
      const editingPartner = id ? (S.partners || []).find((partner) => partner.id === id) : null;
      if (id && !editingPartner) return err("pterr", "That partner no longer exists. Reload the page and try again.");
      const name = String(data.name || "").trim();
      if (name.length < 2 || name.length > 80) return err("pterr", "Enter a partner name (2 to 80 characters).");
      const kind = PARTNER_KINDS.some(([value]) => value === data.kind) ? data.kind : "";
      if (!kind) return err("pterr", "Choose a partner type.");
      const about = String(data.about || "").trim();
      if (about.length > 280) return err("pterr", "Keep the description under 280 characters.");
      const rawUrl = String(data.url || "").trim();
      let url = "";
      if (rawUrl) {
        url = safeHttpUrl(rawUrl);
        if (!url) return err("pterr", "Enter a full website link starting with http:// or https://.");
        if (url.length > 200) return err("pterr", "Keep the website link under 200 characters.");
      }
      const record = { name, kind, about, url, featured: data.featured === "1" };
      if (editingPartner) {
        record.logo_url = editingPartner.logo || null;
        if (data.removelogo === "1") record.logo_url = null;
      }
      const logoFile = form.logo?.files?.[0];
      if (logoFile && logoFile.size) {
        if (!LOGO_TYPES.includes(String(logoFile.type || "").toLowerCase())) {
          return err("pterr", "Logo must be a PNG, JPG, WebP, or GIF image.");
        }
        if (logoFile.size > LOGO_MAX_BYTES) return err("pterr", "Logo must be 1 MB or smaller.");
        try {
          record.logo_url = await uplRaw("partners", logoFile, me.id);
        } catch (uploadError) {
          const uploadMessage = String(uploadError?.message || "").toLowerCase();
          if (uploadMessage.includes("bucket not found") || uploadMessage.includes("row-level security")) {
            return err("pterr", "Could not upload the logo. Run the updated schema.sql (it adds the partners storage bucket), then try again.");
          }
          throw uploadError;
        }
      }
      if (editingPartner) {
        const result = await SB.from("partners").update(record).eq("id", editingPartner.id);
        if (result.error) return err("pterr", authError(result.error));
      } else {
        record.created_by = me.id;
        const result = await SB.from("partners").insert(record);
        if (result.error) return err("pterr", authError(result.error));
      }
      partnerEdit = null;
      await sbDone();
      toast(editingPartner ? "Partner updated" : "Partner added");
      return;
    }
    if (kind === "access") {
      if (!isDev(me)) return err("aerr", "Only the developer account can change the access term.");
      const raw = String(data.amount ?? "").trim();
      const amount = Number(raw);
      const unit = data.unit === "days" ? "days" : data.unit === "months" ? "months" : "";
      if (!unit) return err("aerr", "Choose days or months for the access term.");
      const max = accessTermMax(unit);
      if (!/^\d+$/.test(raw) || !Number.isInteger(amount) || amount < 1 || amount > max) {
        return err("aerr", unit === "days" ? "Enter a whole number of days from 1 to 365." : "Enter a whole number of months from 1 to 60.");
      }
      const wasExpired = systemExpired();
      const { error } = await SB.rpc("set_access_term", { p_amount: amount, p_unit: unit });
      if (error) throw error;
      await sbDone();
      toast(`${wasExpired ? "System reactivated" : "Access term restarted"} for ${termLabel(amount, unit)}`);
      return;
    }
  } catch (error) {
    const message = authError(error);
    const target = kind === "post" ? "perr" : kind === "gpost" ? "gerr" : kind === "event" ? "eerr" : kind === "partner" ? "pterr" : kind === "access" ? "aerr" : kind === "content" ? "cterr" : ["login", "signup", "reset", "newpass", "moderate"].includes(kind) ? "merr" : "";
    if (target) err(target, message);
    else toast(message);
  } finally {
    setFormBusy(form, false);
  }
}

function fileData(file, max) {
  return new Promise((resolve) => {
    if (!file || !file.size) return resolve(null);
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        try {
          const ratio = Math.min(1, max / image.width);
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(image.width * ratio);
          canvas.height = Math.round(image.height * ratio);
          canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", 0.82));
        } catch (e) {
          resolve(null);
        }
      };
      image.onerror = () => resolve(null);
      image.src = reader.result;
    };
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}

/* ---------- init ---------- */

/* Loading screen (red jeepney) — hide once the first render is ready */
const KK_LOAD_START = Date.now();
function hideLoader() {
  const el = document.getElementById("kk-loader");
  if (!el || el.classList.contains("is-done")) return;
  const wait = Math.max(0, 700 - (Date.now() - KK_LOAD_START));
  setTimeout(() => {
    el.classList.add("is-done");
    setTimeout(() => el.remove(), 600);
  }, wait);
}
setTimeout(hideLoader, 12000);

async function init() {
  try {
    const stored = localStorage.getItem("kk-theme");
    const initial = stored || document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    applyTheme(initial);
  } catch (e) {}
  bindGlobalEvents();
  try {
    const savedVolume = localStorage.getItem("kk-vol");
    const volume = $("#vol");
    if (savedVolume && volume) volume.value = savedVolume;
    playing = sessionStorage.getItem("kk-play") === "1";
  } catch (e) {}
  setPlayBtn();
  if (SB) {
    await sbBoot();
  } else {
    window.SB_ERR = "The Supabase client library could not load. Check your connection and refresh the page.";
    S = emptyState();
  }
  render();
  hideLoader();
  if (systemLocked() && playing) {
    playing = false;
    try {
      sessionStorage.setItem("kk-play", "0");
    } catch (e) {}
    if (audio) audio.pause();
    setPlayBtn();
  }
  if (RECOVERY_LINK && !window.SB_SETUP && !window.SB_ERR) {
    modal("newpass");
    try {
      history.replaceState(null, "", location.pathname + location.search);
    } catch (e) {}
  }
  setInterval(tick, 1000);
  setInterval(pollLive, 30000);
  setInterval(chatSync, 4000);
  setInterval(requestSync, 5000);
  videoSync();
  requestSync();
  if (playing) streamSync();
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
}

init().catch((error) => {
  console.error(error);
  if (!S) S = emptyState();
  window.SB_ERR = error?.message || String(error);
  render();
  hideLoader();
});

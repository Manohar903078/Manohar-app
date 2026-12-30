/* Learn C Language - single page app */
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const LS = {
  get(k, d) { try { const v = localStorage.getItem("lc_" + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem("lc_" + k, JSON.stringify(v)); } catch {} },
};
const THEMES = [["#60a5fa", "#2563eb"], ["#34d399", "#047857"], ["#fb923c", "#c2410c"], ["#22d3ee", "#0e7490"], ["#f87171", "#dc2626"], ["#facc15", "#a16207"]];
const D = { theory: [], pq: null, prog: [], iq: null, ia: {} };
const S = { user: LS.get("user", null), theory: LS.get("theory", {}), done: LS.get("done", {}), set: LS.get("set", { theme: 0, mode: "dark" }), last: LS.get("last", null), code: LS.get("code", null), view: "home", arg: null, ctx: null, hist: [], depth: 0 };

const toast = (m) => { const t = $("#toast"); t.textContent = m; t.className = "show"; clearTimeout(toast.t); toast.t = setTimeout(() => (t.className = ""), 2400); };
function applyTheme() {
  const [a, b] = THEMES[S.set.theme] || THEMES[0], r = document.documentElement.style, light = S.set.mode === "light";
  r.setProperty("--accent", light ? b : a); r.setProperty("--accent2", b); document.documentElement.dataset.mode = S.set.mode;
  document.querySelector('meta[name=theme-color]').content = light ? "#f4f7fb" : "#0b0f17";
}
async function jget(u) { const r = await fetch(u); if (!r.ok) throw new Error(u); return r.json(); }
async function post(u, b) { const r = await fetch(u, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || "Server error"); return j; }

// ---------- progress ----------
const progress = () => {
  const t = Object.keys(S.theory).length / (D.theory.length || 20), p = Object.keys(S.done).length / (D.prog.length || 100);
  return Math.min(100, Math.round(t * 60 + p * 40));
};
const LEVELS = ["Seedling", "Beginner", "Explorer", "Coder", "Builder", "Problem Solver", "Debugger", "Specialist", "Expert", "Master", "C Queen"];
const level = () => { const p = progress(); return { n: Math.floor(p / 10) + (p >= 100 ? 0 : 1), name: LEVELS[Math.floor(p / 10)] }; };

// ---------- syntax highlight ----------
function hl(code) {
  const KW = "auto break case char const continue default do double else enum extern float for goto if int long register return short signed sizeof static struct switch typedef union unsigned void volatile while";
  const re = new RegExp(`(\\/\\*[\\s\\S]*?\\*\\/|\\/\\/[^\\n]*)|("(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*')|(^\\s*#\\s*\\w+)|\\b(${KW.split(" ").join("|")})\\b|\\b(\\d+\\.?\\d*f?)\\b`, "gm");
  let out = "", last = 0, m;
  while ((m = re.exec(code))) {
    out += esc(code.slice(last, m.index));
    const cls = m[1] ? "c" : m[2] ? "s" : m[3] ? "p" : m[4] ? "k" : "n";
    out += `<span class="${cls}">${esc(m[0])}</span>`; last = m.index + m[0].length;
  }
  return out + esc(code.slice(last));
}

// ---------- illustrations (inline SVG) ----------
const ART = {
  book: `<svg viewBox="0 0 100 100"><defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff7eb6"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient></defs><rect x="14" y="18" width="72" height="64" rx="10" fill="url(#a)"/><rect x="24" y="26" width="52" height="48" rx="6" fill="#fff" opacity=".92"/><path d="M32 40h36M32 50h36M32 60h22" stroke="#8b5cf6" stroke-width="4" stroke-linecap="round"/><circle cx="78" cy="24" r="9" fill="#ffd36e"/><path d="M74 24l3 3 5-6" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`,
  code: `<svg viewBox="0 0 100 100"><rect x="10" y="18" width="80" height="58" rx="10" fill="#150c25" stroke="#ff7eb6" stroke-width="3"/><circle cx="21" cy="28" r="3" fill="#ff7eb6"/><circle cx="31" cy="28" r="3" fill="#ffd36e"/><circle cx="41" cy="28" r="3" fill="#5eead4"/><path d="M30 48l-9 8 9 8M70 48l9 8-9 8M54 44l-8 24" stroke="#5eead4" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="34" y="82" width="32" height="6" rx="3" fill="#8b5cf6"/></svg>`,
  play: `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="38" fill="#8b5cf6"/><circle cx="50" cy="50" r="38" fill="none" stroke="#ff7eb6" stroke-width="6" stroke-dasharray="120 120" stroke-linecap="round"/><path d="M42 34l26 16-26 16z" fill="#fff"/><circle cx="82" cy="20" r="6" fill="#ffd36e"/></svg>`,
  chat: `<svg viewBox="0 0 100 100"><rect x="12" y="16" width="52" height="38" rx="14" fill="#ff7eb6"/><path d="M26 54l-4 14 16-14z" fill="#ff7eb6"/><rect x="38" y="42" width="50" height="36" rx="14" fill="#8b5cf6"/><path d="M74 78l6 12-18-12z" fill="#8b5cf6"/><path d="M24 30h28M24 40h18M52 56h26M52 66h16" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>`,
  cap: `<svg viewBox="0 0 100 100"><path d="M50 22L10 42l40 20 40-20z" fill="#8b5cf6"/><path d="M26 54v16c0 6 48 6 48 0V54L50 66z" fill="#ff7eb6"/><path d="M90 42v22" stroke="#ffd36e" stroke-width="4" stroke-linecap="round"/><circle cx="90" cy="68" r="5" fill="#ffd36e"/></svg>`,
  go: `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="#ff7eb6" opacity=".25"/><circle cx="50" cy="38" r="12" fill="#ffd9ec"/><path d="M26 82c2-18 14-26 24-26s22 8 24 26z" fill="#8b5cf6"/><rect x="34" y="60" width="32" height="20" rx="4" fill="#150c25"/><path d="M42 66l-4 4 4 4M58 66l4 4-4 4" stroke="#5eead4" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`,
};

// ---------- router ----------
function lcPush() { try { history.pushState({ lc: 1 }, ""); } catch (e) {} }
function go(view, arg, push = true) {
  if (view === "compiler" && arg !== "ctx") S.ctx = null;
  if (push) {
    if (view === S.view && arg === S.arg) return;
    S.hist.push([S.view, S.arg]); S.depth++; lcPush();
  }
  S.view = view; S.arg = arg; render(); window.scrollTo(0, 0);
}
// UI back arrow: use real browser history so the phone back button and the arrow always agree
function back() { if (S.depth > 0) history.back(); else go("home", null, false); }
window.go = go; window.back = back;
// overlays (terminal, chat) take one history entry each, so phone back closes them first
const OV = {};
window.ovOpen = (name, closer) => { OV[name] = closer; S.hist.push(["__" + name, null]); S.depth++; lcPush(); };
window.ovClose = (name) => { const t = S.hist[S.hist.length - 1]; if (t && t[0] === "__" + name) history.back(); else if (OV[name]) { const f = OV[name]; delete OV[name]; f(); } };
// Phone back button: one screen at a time. One spare entry sits at the bottom so the app asks before exiting.
document.addEventListener("click", () => { if (!S.armed) { S.armed = 1; lcPush(); } }, { once: true, capture: true });
window.addEventListener("popstate", () => {
  if (!S.user) return;
  if (S.depth > 0) {
    S.depth--; const h = S.hist.pop();
    if (h && h[0].startsWith("__")) { const n = h[0].slice(2), f = OV[n]; delete OV[n]; if (f) f(); }
    else if (h) go(h[0], h[1], false); else go("home", null, false);
  } else if (!S.exitWarn) { S.exitWarn = 1; lcPush(); toast("Press back again to exit"); setTimeout(() => { S.exitWarn = 0; }, 2000); }
  else history.back();
});
const IC = {
  home: '<path d="M3 11l9-8 9 8v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z"/>',
  book: '<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z"/><path d="M4 21V5"/>',
  code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
  play: '<path d="M7 4l13 8-13 8z"/>',
  chat: '<path d="M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z"/>',
  cap: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  chev: '<path d="M9 5l7 7-7 7"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
};
const svgi = (k, z = 24) => `<svg width="${z}" height="${z}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;
const NAV = [["home", "home", "Home"], ["course", "book", "Learn"], ["compiler", "code", "Practice"], ["settings", "user", "Profile"]];
const navFor = (v) => ({ theory: "course", topic: "course", programs: "course", plist: "course", prog: "course", interview: "course", ilist: "course", college: "course" }[v] || v);
function shell(inner) {
  const cur = navFor(S.view);
  return inner + `<nav class="nav">${NAV.map(([v, i, l]) => `<button class="${cur === v ? "on" : ""}" onclick="go('${v}',null)">${svgi(i)}${l}</button>`).join("")}</nav>`;
}
const hdr = (t, extra = "") => `<div class="top"><button class="back" onclick="back()">←</button><h2>${t}</h2>${extra}</div>`;

function render() {
  const a = $("#app"); applyTheme();
  if (!S.user) return (a.innerHTML = loginView());
  const v = { home, course, theory: theoryList, topic: topicView, programs: progTopics, plist: progList, prog: progView, compiler: compilerView, interview: interviewSecs, ilist: interviewList, college: collegeView, settings: settingsView }[S.view] || home;
  a.className = S.view === "compiler" ? "full" : "";
  a.innerHTML = S.view === "compiler" ? v() : shell(v());
  document.querySelectorAll("pre[data-hl]").forEach((p) => { p.innerHTML = hl(p.textContent); p.removeAttribute("data-hl"); });
  if (S.view === "login") return;
  const f = $("[data-after]"); if (f) new Function("return " + f.dataset.after)()();
  showAd(); kbFit();
}

// ---------- ADS (small banner, only on browsing screens; never in quiz/compiler/program/chat/settings) ----------
const AD_KEY = "9c0dc95e2432435cfa9e37aa8723c769", AD_VIEWS = ["home", "course", "theory", "topic", "prog", "programs", "plist", "interview", "ilist", "college"];
function showAd() {
  try {
    const old = document.getElementById("adBox"); if (old) old.remove();
    if (!S.user || !AD_VIEWS.includes(S.view) || !navigator.onLine) return;
    const box = document.createElement("div");
    box.id = "adBox"; box.style.cssText = "display:flex;justify-content:center;align-items:center;margin:" + (S.view === "prog" ? 70 : 24) + "px auto 90px;width:320px;max-width:100%;height:50px;overflow:hidden";
    const fr = document.createElement("iframe");
    fr.title = "Advertisement"; fr.width = 320; fr.height = 50; fr.setAttribute("scrolling", "no"); fr.style.cssText = "border:0;width:320px;height:50px;background:transparent";
    fr.srcdoc = '<!doctype html><html><body style="margin:0;background:transparent"><script>atOptions={"key":"' + AD_KEY + '","format":"iframe","height":50,"width":320,"params":{}};<\/script><script data-cfasync="false" src="https://bauval.org/22/' + AD_KEY + '"><\/script></body></html>';
    box.appendChild(fr); const app = $("#app"), nav = app.querySelector("nav.nav"); app.insertBefore(box, nav || null);
  } catch (e) {}
}

// ---------- LOGIN ----------
const L = { step: 0, country: "", email: "", q: "", sent: null, busy: false, msg: null };
let COUNTRIES = [];
function countries() {
  if (COUNTRIES.length) return COUNTRIES;
  try {
    const dn = new Intl.DisplayNames(["en"], { type: "region" }), A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    for (const x of A) for (const y of A) { const c = x + y; let n; try { n = dn.of(c); } catch { continue; } if (n && n !== c && !/Unknown|Region/.test(n)) COUNTRIES.push(n); }
  } catch {}
  if (COUNTRIES.length < 150) COUNTRIES = ["India", "United States", "United Kingdom", "Canada", "Australia", "Germany", "France", "Japan", "China", "Brazil", "Nepal", "Bangladesh", "Sri Lanka", "Pakistan", "Singapore", "UAE", "South Africa", "Nigeria", "Kenya", "Egypt"];
  return (COUNTRIES = [...new Set(COUNTRIES)].sort());
}
function loginView() {
  const dots = `<div class="steps">${[0, 1, 2].map((i) => `<i class="${i <= L.step ? "on" : ""}"></i>`).join("")}</div>`;
  const msg = L.msg ? `<div class="msg ${L.msg[0]}">${esc(L.msg[1])}</div>` : "";
  let body = "";
  if (L.step === 0) {
    const list = countries().filter((c) => c.toLowerCase().includes(L.q.toLowerCase()));
    body = `<h3>Select your country</h3><input class="field" id="cq" placeholder="🔍 Search country…" value="${esc(L.q)}" oninput="L.q=this.value;cl()" autocomplete="off">
      <div class="cl" id="cl">${clHtml(list)}</div>
      <div class="btns" style="margin:18px 0"><button class="btn" style="width:100%" ${L.country ? "" : "disabled"} onclick="L.step=1;L.msg=null;render()">Next →</button>
      <button class="btn sec" style="width:100%" ${L.country ? "" : "disabled"} onclick="guestIn()">Continue without login</button></div>`;
  } else if (L.step === 1) {
    body = `<h3>Your Gmail address</h3><p class="muted">Country: <b>${esc(L.country)}</b> · <a href="#" onclick="L.step=0;render();return false" style="color:var(--accent)">change</a></p>
      <input class="field" id="em" type="email" inputmode="email" placeholder="you@gmail.com" value="${esc(L.email)}" autocomplete="email">${msg}
      <div class="btns" style="margin:18px 0"><button class="btn" style="width:100%" ${L.busy ? "disabled" : ""} onclick="sendOtp()">${L.busy ? "Sending…" : "Send OTP"}</button></div>
      <div id="gwrap" style="display:none"><div class="muted" style="text-align:center;margin:6px 0">— or —</div><div id="gbtn" style="display:flex;justify-content:center;min-height:44px"></div></div>`;
    setTimeout(gInit, 0);
  } else {
    body = `<h3>Enter the 6-digit code</h3><p class="muted">We sent it to <b>${esc(L.email)}</b></p>
      ${L.sent && L.sent.dev ? `<div class="msg ok">Demo mode: your code is <b>${L.sent.devOtp}</b></div>` : ""}
      <div class="otp">${[0, 1, 2, 3, 4, 5].map((i) => `<input maxlength="1" inputmode="numeric" data-i="${i}" oninput="otpIn(this)" onkeydown="otpKey(event,this)" onpaste="otpPaste(event)">`).join("")}</div>${msg}
      <div class="btns" style="margin:12px 0"><button class="btn" style="width:100%" onclick="verify()">Verify & Start</button>
      <button class="btn sec" style="width:100%" onclick="L.step=1;L.msg=null;render()">Change e-mail</button></div>`;
  }
  return `<div class="login"><div class="hero"><div class="hero-row" style="justify-content:center"><div><h1>Learn C Language</h1><small>Theory • Programs • Compiler • Interviews</small></div></div></div>${dots}${body}</div>`;
}
const clHtml = (list) => list.map((c) => `<button class="${c === L.country ? "on" : ""}" onclick="L.country=this.dataset.c;cl()" data-c="${esc(c)}">${c === L.country ? "✅ " : ""}${esc(c)}</button>`).join("") || `<div class="muted" style="padding:14px">No match</div>`;
window.cl = () => { const list = countries().filter((c) => c.toLowerCase().includes(L.q.toLowerCase())); $("#cl").innerHTML = clHtml(list); document.querySelectorAll(".login .btns .btn").forEach((b) => { b.disabled = !L.country; }); };
window.guestIn = () => { S.user = { email: "guest@learnc.app", country: L.country, token: "" }; LS.set("user", S.user); S.view = "home"; S.hist = []; S.depth = 0; render(); toast("Welcome! 🎉"); };
window.sendOtp = async () => {
  L.email = $("#em").value.trim(); L.msg = null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(L.email)) { L.msg = ["bad", "Enter a valid e-mail address."]; return render(); }
  L.busy = true; render();
  try { L.sent = await post("/api/send-otp", { email: L.email }); L.step = 2; L.msg = null; } catch (e) { L.msg = ["bad", e.message]; }
  L.busy = false; render();
};
// ---------- Google Sign-In (shown only when the server has GOOGLE_CLIENT_ID) ----------
let GCID;
window.gInit = async () => {
  try {
    if (GCID === undefined) GCID = (await (await fetch("/api/config")).json()).googleClientId || "";
    const box = $("#gbtn"); if (!GCID || !box) return;
    if (!window.google || !google.accounts) await new Promise((ok, no) => { const s = document.createElement("script"); s.src = "https://accounts.google.com/gsi/client"; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
    google.accounts.id.initialize({ client_id: GCID, callback: gDone });
    google.accounts.id.renderButton(box, { theme: "filled_blue", size: "large", shape: "pill", text: "continue_with", width: 280 });
    $("#gwrap").style.display = "block";
  } catch {}
};
window.gDone = async (resp) => {
  try { const r = await post("/api/google", { credential: resp.credential }); S.user = { email: r.email, country: L.country, token: r.token }; LS.set("user", S.user); S.view = "home"; S.hist = []; S.depth = 0; render(); toast("Welcome! 🎉"); }
  catch (e) { L.msg = ["bad", e.message]; render(); }
};
window.otpIn = (el) => { el.value = el.value.replace(/\D/g, ""); if (el.value && el.nextElementSibling) el.nextElementSibling.focus(); };
window.otpKey = (e, el) => { if (e.key === "Backspace" && !el.value && el.previousElementSibling) el.previousElementSibling.focus(); };
window.otpPaste = (e) => { const t = (e.clipboardData.getData("text") || "").replace(/\D/g, "").slice(0, 6); if (!t) return; e.preventDefault(); document.querySelectorAll(".otp input").forEach((x, i) => (x.value = t[i] || "")); };
window.verify = async () => {
  const code = [...document.querySelectorAll(".otp input")].map((x) => x.value).join("");
  if (code.length !== 6) { L.msg = ["bad", "Enter all 6 digits."]; return render(); }
  try { const r = await post("/api/verify-otp", { email: L.email, code }); S.user = { email: L.email, country: L.country, token: r.token }; LS.set("user", S.user); S.view = "home"; S.hist = []; S.depth = 0; render(); toast("Welcome! 🎉"); }
  catch (e) { L.msg = ["bad", e.message]; render(); }
};

// ---------- HOME ----------
const COURSES = [
  { ab: "C", name: "C Language", sub: "20 topics · 2062 Qs", c: "#60a5fa", live: 1 },
  { ab: "Py", name: "Python", sub: "Basics to projects", c: "#facc15" },
  { ab: "DS", name: "DSA", sub: "Structures + algorithms", c: "#34d399" },
  { ab: "JS", name: "JavaScript", sub: "Web programming", c: "#facc15" },
  { ab: "&lt;/&gt;", name: "HTML &amp; CSS", sub: "Build web pages", c: "#fb923c" },
];
function home() {
  const p = progress(), l = S.last, nm = esc(S.user.email.split("@")[0]);
  return `<div class="ch"><div class="ch-top"><span class="ch-hi">Hi, ${nm}</span><button class="av" onclick="go('settings')" aria-label="Profile">${esc(nm.charAt(0) || "U")}</button></div>
  <h1>What will you learn today?</h1>
  <button class="sbox" onclick="PS.topic=0;PS.q='';PS.page=0;go('plist',0)">${svgi("search", 20)}Search programs, topics, questions</button>
  <button class="cont" onclick="resume()"><div class="cont-r"><div><div class="cont-k">${l ? "Continue learning" : "Start learning"}</div><div class="cont-t">${l ? esc(l.label) : "C Language · Topic 1"}</div></div><span class="cont-p">${svgi("play", 18)}</span></div><div class="cont-b"><div class="bar"><i style="width:${p}%"></i></div><b>${p}%</b></div></button>
  <div class="sec-h"><b>Courses</b><span>${COURSES.length} courses</span></div>
  <div class="cgrid">${COURSES.map((c) => `<button class="cc ${c.live ? "live" : ""}" style="--c:${c.c}" onclick="${c.live ? "go('course')" : "toast('" + c.name.replace(/&amp;/g, "and") + " is coming soon')"}"><div class="cc-t"><span class="cc-i">${c.ab}</span><span class="cpill ${c.live ? "live" : ""}">${c.live ? "Live" : "Soon"}</span></div><div><b>${c.name}</b><small>${c.sub}</small></div></button>`).join("")}
  <button class="cc more" onclick="toast('More courses are on the way')">${svgi("plus")}More courses</button></div></div>`;
}
function course() {
  const p = progress(), lv = level(), th = Object.keys(S.theory).length, pg = Object.keys(S.done).length;
  const row = (go_, ic, t, sub) => `<button class="row" onclick="${go_}"><div class="em">${svgi(ic)}</div><div class="tx"><b>${t}</b><small>${sub}</small></div><span class="chev">${svgi("chev", 20)}</span></button>`;
  return hdr("C Language") + `<div class="chero" style="--c:#60a5fa"><div class="chero-r"><span class="cc-i">C</span><div><h3>C Language</h3><p>Level ${lv.n} · ${lv.name}</p></div></div><div class="cont-b"><div class="bar"><i style="width:${p}%"></i></div><b>${p}%</b></div></div>
  <div class="list">
    ${row("go('theory')", "book", "Theory Notes", `${th}/${D.theory.length} topics passed · video, notes, quiz`)}
    ${row("go('programs')", "code", "Programs", `${pg}/${D.prog.length || 100} solved`)}
    ${row("go('compiler')", "play", "C Compiler", "Write and run code")}
    ${row("go('interview')", "chat", "Interview Q&amp;A", "2000 questions")}
    ${S.user.country === "India" ? row("go('college')", "cap", "Your College", "Important questions &amp; sample paper") : ""}
  </div>`;
}
window.share = async () => { const d = { title: "Learn C Language", text: "Learn C with theory, 2000 programs, an online compiler and interview Q&A!", url: location.origin }; try { if (navigator.share) await navigator.share(d); else { await navigator.clipboard.writeText(d.text + " " + d.url); toast("Link copied"); } } catch {} };
const remember = (view, arg, label) => { S.last = { view, arg, label }; LS.set("last", S.last); };
window.resume = () => { if (S.last) go(S.last.view, S.last.arg); else go("theory"); };

// ---------- SETTINGS ----------
function settingsView() {
  return hdr("Settings") + `<div class="card"><h3>🎨 Colour theme</h3><div class="sw">${THEMES.map((t, i) => `<button class="${S.set.theme === i ? "on" : ""}" style="background:linear-gradient(135deg,${t[0]},${t[1]})" onclick="S.set.theme=${i};LS.set('set',S.set);render()"></button>`).join("")}</div>
  <h3 style="margin-top:20px">🌗 Mode</h3><div class="btns" style="margin:0"><button class="btn ${S.set.mode === "dark" ? "" : "sec"}" onclick="S.set.mode='dark';LS.set('set',S.set);render()">Dark</button><button class="btn ${S.set.mode === "light" ? "" : "sec"}" onclick="S.set.mode='light';LS.set('set',S.set);render()">Light</button></div></div>
  <div class="card"><h3>📣 Share &amp; feedback</h3><div class="btns" style="margin:0"><button class="btn sec" onclick="share()">Share app</button><button class="btn sec" onclick="location.href='mailto:support@learnc.app?subject=Learn C feedback'">Send feedback</button></div></div>
  <div class="card"><h3>👤 Account</h3><p class="muted">${esc(S.user.email)}<br>${esc(S.user.country)}</p><button class="btn sec" onclick="logout()">Log out</button></div>
  <div class="card"><h3>♻️ Progress</h3><button class="btn sec" onclick="if(confirm('Reset all progress?')){S.theory={};S.done={};S.last=null;LS.set('theory',{});LS.set('done',{});LS.set('last',null);toast('Progress reset');render()}">Reset progress</button></div>`;
}
window.logout = () => { localStorage.removeItem("lc_user"); S.user = null; L.step = 0; L.sent = null; L.msg = null; render(); };

// ---------- THEORY ----------
function theoryList() {
  return hdr("Theory Notes") + `<div class="list">${D.theory.map((t) => `<button class="row ${S.theory[t.id] ? "done" : ""}" onclick="go('topic',${t.id})"><div class="em">${S.theory[t.id] ? svgi("check", 20) : t.id}</div><div class="tx"><b>${esc(t.title)}</b><small>${(D.vid || {})[t.id] ? "Video · " : ""}Notes · ${t.quiz.length}-question quiz</small></div><span class="badge ${S.theory[t.id] ? "ok" : ""}">${S.theory[t.id] ? "Passed" : "Learn"}</span></button>`).join("")}</div>`;
}
const QZ = { i: 0, score: 0, picked: null, run: false };
function topicView() {
  const t = D.theory.find((x) => x.id === S.arg); remember("topic", t.id, `Theory: ${t.title}`);
  const next = D.theory.find((x) => x.id === t.id + 1);
  const vid = (D.vid || {})[t.id];
  const video = vid ? `<div class="vid"><iframe src="https://www.youtube-nocookie.com/embed/${esc(vid)}?rel=0&modestbranding=1&playsinline=1" title="${esc(t.title)} video" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe></div>` : `<div class="vid soon"><div>${svgi("play", 32)}<b>Video coming soon</b><small>Read the notes below</small></div></div>`;
  return hdr(`${t.id}. ${esc(t.title)}`) + video + `<div class="card"><div class="notes">${t.html}</div></div>
  <div class="card" id="quiz">${quizHtml(t)}</div>
  <div class="btns">${next ? `<button class="btn sec" onclick="QZ.run=false;go('topic',${next.id},false)">Next topic →</button>` : ""}</div>`;
}
function quizHtml(t) {
  if (S.theory[t.id] && !QZ.run) return `<h3>✅ Topic completed</h3><p class="muted">You passed this quiz. Want to try again?</p><button class="btn sec" onclick="QZ.run=true;QZ.i=0;QZ.score=0;QZ.picked=null;$('#quiz').innerHTML=quizHtml(D.theory.find(x=>x.id===${t.id}))">Retake quiz</button>`;
  if (!QZ.run) return `<h3>📝 Test yourself</h3><p class="muted">Pass this ${t.quiz.length}-question quiz to count this topic in your progress. You need every answer right.</p><button class="btn" onclick="QZ.run=true;QZ.i=0;QZ.score=0;QZ.picked=null;$('#quiz').innerHTML=quizHtml(D.theory.find(x=>x.id===${t.id}))">Start quiz</button>`;
  if (QZ.i >= t.quiz.length) {
    const ok = QZ.score === t.quiz.length;
    if (ok && !S.theory[t.id]) { S.theory[t.id] = true; LS.set("theory", S.theory); }
    return `<h3>${ok ? "🎉 Perfect! Topic passed" : "Almost there"}</h3><p class="muted">Score: ${QZ.score}/${t.quiz.length}${ok ? "" : " — read the notes again and retry."}</p><button class="btn" onclick="QZ.run=true;QZ.i=0;QZ.score=0;QZ.picked=null;$('#quiz').innerHTML=quizHtml(D.theory.find(x=>x.id===${t.id}))">${ok ? "Retake" : "Try again"}</button>`;
  }
  const q = t.quiz[QZ.i];
  return `<div class="muted">Question ${QZ.i + 1} of ${t.quiz.length}</div><div class="q" style="margin:8px 0">${esc(q.q)}</div>` +
    q.opts.map((o, k) => `<button class="opt ${QZ.picked == null ? "" : k === q.a ? "good" : k === QZ.picked ? "wrong" : ""}" ${QZ.picked != null ? "disabled" : ""} onclick="pick(${t.id},${k})">${esc(o)}</button>`).join("") +
    (QZ.picked != null ? `<button class="btn" style="margin-top:8px" onclick="QZ.i++;QZ.picked=null;$('#quiz').innerHTML=quizHtml(D.theory.find(x=>x.id===${t.id}))">Continue</button>` : "");
}
window.pick = (id, k) => { const t = D.theory.find((x) => x.id === id); QZ.picked = k; if (k === t.quiz[QZ.i].a) QZ.score++; $("#quiz").innerHTML = quizHtml(t); };

// ---------- PROGRAMS ----------
function progTopics() {
  const P = D.pq.topics, have = {}; D.prog.forEach((x) => (have[x.topic] = (have[x.topic] || 0) + 1));
  const total = D.pq.items.length;
  return hdr("Programs · " + total) + `<div class="list"><button class="row" onclick="PS.topic=0;PS.q='';PS.page=0;go('plist',0)"><div class="em">🔎</div><div class="tx"><b>All programs</b><small>Search across all ${total}</small></div></button>${P.map((t) => `<button class="row" onclick="PS.topic=${t.no};PS.q='';PS.page=0;go('plist',${t.no})"><div class="em">${String(t.no).padStart(2, "0")}</div><div class="tx"><b>${esc(t.title)}</b><small>${t.level} · Q${t.range[0]}–${t.range[1]}${have[t.no] ? ` · ${have[t.no]} with solutions` : ""}</small></div></button>`).join("")}</div>`;
}
const PS = { topic: 0, q: "", page: 0 }, PPER = 25;
const PSTOP = new Set("a an the to of and or in on for with using use by from is are be it its this that write program programs c code simple given test least three different sample inputs input check before processing invalid display print show find whether number numbers".split(" "));
const pstem = (w) => (w.length > 4 && /(ing|ed)$/.test(w) ? w.replace(/(ing|ed)$/, "") : w.length > 3 && w.endsWith("s") ? w.slice(0, -1) : w);
const ptok = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, " ").split(" ").filter(Boolean);
let PIDX = null;
function plIndex() {
  if (PIDX) return PIDX;
  const pg = new Map(D.prog.map((p) => [p.id, p]));
  PIDX = D.pq.items.map((x) => {
    const p = pg.get(x.id) || {}, g = p.logic || {};
    const aimTxt = [g.aim, g.logic, ...(g.steps || []), ...((g.notes || []).map((n) => n[1]))].join(" ");
    return { x, qa: [...new Set(ptok(x.q).map(pstem))], aa: [...new Set(ptok(aimTxt).map(pstem))], ca: [...new Set(ptok(p.code || "").map(pstem))], qn: ptok(x.q).join(" ") };
  });
  return PIDX;
}
// does the typed word w match the word t? (same word, word start, typed longer than word, or small spelling difference like parentheses / parenthesis)
function pwm(w, t) {
  if (w === t) return true;
  if (w.length >= 2 && t.startsWith(w)) return true;
  if (t.length >= 3 && w.length > t.length && w.startsWith(t) && w.length - t.length <= 3) return true;
  if (w.length >= 5 && t.length >= 5) { let k = 0; const m = Math.min(w.length, t.length); while (k < m && w[k] === t[k]) k++; if (k >= Math.max(4, Math.ceil(m * 0.7)) && Math.abs(w.length - t.length) <= 3) return true; }
  return false;
}
const pany = (w, arr) => { for (let i = 0; i < arr.length; i++) if (pwm(w, arr[i])) return true; return false; };
function plistItems() {
  const base = D.pq.items.filter((x) => !PS.topic || x.topic === PS.topic);
  const raw = PS.q.trim(); if (!raw) return base;
  const idn = raw.replace(/^#?\s*(?:program\s*)?/i, "");
  if (/^\d+$/.test(idn)) { const hit = base.filter((x) => String(x.id) === idn); if (hit.length) return hit; }
  const all = ptok(raw), full = all.join(" "), terms = all.filter((w) => !PSTOP.has(w)).map(pstem), use = terms.length ? terms : all.map(pstem);
  if (!use.length) return base;
  const out = []; let best = 0;
  for (const e of plIndex()) {
    if (PS.topic && e.x.topic !== PS.topic) continue;
    let score;
    if (e.qn === full) score = 100;
    else if (full.length > 3 && (e.qn.includes(full) || full.includes(e.qn))) score = 50;
    else {
      let sum = 0;
      for (const w of use) { if (pany(w, e.qa)) sum += 1; else if (pany(w, e.aa)) sum += 0.7; else if (pany(w, e.ca)) sum += 0.25; }
      score = sum / use.length;
    }
    if (score > 0) { out.push([score, e.x]); if (score > best) best = score; }
  }
  const keep = best >= 0.75 ? 0.4 : 0;   // any single word shows its questions; for long queries drop the weak matches
  return out.filter((r) => r[0] >= keep).sort((a, b) => b[0] - a[0] || a[1].q.length - b[1].q.length || a[1].id - b[1].id).map((r) => r[1]);
}
function plBody() {
  const all = plistItems(), pages = Math.max(1, Math.ceil(all.length / PPER));
  PS.page = Math.min(PS.page, pages - 1);
  const items = all.slice(PS.page * PPER, PS.page * PPER + PPER), solved = new Set(D.prog.map((p) => p.id));
  return `<div class="list">${items.map((x) => `<button class="row" onclick="go('prog',${x.id})"><div class="em" style="font-size:14px;font-weight:700">${x.id}</div><div class="tx"><b style="font-weight:500">${esc(x.q)}</b></div><span class="badge ${S.done[x.id] ? "ok" : ""}">${S.done[x.id] ? "✓" : solved.has(x.id) ? "Code" : "Try"}</span></button>`).join("") || `<p class="muted" style="padding:0 18px">No programs found. Try fewer or different words.</p>`}</div>
  <div class="pager"><button class="btn sec" ${PS.page ? "" : "disabled"} onclick="PS.page--;plRefresh();scrollTo(0,0)">← Prev</button><span class="muted">${PS.page + 1} / ${pages}</span><button class="btn sec" ${PS.page < pages - 1 ? "" : "disabled"} onclick="PS.page++;plRefresh();scrollTo(0,0)">Next →</button></div>`;
}
let plTimer = 0;
window.plRefresh = () => { const b = $("#plbody"); if (b) b.innerHTML = plBody(); };
window.plType = (v) => { PS.q = v; PS.page = 0; clearTimeout(plTimer); plTimer = setTimeout(plRefresh, 120); };
function progList() {
  PS.topic = S.arg || 0;
  const t = PS.topic ? D.pq.topics.find((x) => x.no === PS.topic) : null;
  return hdr(t ? esc(t.title) : "All programs") + `<input class="field search" placeholder="🔍 Search programs… (e.g. palindrome, or paste the full question)" value="${esc(PS.q)}" oninput="plType(this.value)" autocomplete="off"><div id="plbody">${plBody()}</div>`;
}
function progView() {
  const q = D.pq.items.find((x) => x.id === S.arg), p = D.prog.find((x) => x.id === q.id);
  remember("prog", q.id, `Program ${q.id}: ${q.q.slice(0, 40)}…`);
  return hdr(`Program ${q.id}`) + `<div class="card"><div class="q">${esc(q.q)}</div></div>` + (p
    ? `<div class="card"><h3>💻 Code</h3><pre>${hl(p.code)}</pre>${p.stdin ? `<div class="muted">Sample input:</div><pre>${esc(p.stdin)}</pre>` : ""}<h3>📤 Sample output</h3><pre class="out">${esc(p.output)}</pre></div>`
    : `<div class="card"><p class="muted">The solution for this question is being added. Try writing it yourself in the compiler!</p></div>`) +
    `<div class="btns">${p ? `<button class="btn" onclick="runProg(${q.id})">▶ Run</button><button class="btn sec" onclick="openIn(${q.id})">✏️ Edit & run</button>${p.logic ? `<button class="btn sec" id="lgb" onclick="toggleLogic()">💡 Logic</button>` : ""}` : `<button class="btn" onclick="openIn(${q.id})">✏️ Write it yourself</button>`}</div><div class="btns">${q.id > 1 ? `<button class="btn sec" onclick="go('prog',${q.id - 1},false)">← Prev</button>` : ""}${q.id < D.pq.items[D.pq.items.length - 1].id ? `<button class="btn sec" onclick="go('prog',${q.id + 1},false)">Next →</button>` : ""}</div>` + (p && p.logic ? logicCard(p.logic) : "");
}
function logicCard(g) {
  const li = (t) => { const m = /^(Step\s*\d+)\s*[:.\-]\s*(.*)$/i.exec(t); return m ? `<li><b>${esc(m[1])}:</b> ${esc(m[2])}</li>` : `<li>${esc(t)}</li>`; };
  return `<div class="card" id="lgc" style="display:none"><h3>💡 Logic</h3>
    ${g.aim ? `<p><b>Aim:</b> ${esc(g.aim)}</p>` : ""}${g.logic ? `<p><b>Logic:</b> ${esc(g.logic)}</p>` : ""}
    ${g.steps && g.steps.length ? `<h4 style="margin:12px 0 6px;color:var(--accent)">Steps</h4><ul style="padding-left:18px;line-height:1.6;margin:0">${g.steps.map(li).join("")}</ul>` : ""}
    ${g.notes && g.notes.length ? `<h4 style="margin:12px 0 6px;color:var(--accent)">Notes</h4><ul style="padding-left:18px;line-height:1.6;margin:0">${g.notes.map((n) => `<li><code>${esc(n[0])}</code> — ${esc(n[1])}</li>`).join("")}</ul>` : ""}</div>`;
}
window.toggleLogic = () => { const c = document.getElementById("lgc"), b = document.getElementById("lgb"); if (!c) return; const open = c.style.display === "none"; c.style.display = open ? "" : "none"; if (b) b.classList.toggle("sec", !open); if (open) c.scrollIntoView({ behavior: "smooth", block: "nearest" }); };
window.runProg = (id) => { const p = D.prog.find((x) => x.id === id); S.ctx = id; termOpen(p.code, `Program ${id}`, id); };
window.openIn = (id) => { const p = D.prog.find((x) => x.id === id); S.ctx = id; S.code = { code: p ? p.code : `#include <stdio.h>\n\nint main(void)\n{\n    /* ${D.pq.items.find((x) => x.id === id).q.replace(/\*\//g, "")} */\n\n    return 0;\n}\n`, stdin: "" }; go("compiler", "ctx"); };

// ---------- COMPILER (full page editor + full screen interactive terminal) ----------

// ---------- keep the compiler's button row (Tab { } ( ) ; ...) just above the on-screen keyboard ----------
function kbFit() {
  try {
    const a = document.getElementById("app"), vv = window.visualViewport; if (!a) return;
    if (!vv || !a.classList.contains("full")) { ["position", "left", "right", "top", "height", "width", "zIndex"].forEach((k) => (a.style[k] = "")); document.documentElement.style.overflow = ""; return; }
    // fixed box that always equals the part of the screen above the keyboard -> button row sits right on top of the keyboard
    a.style.position = "fixed"; a.style.left = "0"; a.style.right = "0"; a.style.width = "100%"; a.style.zIndex = "5";
    a.style.top = Math.round(vv.offsetTop) + "px"; a.style.height = Math.round(vv.height) + "px";
    document.documentElement.style.overflow = "hidden";
  } catch (e) {}
}
document.addEventListener("focusin", () => { kbFit(); setTimeout(kbFit, 120); setTimeout(kbFit, 350); setTimeout(kbFit, 700); });
document.addEventListener("focusout", () => { setTimeout(kbFit, 120); setTimeout(kbFit, 400); setTimeout(kbFit, 800); });
setInterval(() => { const a = document.getElementById("app"); if (a && a.classList.contains("full")) kbFit(); }, 400);
if (window.visualViewport) { visualViewport.addEventListener("resize", kbFit); visualViewport.addEventListener("scroll", kbFit); }
window.addEventListener("orientationchange", () => setTimeout(kbFit, 300));
const TEMPLATE = `#include <stdio.h>\n#include <conio.h>\n\nvoid main()\n{\n    clrscr();\n    printf("Hello, World!");\n    getch();\n}\n`;
const SYMS = ["{", "}", "(", ")", "[", "]", ";", '"', "'", "<", ">", "#", "&", "*", "=", "+", "-", "/", "\\", "%", "!", ",", ".", "|"];
function compilerView() {
  const c = S.code || LS.get("code", { code: TEMPLATE, stdin: "" });
  return `<div class="cp-top"><button class="back" onclick="back()">←</button><h2>C Compiler</h2><button class="tbtn" onclick="if(confirm('Reset to the Hello World template?')){S.code={code:TEMPLATE,stdin:''};S.ctx=null;render()}">Reset</button><button class="btn run" onclick="runCode()">▶ Run</button></div>
  <textarea class="cp-edit" id="code" spellcheck="false" autocapitalize="off" autocorrect="off" autocomplete="off" oninput="saveCode()" onkeydown="edKey(event)">${esc(c.code)}</textarea>
  <div class="cp-syms"><button onmousedown="event.preventDefault()" onclick="ins('    ')">Tab</button>${SYMS.map((x) => `<button onmousedown="event.preventDefault()" onclick="ins(this.textContent)">${esc(x)}</button>`).join("")}</div>`;
}
window.ins = (t) => { const e = $("#code"); if (!e) return; const a = e.selectionStart, b = e.selectionEnd; e.setRangeText(t, a, b, "end"); e.focus(); saveCode(); };
window.edKey = (ev) => {
  const e = ev.target;
  if (ev.key === "Tab") { ev.preventDefault(); ins("    "); }
  else if (ev.key === "Enter") {      // keep indentation, like a real editor
    const a = e.selectionStart, line = e.value.slice(0, a).split("\n").pop(), ind = (line.match(/^\s*/) || [""])[0] + (/\{\s*$/.test(line) ? "    " : "");
    ev.preventDefault(); ins("\n" + ind);
  }
};
window.saveCode = () => { const e = $("#code"); S.code = { code: e ? e.value : (S.code || {}).code || "", stdin: "" }; LS.set("code", S.code); };
window.runCode = () => { saveCode(); termOpen(S.code.code, S.ctx ? `Program ${S.ctx}` : "C Compiler", S.ctx, ""); };

// ----- terminal -----
const T = { id: null, pos: 0, running: false, ctx: null, code: "", hist: [], hi: 0 };
function termEl() {
  let t = $("#term");
  if (!t) {
    t = document.createElement("div"); t.id = "term";
    t.innerHTML = `<div class="term-top"><button class="back" onclick="termClose()">←</button><h2 id="tt">Program</h2><span id="tst" class="badge"></span><button class="tbtn stop" id="tstop" onclick="termStop()">■ Stop</button><button class="tbtn" id="trerun" onclick="termRestart()">↻ Run again</button></div>
      <div id="thint" class="term-hint"></div><pre id="tout" class="term-out"></pre>
      <div class="term-in"><input id="tin" placeholder="Type input here, then press Enter ⏎" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send"><button class="tbtn eof" onclick="termEof()" title="End of input (Ctrl+D)">EOF</button><button class="btn" onclick="termSend()">Send</button></div>`;
    document.body.appendChild(t);
    $("#tin", t).addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); termSend(); }
      else if (e.key === "ArrowUp" && T.hist.length) { T.hi = Math.max(0, T.hi - 1); e.target.value = T.hist[T.hi] || ""; e.preventDefault(); }
      else if (e.key === "ArrowDown" && T.hist.length) { T.hi = Math.min(T.hist.length, T.hi + 1); e.target.value = T.hist[T.hi] || ""; e.preventDefault(); }
    });
    if (window.visualViewport) { const f = () => { t.style.height = window.visualViewport.height + "px"; t.style.top = window.visualViewport.offsetTop + "px"; }; window.visualViewport.addEventListener("resize", f); window.visualViewport.addEventListener("scroll", f); f(); }
  }
  return t;
}
const tput = (txt, cls) => { const o = $("#tout"); if (!txt) return; const stick = o.scrollHeight - o.scrollTop - o.clientHeight < 60; if (cls) { const sp = document.createElement("span"); sp.className = cls; sp.textContent = txt; o.appendChild(sp); } else o.appendChild(document.createTextNode(txt)); if (stick) o.scrollTop = o.scrollHeight; };
const tstatus = (txt, cls = "") => { const b = $("#tst"); b.textContent = txt; b.className = "badge " + cls; };
function termOpen(code, title, ctx, hint) {
  T.code = code; T.ctx = ctx || null;
  const t = termEl(); if (!OV.term) ovOpen("term", doTermClose); t.classList.add("on"); document.documentElement.style.overflow = "hidden";
  $("#tt").textContent = title;
  const sample = ctx ? (D.prog.find((x) => x.id === ctx) || {}).stdin : "";
  $("#thint").innerHTML = sample ? `💡 Sample input: <b>${esc(sample.replace(/\n/g, " ⏎ "))}</b> — but you can type any value you like.` : "";
  $("#thint").style.display = sample ? "block" : "none";
  termStart();
}
async function termStart() {
  T.running = false; const old = T.id; T.id = null; if (old) post("/api/run/stop", { id: old }).catch(() => {});
  $("#tout").textContent = ""; tstatus("Compiling…"); setBtns(true); $("#tin").value = ""; $("#tin").disabled = false;
  try {
    const r = await post("/api/run/start", { code: T.code });
    if (r.stage === "compile") { tput("Compile error\n\n", "te"); tput(r.errors + "\n", "te"); tstatus("Compile error", "bad"); setBtns(false); $("#tin").disabled = true; return; }
    T.id = r.id; T.pos = 0; T.running = true; tstatus("Running", "ok"); setBtns(true); $("#tin").focus(); pollLoop(r.id);
  } catch (e) { tput(e.message + "\n", "te"); tstatus("Error", "bad"); setBtns(false); $("#tin").disabled = true; }
}
function setBtns(running) { $("#tstop").style.display = running ? "" : "none"; $("#trerun").style.display = running ? "none" : ""; }
async function pollLoop(id) {
  let fails = 0;
  while (T.id === id && T.running) {
    try {
      const r = await post("/api/run/poll", { id, pos: T.pos }); fails = 0;
      if (T.id !== id) return;
      tput(r.out); T.pos = r.pos;
      if (r.done) { T.running = false; if (r.note) tput("\n" + r.note + "\n", "td"); else tput(`\n[Program finished with exit code ${r.code}]\n`, "td"); tstatus(r.code === 0 && !r.note ? "Finished" : "Stopped", r.code === 0 && !r.note ? "ok" : "bad"); setBtns(false); $("#tin").disabled = true;
        if (r.code === 0 && !r.note && T.ctx && !S.done[T.ctx]) { S.done[T.ctx] = true; LS.set("done", S.done); toast("Program " + T.ctx + " solved ✅"); }
        return; }
    } catch (e) {
      if (/ended/i.test(e.message) || ++fails > 3) { if (T.id === id) { T.running = false; tput("\n[Connection lost]\n", "td"); tstatus("Stopped", "bad"); setBtns(false); $("#tin").disabled = true; } return; }
      await new Promise((r) => setTimeout(r, 600));
    }
  }
}
window.termSend = () => {
  const i = $("#tin"); if (!T.running || !T.id) return; const v = i.value; i.value = "";
  if (v.trim()) { T.hist.push(v); T.hi = T.hist.length; }
  tput(v + "\n", "ti"); post("/api/run/input", { id: T.id, text: v }).catch(() => {}); i.focus();
};
window.termEof = () => { if (T.running && T.id) { tput("^D\n", "ti"); post("/api/run/input", { id: T.id, eof: true }).catch(() => {}); } };
window.termStop = () => { if (T.id) post("/api/run/stop", { id: T.id }).catch(() => {}); };
window.termRestart = () => termStart();
const doTermClose = () => { const id = T.id; T.running = false; T.id = null; if (id) post("/api/run/stop", { id }).catch(() => {}); $("#term").classList.remove("on"); document.documentElement.style.overflow = ""; render(); };
window.termClose = () => ovClose("term");

// ---------- INTERVIEW ----------
function interviewSecs() {
  const cnt = {}; D.iq.items.forEach((x) => (cnt[x.sec] = (cnt[x.sec] || 0) + 1));
  return hdr("Interview Q&A · 2000") + `<div class="list"><button class="row" onclick="IL.sec=0;IL.q='';IL.page=0;go('ilist',0)"><div class="em">🔎</div><div class="tx"><b>All questions</b><small>Search across all 2000</small></div></button>${D.iq.sections.map((s, i) => `<button class="row" onclick="IL.sec=${i + 1};IL.q='';IL.page=0;go('ilist',${i + 1})"><div class="em">${s.no}</div><div class="tx"><b>${esc(s.title)}</b><small>${cnt[i + 1] || 0} questions</small></div></button>`).join("")}</div>`;
}
const IL = { sec: 0, q: "", page: 0, open: null }, PER = 20;
function ilistItems() { const q = IL.q.toLowerCase(); return D.iq.items.filter((x) => (!IL.sec || x.sec === IL.sec) && (!q || x.q.toLowerCase().includes(q))); }
function interviewList() {
  const title = IL.sec ? D.iq.sections[IL.sec - 1].title : "All questions", all = ilistItems(), pages = Math.max(1, Math.ceil(all.length / PER));
  IL.page = Math.min(IL.page, pages - 1);
  const items = all.slice(IL.page * PER, IL.page * PER + PER);
  return hdr(esc(title)) + `<input class="field search" placeholder="🔍 Search questions…" value="${esc(IL.q)}" onchange="IL.q=this.value;IL.page=0;render()">
  <div class="list">${items.map((x) => { const a = D.ia[x.id]; return `<div class="card" style="margin:0;padding:14px 16px"><div class="q"><span class="muted">${x.id}.</span> ${esc(x.q)}</div>${IL.open === x.id ? `<div class="ans">${a ? esc(a).replace(/\n/g, "<br>") : `<span class="muted">Answer for this question is being added.</span>`}</div>` : ""}<button class="badge" style="margin-top:10px" onclick="IL.open=IL.open===${x.id}?null:${x.id};render()">${IL.open === x.id ? "Hide answer" : "Show answer"}</button></div>`; }).join("") || `<p class="muted">No questions found.</p>`}</div>
  <div class="pager"><button class="btn sec" ${IL.page ? "" : "disabled"} onclick="IL.page--;IL.open=null;render();scrollTo(0,0)">← Prev</button><span class="muted">${IL.page + 1} / ${pages}</span><button class="btn sec" ${IL.page < pages - 1 ? "" : "disabled"} onclick="IL.page++;IL.open=null;render();scrollTo(0,0)">Next →</button></div>
  ${S.user.country === "India" ? `<div class="btns"><button class="btn" onclick="go('college')">🎓 Your College</button></div>` : ""}`;
}

// ---------- COLLEGE / UNIVERSITY PAPERS (India only) ----------
const CS = Object.assign({ state: "Andhra Pradesh", name: "", kind: "B.Tech", uni: "jntuk", set: 0 }, LS.get("college2", {}), { shown: false });
const COLLEGE_Q = ["What is the difference between a compiler and an interpreter?", "Explain the structure of a C program with an example.", "Explain data types and format specifiers in C.", "Explain the different types of operators in C with examples.", "Explain if, if-else, nested if and switch statements.", "Differentiate between while, do-while and for loops.", "What is an array? Explain one- and two-dimensional arrays.", "Explain string handling functions with examples.", "What is a pointer? Explain pointer arithmetic and double pointers.", "Differentiate between call by value and call by reference.", "What is recursion? Write a program to find the factorial using recursion.", "Explain storage classes: auto, register, static and extern.", "Differentiate between structure and union.", "Explain malloc(), calloc(), realloc() and free().", "Explain file handling functions in C with examples.", "Write a C program to check whether a number is prime.", "Write a C program to reverse a number / string and check for a palindrome.", "Write a C program to sort an array using bubble sort.", "Write a C program for matrix multiplication.", "Write a C program to find the Fibonacci series up to n terms.", "What are preprocessor directives? Explain #define and #include.", "What is a command line argument?"];
const saveCS = () => LS.set("college2", { state: CS.state, name: CS.name, kind: CS.kind, uni: CS.uni, set: CS.set });
const apUnis = () => ((D.col && D.col.unis) || []).filter((u) => u.courses.includes(CS.kind));
function paperHtml(p, college, uni) {
  let n = 0;
  const body = p.parts.map((pt) => { n = 0; return `<div class="pp-part"><div class="pp-ph">${esc(pt.name)}</div><div class="pp-note">${esc(pt.note)}</div>` +
    (pt.units ? pt.units.map((u) => { n++; return `<div class="pp-unit">${esc(u.unit)}</div><div class="pp-q"><b>${n}.</b> (a) ${esc(u.either[0])}</div><div class="pp-or">OR</div><div class="pp-q"><b>&nbsp;&nbsp;&nbsp;</b> (b) ${esc(u.either[1])}</div>`; }).join("")
      : pt.qs.map((q) => `<div class="pp-q"><b>${++n}.</b> ${esc(q)}</div>`).join("")) + `</div>`; }).join("");
  return `<div class="paper" id="paper"><div class="pp-head"><div class="pp-uni">${esc(uni)}</div><div class="pp-col">${esc(college)}</div><div class="pp-course">${esc(p.course)}</div><div class="pp-title">${esc(p.title)}</div><div class="pp-meta"><span>Time: ${esc(p.time)}</span><span>Max. Marks: ${p.marks}</span></div></div>${body}<div class="pp-end">*** All the best ***</div></div>`;
}
function paperText(p, college, uni) {
  let n = 0; const L = [uni.toUpperCase(), college, p.course, p.title, `Time: ${p.time}      Max. Marks: ${p.marks}`, ""];
  p.parts.forEach((pt) => { n = 0; L.push(pt.name, pt.note, ""); if (pt.units) pt.units.forEach((u) => { n++; L.push(u.unit, `${n}. (a) ${u.either[0]}`, "   OR", `   (b) ${u.either[1]}`, ""); }); else pt.qs.forEach((q) => L.push(`${++n}. ${q}`)); L.push(""); });
  return L.join("\n");
}
const UNI_SITES = [[/jntu.*k|kakinada/i, "https://jntuk.edu.in"], [/jntu.*a|anantapur/i, "https://jntua.ac.in"], [/jntu.*gv|gurajada|vizianagaram/i, "https://jntugv.edu.in"], [/venkateswara|svu/i, "https://svuniversity.edu.in"], [/andhra univ/i, "https://andhrauniversity.edu.in"], [/nagarjuna/i, "https://www.nagarjunauniversity.ac.in"], [/rayalaseema/i, "https://rayalaseemauniversity.ac.in"], [/krishna/i, "https://krishnauniversity.ac.in"], [/adikavi|nannaya/i, "https://www.aknu.edu.in"]];
function paperLinksHtml(uniName, collegeName, isAP) {
  const gq = (t) => "https://www.google.com/search?q=" + encodeURIComponent(t);
  const site = (UNI_SITES.find((x) => x[0].test(uniName || "")) || [])[1];
  const kind = CS.kind;
  const btns = [];
  if (site) btns.push(`<a class="btn" style="text-decoration:none;text-align:center" target="_blank" rel="noopener" href="${site}">🏛️ ${esc(uniName)} official site</a>`);
  btns.push(`<a class="btn ${site ? "sec" : ""}" style="text-decoration:none;text-align:center" target="_blank" rel="noopener" href="${gq((uniName || collegeName) + " " + kind + " C programming previous question papers")}">🔎 Previous question papers</a>`);
  if (collegeName) btns.push(`<a class="btn sec" style="text-decoration:none;text-align:center" target="_blank" rel="noopener" href="${gq(collegeName + " " + kind + " question papers C programming")}">🎓 ${esc(collegeName)} papers</a>`);
  return `<div class="card"><h3>📚 Previous year papers</h3><p class="muted" style="font-size:13px">${isAP ? "Papers are set by your university, so open your university's page." : "Search the papers of your university / college."} They open in your browser (internet needed).</p><div style="display:grid;gap:10px;margin-top:10px">${btns.join("")}</div></div>`;
}
function collegeView() {
  const ap = CS.state === "Andhra Pradesh", n = CS.name.trim(), col = D.col;
  const unis = apUnis(); if (ap && !unis.find((u) => u.id === CS.uni) && unis.length) CS.uni = unis[0].id;
  const form = `<div class="card"><h3>Your college details</h3>
  <label class="muted">State</label><select class="field" onchange="CS.state=this.value;CS.shown=false;saveCS();render()"><option ${ap ? "selected" : ""}>Andhra Pradesh</option><option ${ap ? "" : "selected"}>Other state</option></select>
  ${ap && col ? `<label class="muted">Your university</label><select class="field" onchange="CS.uni=this.value;CS.shown=false;saveCS()">${unis.map((u) => `<option value="${u.id}" ${u.id === CS.uni ? "selected" : ""}>${esc(u.name)}</option>`).join("")}</select>` : ""}
  <label class="muted">College name</label><input class="field" id="cn" placeholder="Enter your college name" value="${esc(CS.name)}" oninput="CS.name=this.value">
  <label class="muted">Course</label><div class="btns" style="margin:6px 0 12px"><button class="btn ${CS.kind === "B.Tech" ? "" : "sec"}" onclick="CS.kind='B.Tech';CS.shown=false;render()">B.Tech</button><button class="btn ${CS.kind === "Degree" ? "" : "sec"}" onclick="CS.kind='Degree';CS.shown=false;render()">Degree</button></div>
  <div class="btns" style="margin:14px 0 0"><button class="btn" style="width:100%" onclick="showCollege()">Show</button></div></div>`;
  if (!CS.shown || !n) return hdr("Your College 🎓") + form;
  const kind = CS.kind;
  if (ap && col) {
    const u = col.unis.find((x) => x.id === CS.uni) || col.unis[0], papers = col.papers[kind], p = papers[CS.set % papers.length];
    return hdr("Your College 🎓") + form + `<div class="card"><h3>${esc(n)}</h3><p class="muted">${esc(kind)} · ${esc(u.short)} · C Programming</p></div>
    ${paperLinksHtml(u.name, n, true)}<div class="card"><h3>📄 Model question paper</h3><p class="muted" style="font-size:13px">Prepared in the typical exam pattern of ${esc(kind)} C Programming. It is a practice (model) paper, not an official past paper of the university.</p>
    <div class="btns" style="margin:10px 0">${papers.map((_, i) => `<button class="btn ${i === CS.set % papers.length ? "" : "sec"}" onclick="CS.set=${i};saveCS();render()">Paper ${i + 1}</button>`).join("")}</div>
    ${paperHtml(p, n, u.name)}
    <div class="btns" style="margin:14px 0 0"><button class="btn" onclick="printPaper()">⬇️ Download PDF</button><button class="btn sec" onclick="downloadTxt()">⬇️ Download text</button></div></div>
    <div class="card"><h3>⭐ Important questions</h3>${col.important[kind].map((g) => `<h4 style="margin:14px 0 6px;color:var(--accent)">${esc(g.unit)}</h4><ol style="padding-left:20px;line-height:1.6;margin:0">${g.qs.map((q) => `<li>${esc(q)}</li>`).join("")}</ol>`).join("")}
    <div class="btns" style="margin:14px 0 0"><button class="btn sec" onclick="downloadQ()">⬇️ Download questions</button></div></div>`;
  }
  return hdr("Your College 🎓") + form + paperLinksHtml("", n, false) + `<div class="card"><h3>${esc(n)}</h3><p class="muted">${esc(kind)} · C Programming</p><h3 style="margin-top:14px">⭐ Important questions</h3><ol style="padding-left:20px;line-height:1.6">${COLLEGE_Q.map((q) => `<li>${esc(q)}</li>`).join("")}</ol>
  <div class="btns" style="margin:14px 0 0"><button class="btn sec" onclick="downloadQ()">⬇️ Download questions</button></div></div>
  <div class="card"><h3>📄 Sample question paper</h3><pre style="white-space:pre-wrap;font-family:inherit;background:var(--card2);color:var(--text)">${esc(samplePaper(n))}</pre><div class="btns" style="margin:14px 0 0"><button class="btn sec" onclick="downloadTxt()">⬇️ Download text</button></div></div>`;
}
window.showCollege = () => { if (!CS.name.trim()) return toast("Enter your college name"); CS.shown = true; if (CS.state === "Andhra Pradesh" && D.col) { const i = D.col.unis.findIndex((x) => x.id === CS.uni); CS.set = Math.max(i, 0) % 3; } saveCS(); render(); scrollTo(0, 0); };
window.printPaper = () => window.print();
function saveFile(name, text) { try { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); toast("Downloaded"); } catch { toast("Download not supported here"); } }
window.downloadTxt = () => {
  const n = CS.name.trim(), col = D.col;
  if (CS.state === "Andhra Pradesh" && col) { const u = col.unis.find((x) => x.id === CS.uni) || col.unis[0], ps = col.papers[CS.kind]; saveFile(`C_Model_Paper_${CS.set % ps.length + 1}.txt`, paperText(ps[CS.set % ps.length], n, u.name)); }
  else saveFile("C_Sample_Paper.txt", samplePaper(n));
};
window.downloadQ = () => {
  const col = D.col, ap = CS.state === "Andhra Pradesh" && col;
  const t = ap ? col.important[CS.kind].map((g) => g.unit + "\n" + g.qs.map((q, i) => `${i + 1}. ${q}`).join("\n")).join("\n\n") : COLLEGE_Q.map((q, i) => `${i + 1}. ${q}`).join("\n");
  saveFile("C_Important_Questions.txt", `${CS.name.trim()} - ${CS.kind} - Important Questions (C Programming)\n\n` + t);
};
function samplePaper(n) {
  const dg = CS.kind === "Degree";
  return `${n.toUpperCase()}\n${CS.kind.toUpperCase()} — PROGRAMMING IN C (SAMPLE PAPER)\nTime: 3 Hours                    Max Marks: 70\n\nSECTION A — Answer any FIVE (5 × 4 = 20)\n1. What is a token? Name the types of tokens in C.\n2. Differentiate between a compiler and an interpreter.\n3. List the data types and format specifiers in C.\n4. What is the difference between ++a and a++?\n5. Define an array. How is a 2-D array declared?\n6. What is a pointer? Give its syntax.\n7. Explain the use of break and continue.\n8. What is recursion?\n\nSECTION B — Answer any FIVE (5 × 10 = 50)\n9. Explain the structure of a C program with an example.\n10. Explain all operators in C with precedence and associativity.\n11. Explain the control statements (if, if-else, switch) with programs.\n12. Explain looping statements with suitable programs.\n13. Write a program to sort an array using bubble sort.\n14. Explain string functions: strlen, strcpy, strcat, strcmp.\n15. Explain pointers and call by value / call by reference with programs.\n16. Explain structures, unions and ${dg ? "enumerated types" : "nested structures"} with examples.\n17. Explain dynamic memory allocation functions.\n18. Explain file handling operations in C.`;
}

// ---------- boot ----------
async function loadProgs() {
  // programs are stored in 5 smaller files (programs1..5.json); fall back to the old single file
  try {
    const parts = await Promise.all([1, 2, 3, 4, 5].map((i) => jget("/data/programs" + i + ".json")));
    const all = [].concat(...parts);
    if (all.length > 1000) return all;
  } catch (e) {}
  return jget("/data/programs.json");
}
(async function boot() {
  applyTheme();
  $("#app").innerHTML = `<div style="display:grid;place-items:center;height:100vh"><div class="ring" style="--p:60"><div>…</div></div></div>`;
  try {
    const [th, pq, pr, iq] = await Promise.all([jget("/data/theory.json"), jget("/data/practice_q.json"), loadProgs(), jget("/data/interview_q.json")]);
    D.theory = th; D.pq = pq; D.prog = pr; D.iq = iq;
    // add realloc() and free() to the Dynamic Memory Allocation topic (same style as malloc()/calloc()), only if they are not there yet
    try {
      const dm = D.theory.find((t) => /dynamic memory/i.test(t.title));
      if (dm) {
        if (!/realloc\(\)/i.test(dm.html)) dm.html += '<p><b>realloc():</b>- | Header file: &lt;alloc.h&gt;</p><p>It is used to change (increase or decrease) the size of a memory block that was already allocated by malloc() or calloc(). The old values are kept.</p><pre class="code">sy:-   void *realloc(void *ptr, size_t newsize);\n\neg:   p=(int *)realloc(p, n*sizeof(int));  //resize the block to n locations</pre><p>NOTE:- If the block cannot be extended in the same place, realloc() allocates a new block, copies the old data into it and frees the old block. It returns NULL if memory is not available.</p>';
        if (!/<b>free\(\)/i.test(dm.html)) dm.html += '<p><b>free():</b>- | Header file: &lt;alloc.h&gt;</p><p>It is used to release (de-allocate) the memory that was allocated by malloc(), calloc() or realloc(), so that the memory can be used again.</p><pre class="code">sy:-   void free(void *ptr);\n\neg:   free(p);\n      p=NULL;   //good practice: avoids a dangling pointer</pre><p>NOTE:- Pass free() only the pointer returned by malloc(), calloc() or realloc(). Freeing the same pointer twice is an error.</p>';
        if (dm.quiz && !dm.quiz.some((q) => /realloc/i.test(q.q))) dm.quiz.push({ q: "Function used to change the size of already allocated memory…", opts: ["realloc()", "malloc()", "free()", "sizeof()"], a: 0 });
      }
    } catch (e) {}
    D.theory.forEach((t) => { if (/calloc\(\)/.test(t.html) && /malloc\(\)/.test(t.html) && !/realloc\(\):/.test(t.html)) t.html += "<p><b>realloc():</b>- | &lt;alloc.h&gt;</p><p>It is used to change (increase or decrease) the size of a memory block which was already allocated by malloc() or calloc(). The old values are kept.</p><pre class=\"code\">sy:-   void *realloc(void *ptr, size_t newsize);\n\neg:   p=(int *)realloc(p, n*sizeof(int));</pre><p>NOTE:- realloc() may move the block to a new place, so always store the returned address in the pointer. If memory is not available it returns NULL. If ptr is NULL, realloc() works like malloc().</p><p><b>free():</b>- | &lt;alloc.h&gt;</p><p>It is used to release (de-allocate) the memory which was allocated by malloc(), calloc() or realloc(), so that it can be used again.</p><pre class=\"code\">sy:-   void free(void *ptr);\n\neg:   free(p);</pre><p>NOTE:- Free only that memory which was allocated dynamically. Do not free the same pointer twice. After free(p) the pointer p becomes a dangling pointer, so assign p=NULL.</p><h4>Program (malloc, realloc and free)</h4><pre class=\"code\">#include &lt;stdio.h&gt;\n#include &lt;conio.h&gt;\n#include &lt;stdlib.h&gt;\nvoid main()\n{\n    int *p, n, i, sum = 0;\n    clrscr();\n    printf(\"Enter number of elements : \");\n    scanf(\"%d\", &amp;n);\n    p = (int *)malloc(n * sizeof(int));      /* step 1: allocate for n integers */\n    if (p == NULL)\n    {\n        printf(\"Memory not available\");\n        getch();\n        exit(0);\n    }\n    printf(\"Enter %d numbers : \", n);\n    for (i = 0; i &lt; n; i++)\n        scanf(\"%d\", &amp;p[i]);\n    n = n + 2;                                /* step 2: need 2 more locations */\n    p = (int *)realloc(p, n * sizeof(int));   /* old values are kept */\n    printf(\"Enter 2 more numbers : \");\n    scanf(\"%d %d\", &amp;p[n - 2], &amp;p[n - 1]);\n    for (i = 0; i &lt; n; i++)\n        sum = sum + p[i];\n    printf(\"Sum of %d numbers = %d\", n, sum);\n    free(p);                                  /* step 3: release the memory */\n    p = NULL;\n    getch();\n}\n</pre>"; });
    const noLab = (s) => String(s).replace(/\s*\((?:college )?lab programs?\)\s*$/i, ""); D.pq.items.forEach((x) => (x.q = noLab(x.q))); D.prog.forEach((x) => { if (x.q) x.q = noLab(x.q); });
    try { D.ia = await jget("/data/interview_a.json"); } catch {}
    try { D.col = await jget("/data/college.json"); } catch {}
    try { D.vid = await jget("/data/videos.json"); } catch { D.vid = {}; }
  } catch (e) { $("#app").innerHTML = `<div class="card">Could not load the study material. Check your internet connection and reload.</div>`; return; }
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
  render();
})();

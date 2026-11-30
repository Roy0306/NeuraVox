/* NeuraVox — app logic. No build step, no dependencies. */
(function () {
"use strict";
const $ = (s, c) => (c || document).querySelector(s);
const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
const root = document.documentElement;
const W = window.KEHDO_W, CATS = window.CATS, ICONS = window.ICONS, SERVICES = window.SERVICES, ART = window.ART || {}, LANGS = window.LANGS, I18N = window.I18N;
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const icon = (n, cls) => `<svg class="ico ${cls || ""}" viewBox="0 0 24 24"><path d="${ICONS[n] || ""}"/></svg>`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const store = {
  get(k, d) { try { const v = localStorage.getItem("nv." + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("nv." + k, JSON.stringify(v)); } catch (e) {} }
};
const byId = id => SERVICES.find(s => s.id === id);
const t = k => I18N.t(k), ST = s => I18N.svc(s), FT = (s, f) => I18N.field(s, f);
let IMGS = [];

let curLang = store.get("lang", "en-IN"); if (!LANGS.some(l => l.code === curLang)) curLang = "en-IN";
I18N.set(curLang);
document.title = window.APP_NAME + ": say it, and it's reported";
$("#brandName").textContent = window.APP_NAME;
$$("path[data-i]").forEach(p => p.setAttribute("d", ICONS[p.dataset.i]));

/* ======================= view mode (animated <-> plain) ======================= */
const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
let view = store.get("view", null) || (reduce ? "plain" : "fluid");
const kill = $("#kill");
function applyView(v) { view = v; root.setAttribute("data-view", v); kill.setAttribute("aria-checked", v === "fluid" ? "true" : "false"); store.set("view", v); }
kill.addEventListener("click", () => {
  const next = view === "fluid" ? "plain" : "fluid";
  const r = kill.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  const w = $("#wipe");
  w.style.background = next === "plain" ? "#f5f4ef" : "#0d0814"; w.style.opacity = 1;
  const a = w.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(160vmax at ${x}px ${y}px)` }], { duration: 700, easing: "cubic-bezier(.7,0,.2,1)", fill: "forwards" });
  a.onfinish = () => {
    applyView(next);
    const f = w.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, delay: 80, fill: "forwards" });
    f.onfinish = () => { w.getAnimations().forEach(x => x.cancel()); w.style.opacity = 0; w.style.clipPath = "circle(0 at 50% 0)"; };
  };
});

/* ======================= reports (saved on this device) ======================= */
const Reports = {
  all() { return store.get("reports", []); },
  save(a) { store.set("reports", a); },
  add(r) { const a = this.all(); a.unshift(r); this.save(a); },
  get(id) { return this.all().find(r => r.id === id); },
  update(id, fn) { const a = this.all(); const r = a.find(x => x.id === id); if (r) { fn(r); this.save(a); } return r; }
};
const fmt = iso => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/* ======================= home ======================= */
const ROWKEY = { emergency: "r_em", area: "r_area", forms: "r_forms", extra: "r_extra", mine: "r_mine" };
function tileHTML(s) {
  const x = ST(s);
  return `<button class="tile" style="--a:${s.colors[0]};--b:${s.colors[1]}" data-id="${s.id}" data-cat="${s.cat}" aria-label="${esc(x.title)}">
    <div class="art">${ART[s.id] || ""}${IMGS.includes(s.id) ? `<img src="assets/img/${s.id}.jpg" alt="">` : ""}</div>
    <span class="badge">${icon(s.icon)}</span>
    <h3>${esc(x.title)}</h3><p>${esc(x.blurb)}</p>
    <span class="go">${icon("arrow")}</span></button>`;
}
function reportTileHTML(r) {
  const col = r.status === "Fixed" ? "#52f0b0" : r.status === "Reopened" ? "#ff4d5e" : "#a78bff";
  const ic = (byId(r.sid) || {}).icon || "file";
  return `<button class="tile mine" style="--a:${col};--b:#6a4bff" data-r="${r.id}" data-cat="mine">
    <span class="badge">${icon(ic)}</span>
    <svg class="tix" viewBox="0 0 24 24"><path d="${ICONS[ic]}"/></svg>
    <span class="st">${esc(r.status)}</span><h3>${esc(r.title)}</h3><p>${esc(r.id)} · ${esc(fmt(r.created))}</p><span class="go">${icon("arrow")}</span></button>`;
}
function renderRows() {
  const order = ["emergency", "area", "forms", "extra"];
  let h = order.map(cat => `<section class="row" id="row-${cat}"><div class="row-h rv"><h2>${esc(t(ROWKEY[cat]))}</h2><span>${esc(t(ROWKEY[cat] + "_s"))}</span></div>
    <div class="track-wrap"><button class="arrow l" aria-label="Scroll left">${icon("left")}</button><div class="track" data-cat="${cat}">${SERVICES.filter(s => s.cat === cat).map(tileHTML).join("")}</div><button class="arrow r" aria-label="Scroll right">${icon("right")}</button></div></section>`).join("");
  h += `<section class="row" id="row-mine"><div class="row-h rv"><h2>${esc(t("r_mine"))}</h2><span>${esc(t("r_mine_s"))}</span></div>
    <div class="track-wrap"><div class="track" id="mineTrack" data-cat="mine"></div></div></section>`;
  $("#rows").innerHTML = h;
  renderMine(); armReveal();
}
function renderMine() {
  const a = Reports.all(), tr = $("#mineTrack"); if (!tr) return;
  tr.innerHTML = a.length ? a.map(reportTileHTML).join("") : `<div class="tile empty"><h3>${esc(t("empty_t"))}</h3><p style="max-height:none;opacity:1;margin-top:.4em">${esc(t("empty_p"))}</p></div>`;
  $$(".tile", tr).forEach((e, i) => { e.classList.add("rv"); e.style.setProperty("--d", (i * .06) + "s"); });
  armReveal();
}
/* scroll reveal + a different colour world per section */
let io = null;
function armReveal() {
  if (!("IntersectionObserver" in window)) { $$(".rv").forEach(e => e.classList.add("in")); return; }
  if (!io) io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const el = e.target; el.classList.add("in"); io.unobserve(el); setTimeout(() => el.classList.remove("rv", "in"), 1400); } }), { threshold: .12, rootMargin: "0px 0px -6% 0px" });
  $$(".tile:not(.rv)").forEach((e, i) => { e.classList.add("rv"); e.style.setProperty("--d", ((i % 6) * .07) + "s"); });
  $$(".rv:not(.in)").forEach(e => io.observe(e));
}
const SECTIONS = ["hero", "row-emergency", "row-area", "row-forms", "row-extra", "row-mine"];
let bgKey = "";
function bgTick() {
  const mid = innerHeight * .5; let key = "hero";
  for (const id of SECTIONS) { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top <= mid) key = id.replace("row-", ""); }
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 6) key = "mine";
  if (key !== bgKey) { bgKey = key; $$(".bg").forEach(b => b.classList.toggle("on", b.dataset.bg === key)); }
}
let tick = false;
addEventListener("scroll", () => { $("#top").classList.toggle("solid", scrollY > 40); if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; bgTick(); }); } }, { passive: true });
addEventListener("resize", bgTick);

function renderSos() {
  $("#sos").innerHTML = [["fire", "p_fire", "#ff2e3d"], ["accident", "p_acc", "#ff8a1f"], ["police", "p_pol", "#6a7bff"], ["wire", "p_wire", "#ffc21a"], ["gas", "p_gas", "#c3ff3d"]]
    .map(p => `<a class="pill" href="#/s/${p[0]}" style="--c:${p[2]}"><span class="dot"></span>${esc(t(p[1]))}</a>`).join("") +
    `<a class="pill" href="tel:112" style="--c:#52f0b0"><span class="dot"></span>${esc(t("p_call"))}</a>`;
}
function applyStatic() {
  $$("[data-t]").forEach(e => { e.textContent = t(e.dataset.t); });
  kill.title = t("view_tip"); kill.setAttribute("aria-label", t("view_tip"));
  root.style.setProperty("--waiting", JSON.stringify(t("waiting")));
}
function buildLangBar() {
  const bar = $("#langBar");
  bar.innerHTML = LANGS.map(l => `<button data-lang="${l.code}" title="${l.name}" aria-pressed="${l.code === curLang}">${l.short}</button>`).join("");
  bar.onclick = e => { const b = e.target.closest("button"); if (b) setLang(b.dataset.lang); };
}
function setLang(code) {
  if (code === curLang) return;
  curLang = code; I18N.set(code); Voice.lang = code; store.set("lang", code);
  $$("#langBar button").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === code ? "true" : "false"));
  applyStatic(); renderRows(); renderSos(); bgTick();
  if (!stage.hidden) { stopListening(); current = ""; route(); }
}

document.addEventListener("click", e => {
  const tl = e.target.closest(".tile[data-id]"); if (tl) { go("#/s/" + tl.dataset.id, true); return; }
  const r = e.target.closest(".tile[data-r]"); if (r) { go("#/r/" + r.dataset.r); return; }
  const ar = e.target.closest(".arrow"); if (ar) { const tr = ar.parentElement.querySelector(".track"); tr.scrollBy({ left: (ar.classList.contains("r") ? 1 : -1) * tr.clientWidth * .8, behavior: "smooth" }); return; }
  const g = e.target.closest("[data-go]"); if (g) { e.preventDefault(); scrollToId(g.dataset.go); return; }
  const b = e.target.closest(".btn"); if (b) { const rc = b.getBoundingClientRect(); b.style.setProperty("--mx", (e.clientX - rc.left) + "px"); b.style.setProperty("--my", (e.clientY - rc.top) + "px"); }
});
document.addEventListener("pointermove", e => { const b = e.target.closest && e.target.closest(".btn"); if (b) { const rc = b.getBoundingClientRect(); b.style.setProperty("--mx", (e.clientX - rc.left) + "px"); b.style.setProperty("--my", (e.clientY - rc.top) + "px"); } }, { passive: true });
function scrollToId(id) {
  const go2 = () => { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: view === "fluid" ? "smooth" : "auto", block: "start" }); };
  if (!$("#stage").hidden) { location.hash = "#/"; setTimeout(go2, 450); } else go2();
}
$("#speakNow").addEventListener("click", () => go("#/ask", true));

/* ======================= voice input ======================= */
let SPK = 0; /* token so a cancelled sentence never starts the mic */
const Voice = {
  lang: curLang, flow: false, tts: store.get("tts", true),
  async init() { try { const r = await fetch("/api/health"); const j = await r.json(); this.flow = !!j.wispr; IMGS = j.images || []; } catch (e) { this.flow = false; } },
  supported() { return this.flow || !!(window.SpeechRecognition || window.webkitSpeechRecognition); },
  start(h) {
    if (this.flow) return this.startFlow(h);
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { h.onError(t("nosr")); return null; }
    const r = new SR(); r.lang = this.lang; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1; let fin = "", errored = false;
    r.onstart = () => h.onState("listening");
    r.onspeechstart = () => h.onState("hearing");
    r.onresult = e => { let it = ""; for (let i = e.resultIndex; i < e.results.length; i++) { const x = e.results[i][0].transcript; if (e.results[i].isFinal) fin += x; else it += x; } h.onText((fin + " " + it).trim(), false); };
    r.onerror = e => {
      if (e.error === "aborted") return; errored = true; h.onState("idle");
      h.onError(e.error === "not-allowed" || e.error === "service-not-allowed" ? t("nomic") : e.error === "no-speech" ? t("nospeech") : e.error === "language-not-supported" ? t("nosr") : "Mic problem (" + e.error + "). " + t("hint_type"));
    };
    r.onend = () => { h.onState("idle"); if (fin.trim()) h.onText(fin.trim(), true); else if (!errored) h.onError(t("nospeech")); };
    try { r.start(); } catch (e) { h.onError(t("nomic")); return null; }
    return { stop: () => { try { r.stop(); } catch (e) {} } };
  },
  /* Wispr Flow API path: record, stop on silence, send 16 kHz WAV to our local server, which calls Wispr Flow. */
  async startFlow(h) {
    let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { h.onError(t("nomic")); return null; }
    const AC = window.AudioContext || window.webkitAudioContext, ctx = new AC(), an = ctx.createAnalyser(); an.fftSize = 1024; ctx.createMediaStreamSource(stream).connect(an);
    const buf = new Uint8Array(an.fftSize), mr = new MediaRecorder(stream), chunks = []; let spoke = false, last = Date.now(); const t0 = last;
    const stop = () => { clearInterval(iv); if (mr.state !== "inactive") mr.stop(); };
    const iv = setInterval(() => {
      an.getByteTimeDomainData(buf); let m = 0; for (let i = 0; i < buf.length; i++) m = Math.max(m, Math.abs(buf[i] - 128));
      const now = Date.now(); if (m > 14) { if (!spoke) h.onState("hearing"); spoke = true; last = now; }
      if ((spoke && now - last > 1400) || now - t0 > 15000) stop();
    }, 100);
    mr.ondataavailable = e => chunks.push(e.data);
    mr.onstop = async () => {
      stream.getTracks().forEach(x => x.stop()); try { ctx.close(); } catch (e) {}
      if (!spoke) { h.onState("idle"); h.onError(t("nospeech")); return; }
      h.onState("thinking");
      try {
        const wav = await toWav16k(new Blob(chunks));
        const res = await fetch("/api/transcribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ audio: wav, language: [this.lang.slice(0, 2)] }) });
        const j = await res.json(); if (!res.ok || !j.text) throw new Error(j.error || "No text returned");
        h.onState("idle"); h.onText(j.text.trim(), true);
      } catch (e) { h.onState("idle"); h.onError("Wispr Flow: " + String(e.message || e).slice(0, 160)); }
    };
    mr.start(); h.onState("listening");
    return { stop };
  },
  speak(text, cb) {
    let done = false, tm; const fin = () => { if (done) return; done = true; clearTimeout(tm); if (cb) cb(); };
    if (!this.tts || !("speechSynthesis" in window)) { if (cb) setTimeout(fin, 300); return; }
    tm = setTimeout(fin, Math.min(18000, 3000 + text.length * 120));
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = this.lang; u.rate = .98; u.onend = fin; u.onerror = fin; speechSynthesis.speak(u); } catch (e) { fin(); }
  }
};
async function toWav16k(blob) {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const dec = await ctx.decodeAudioData(await blob.arrayBuffer()); ctx.close();
  const off = new OfflineAudioContext(1, Math.max(1, Math.ceil(dec.duration * 16000)), 16000);
  const src = off.createBufferSource(); src.buffer = dec; src.connect(off.destination); src.start();
  const f = (await off.startRendering()).getChannelData(0);
  const buf = new ArrayBuffer(44 + f.length * 2), v = new DataView(buf), ws = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  ws(0, "RIFF"); v.setUint32(4, 36 + f.length * 2, true); ws(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); ws(36, "data"); v.setUint32(40, f.length * 2, true);
  for (let i = 0; i < f.length; i++) { const s = Math.max(-1, Math.min(1, f[i])); v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true); }
  let bin = ""; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return btoa(bin);
}

/* ======================= stage / router ======================= */
const stage = $("#stage"), inner = $("#stageInner");
let current = "", autoMic = false, PREFILL = null, S = null, activeListen = null, auto = true;
function go(hash, mic) { autoMic = !!mic; if (location.hash === hash) route(); else location.hash = hash; }
addEventListener("hashchange", route);
function stopListening() { SPK++; if (activeListen) { try { activeListen.stop(); } catch (e) {} activeListen = null; } try { speechSynthesis.cancel(); } catch (e) {} }
function closeStage() {
  if (stage.hidden) return; stopListening(); S = null;
  stage.classList.add("out");
  setTimeout(() => { stage.hidden = true; stage.classList.remove("out"); document.body.classList.remove("lock"); inner.innerHTML = ""; renderMine(); }, view === "fluid" ? 320 : 0);
}
function openStage() { stage.hidden = false; stage.classList.remove("out"); stage.scrollTop = 0; document.body.classList.add("lock"); }
function route() {
  const h = location.hash || "#/"; if (h === current && !autoMic) return; current = h;
  const m = h.match(/^#\/(s|r|ask)(?:\/(.+))?$/);
  if (!m) { closeStage(); return; }
  stopListening(); openStage(); auto = true;
  if (m[1] === "s" && byId(m[2])) renderService(byId(m[2]));
  else if (m[1] === "r" && Reports.get(m[2])) renderReport(Reports.get(m[2]));
  else if (m[1] === "ask") renderAsk();
  else { location.hash = "#/"; }
}
addEventListener("keydown", e => { if (e.key === "Escape" && !stage.hidden) location.hash = "#/"; });
function setStageColors(a, b) { stage.style.setProperty("--a", a); stage.style.setProperty("--b", b); }
const BARS = "<i></i>".repeat(14);

/* ---------- generic mic UI helper ---------- */
function micUI(root_, onText) {
  const mic = $(".mic", root_), bars = $(".bars", root_), st = $(".mtxt", root_), said = $("#said", root_);
  const setState = s => {
    const on = s === "listening" || s === "hearing"; mic.classList.toggle("on", on); bars.classList.toggle("on", on);
    st.classList.remove("err");
    st.textContent = s === "listening" ? t("listening") : s === "hearing" ? t("hearing") : s === "thinking" ? t("thinking") : t("tap");
  };
  const onErr = m => { auto = false; st.textContent = m; st.classList.add("err"); mic.classList.remove("on"); bars.classList.remove("on"); };
  const begin = () => {
    if (activeListen) return;
    SPK++; try { speechSynthesis.cancel(); } catch (e) {}
    let mine = null;
    const r = Voice.start({
      onState: s => { setState(s); if (s === "idle") { if (activeListen === mine) activeListen = null; } },
      onText: (x, fin) => { if (fin) { if (said) said.classList.remove("live"); activeListen = null; onText(x); } else if (said) { said.classList.add("live"); $(".live-t", said).textContent = x; } },
      onError: m => { activeListen = null; onErr(m); }
    });
    if (r && typeof r.then === "function") r.then(x => { mine = x; activeListen = x; }); else { mine = r; activeListen = r; }
  };
  mic.addEventListener("click", () => { if (activeListen) { try { activeListen.stop(); } catch (e) {} activeListen = null; auto = false; setState("idle"); return; } auto = true; begin(); });
  return { setState, onErr, start: begin };
}
function wireTyped(typed, onSend) {
  let prev = 0, tm = null;
  const send = () => { clearTimeout(tm); const x = typed.value.trim(); prev = 0; if (x) { typed.value = ""; onSend(x); } };
  typed.addEventListener("input", () => { const n = typed.value.length, jump = n - prev; prev = n; clearTimeout(tm); if (jump >= 8) tm = setTimeout(send, 900); }); /* a big jump = dictation (Wispr Flow): send by itself */
  typed.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } });
  return send;
}
function bubble(text, speak, done, spoken, then) {
  const b = $("#bubble"); if (!b) return;
  b.innerHTML = `<div class="bubble ${done ? "done" : ""}">${icon(done ? "check" : "mic")}<span>${esc(text)}</span></div>`;
  const tok = ++SPK, sref = S;
  if (speak) Voice.speak(spoken || text, () => { if (tok === SPK && then && (S === sref || !sref)) then(); });
  else if (then) setTimeout(() => { if (tok === SPK) then(); }, 250);
}
function autoListen() { if (auto && S && S.mu && !S.submitted && !stage.hidden && !activeListen) S.mu.start(); }
function askQ(q) { bubble(q, true, false, null, autoListen); }

/* ======================= service view ======================= */
const HAZ = /(wire|shock|spark|fire|smoke|gas|burn|trapped|injur|bleed|flood|collapse|ghayal|aag|taar|knife|weapon|unconscious|आग|धुआँ|तार|गैस|தீ|புகை|மின்|మంట|పొగ|ಬೆಂಕಿ|ಹೊಗೆ)/i;
const EDIT_RE = /^\s*(?:please\s+)?(?:change|set|make|update|correct|edit)\s+(?:the\s+|my\s+)?(.+?)\s+(?:to|as)\s+(.+)$/i;
const SUBMIT_NATIVE = /^\s*(?:जमा|भेज|ठीक है|सही है|சமர்ப்பி|சரி|அனுப்பு|సమర్పించు|సరే|పంపు|ಸಲ್ಲಿಸಿ|ಸರಿ|ಕಳುಹಿಸಿ)/;
const READ_NATIVE = /(?:पढ़कर|पढ़ो|படித்து|చదివి|ಓದಿ)/;
const ISOK = { "en-IN": "Is this correct?", "hi-IN": "क्या यह सही है?", "ta-IN": "இது சரியா?", "te-IN": "ఇది సరైనదేనా?", "kn-IN": "ಇದು ಸರಿಯೇ?" };
const KWX = {
  fire: /தீ\b|தீப்|மంట|అగ్ని|ಬೆಂಕಿ|आग/, accident: /விபத்து|ప్రమాదం|యాక్సిడెంట్|ಅಪಘಾತ|हादसा|दुर्घटना|टक्कर/, police: /காவல்|போலீஸ்|పోలీసు|ಪೊಲೀಸ್|पुलिस|चोर/,
  wire: /மின்கம்பி|கம்பி|తీగ|ತಂತಿ|तार/, gas: /எரிவாயு|கேஸ்|గ్యాస్|ಗ್ಯಾಸ್|गैस|सिलेंडर/, powercut: /மின்தடை|கரெண்ட்|కరెంటు|కరెంట్|ವಿದ್ಯುತ್|ಕರೆಂಟ್|बिजली/,
  streetlight: /தெருவிளக்கு|వీధి దీపం|ಬೀದಿ ದೀಪ|स्ट्रीट ?लाइट|बत्ती/, pothole: /குழி|గుంత|ಗುಂಡಿ|गड्ढा|गड्डा/, water: /தண்ணீர்|నీరు|నీళ్లు|ನೀರು|पानी/,
  sewage: /கழிவுநீர்|வடிகால்|మురుగు|డ్రైనేజీ|ಒಳಚರಂಡಿ|ಚರಂಡಿ|नाली|सीवर/, garbage: /குப்பை|చెత్త|ಕಸ|कचरा/, ration: /ரேஷன்|குடும்ப அட்டை|రేషన్|ಪಡಿತರ|राशन/,
  pension: /ஓய்வூதிய|பென்ஷன்|పింఛను|పెన్షన్|ಪಿಂಚಣಿ|ವೇತನ|पेंशन/, birth: /பிறப்பு|జనన|ಜನನ|जन्म/, declaration: /சுங்க|కస్టమ్స్|ಕಸ್ಟಮ್ಸ್|कस्टम|घोषणा/
};

function renderService(svc) {
  setStageColors(svc.colors[0], svc.colors[1]);
  const X = ST(svc);
  S = { svc, vals: {}, derived: [], pending: null, transcript: "", log: [], submitted: false, mu: null };
  const calls = (svc.call || []).map(c => `<a class="btn danger sm" href="tel:${c.num}">${icon("phone")}${esc(c.label)}</a>`).join("");
  inner.innerHTML = `
  <div class="s-head"><div class="s-title"><div class="s-badge">${icon(svc.icon)}</div><div><h2>${esc(X.title)}</h2><p>${esc(X.blurb)}</p></div></div>
    <button class="back" id="back">${icon("left")}${esc(t("back"))}</button></div>
  <div class="panel voice">
    ${svc.danger ? `<div class="alert">${icon("alert")}<div><b>${esc(t("safety"))}</b>${esc(X.safety)}<div class="calls">${calls}</div></div></div>` : ""}
    <div class="microw"><button class="mic" aria-label="Mic">${icon("mic")}</button>
      <div class="mstat"><div class="bars" aria-hidden="true">${BARS}</div><div class="mtxt" aria-live="polite">${esc(t("tap"))}</div></div></div>
    <div id="bubble"></div>
    <div class="said" id="said"><small>${esc(t("said"))}</small><div class="log"></div><div class="live-t"></div></div>
    <div class="typed"><textarea class="tx" id="typed" rows="2" placeholder="${esc(t("ph"))}"></textarea><button class="btn primary sm" id="sendTyped">${icon("send")}${esc(t("send"))}</button></div>
    <div class="vrow"><button class="btn ghost sm" id="sample">${icon("mic")}${esc(t("sample"))}</button><button class="btn ghost sm" id="ttsBtn"></button>
      <span class="hint" id="modeHint"></span></div>
  </div>
  <div class="panel form">
    <div class="fields" id="fields"></div>
    <div id="extra"></div>
    <div class="actions"><button class="btn primary" id="submit">${icon("check")}${esc(t("submit"))}</button><button class="btn ghost" id="readback">${icon("sound")}${esc(t("readback"))}</button><button class="btn ghost" id="clear">${icon("refresh")}${esc(t("clear"))}</button></div>
    <div id="ticketBox"></div>
  </div>`;
  $("#back").onclick = () => { location.hash = "#/"; };
  const mu = micUI(inner, x => handle(x)); S.mu = mu;
  $("#modeHint").textContent = Voice.flow ? t("hint_flow") : Voice.supported() ? t("hint_browser") : t("hint_type");
  const ttsBtn = $("#ttsBtn"); const drawTts = () => { ttsBtn.innerHTML = icon(Voice.tts ? "sound" : "mute") + esc(Voice.tts ? t("tts_on") : t("tts_off")); };
  drawTts(); ttsBtn.onclick = () => { Voice.tts = !Voice.tts; store.set("tts", Voice.tts); drawTts(); if (!Voice.tts) try { speechSynthesis.cancel(); } catch (e) {} };
  const typed = $("#typed"); const send = wireTyped(typed, x => handle(x));
  $("#sendTyped").onclick = send;
  $("#sample").onclick = async () => {
    if (S.busy) return; S.busy = true; mu.setState("listening");
    const said = $("#said"); said.classList.add("live"); const lt = $(".live-t", said); lt.textContent = "";
    const txt = svc.sample;
    if (view === "plain") lt.textContent = txt; else for (let i = 0; i < txt.length; i++) { lt.textContent += txt[i]; await sleep(22); }
    await sleep(view === "plain" ? 0 : 350); said.classList.remove("live"); lt.textContent = ""; mu.setState("idle"); S.busy = false; handle(txt);
  };
  $("#submit").onclick = trySubmit; $("#readback").onclick = readBack; $("#clear").onclick = () => renderService(svc);
  renderForm([]);
  if (matchMedia("(pointer:fine)").matches) typed.focus({ preventScroll: true });
  if (PREFILL && PREFILL.id === svc.id) { const tx = PREFILL.text; PREFILL = null; setTimeout(() => handle(tx), 500); }
  else {
    const first = svc.fields.find(f => f.req); S.pending = first ? first.k : null;
    autoMic = false;
    if (first) { renderForm([]); askQ(FT(svc, first).q); }
  }
}
function allVals() { const f = {}; S.svc.fields.forEach(x => { f[x.k] = S.vals[x.k]; }); return f; }
function urgencyOf() { if (S.svc.danger) return "DANGER"; return HAZ.test(S.transcript) ? "URGENT" : "Normal"; }
function renderForm(changed) {
  const { svc } = S; const box = $("#fields"); if (!box) return;
  const f = allVals(); S.derived = svc.derive ? svc.derive(f, { alerts: window.MOCK_ALERTS }) : [];
  let rows = svc.fields.map(fl => {
    const v = S.vals[fl.k]; const isAsk = S.pending === fl.k && !v; const lb = FT(svc, fl).label;
    return `<div class="fld editable ${v ? "filled" : ""} ${isAsk ? "ask" : ""} ${changed.includes(fl.k) ? "flash" : ""}" data-k="${fl.k}">
      <span class="l">${esc(lb)}</span><span class="v" contenteditable="true" spellcheck="false" aria-label="${esc(lb)}">${esc(v || "")}</span>
      <span class="tag">${esc(v ? t("filled") : fl.req ? (isAsk ? t("sayit") : t("needed")) : t("optional"))}</span></div>`;
  }).join("");
  const u = urgencyOf(); rows += `<div class="fld derived ${u === "DANGER" ? "danger" : ""}"><span class="l">${esc(t("urgency"))}</span><span class="v">${esc(u)}</span><span class="tag">${esc(t("auto"))}</span></div>`;
  rows += S.derived.map(d => `<div class="fld derived"><span class="l">${esc(d[0])}</span><span class="v">${esc(d[1])}</span><span class="tag">${esc(t("auto"))}</span></div>`).join("");
  box.innerHTML = rows;
  $$(".fld.editable .v", box).forEach(el => el.addEventListener("blur", () => { const k = el.parentElement.dataset.k; const x = el.textContent.trim(); if ((S.vals[k] || "") !== x) { S.vals[k] = x || undefined; renderForm([k]); } }));
  const said = $("#said"); if (said) $(".log", said).innerHTML = S.log.map(l => `<p>${esc(l)}</p>`).join("");
}
function missingReq() { return S.svc.fields.filter(f => f.req && !S.vals[f.k]); }
function findField(word) {
  const w = word.toLowerCase().trim();
  if (/^(it|that|this)$/.test(w)) { return S.svc.fields.find(f => f.k === S.last) || null; }
  return S.svc.fields.find(f => f.label.toLowerCase().includes(w) || w.includes(f.label.toLowerCase()) || f.k === w) || null;
}
function handle(text) {
  if (!S || S.submitted) return; text = text.trim(); if (!text) return;
  S.log.push(text);
  if (/^\s*(?:please\s+)?(?:read(?: it)? back|repeat(?: that)?)\b/i.test(text) || READ_NATIVE.test(text)) { renderForm([]); return readBack(); }
  const filledAll = missingReq().length === 0;
  if (/^\s*(?:please\s+)?(?:submit|send(?: it)?|confirm|looks (?:right|good)|that'?s (?:right|correct)|bhej do|sahi hai)\b/i.test(text) || (filledAll && SUBMIT_NATIVE.test(text))) { renderForm([]); return trySubmit(); }
  const changed = []; const em = text.match(EDIT_RE);
  if (em) {
    const f = findField(em[1]);
    if (f) { let v = em[2].replace(/[.!]+$/, ""); const num = W.amount(v); if (/amt|val|rate|inj|n$|hh/.test(f.k) && num != null && !/[A-Za-z]{4,}/.test(v.replace(/hundred|thousand|rupees?/gi, ""))) v = (/amt|val|rate/.test(f.k) ? "₹" : "") + num.toLocaleString("en-IN"); S.vals[f.k] = v; S.last = f.k; changed.push(f.k); renderForm(changed); bubble(t("updated") + " " + FT(S.svc, f).label + ".", true, false, null, autoListen); return; }
  }
  S.transcript = (S.transcript ? S.transcript + " " : "") + text;
  const words = text.split(/\s+/).length, pf = S.pending ? S.svc.fields.find(f => f.k === S.pending) : null;
  if (pf && !S.vals[pf.k] && words <= 10) {
    /* a short answer to the question just asked belongs to that field only */
    const v = pf.ex(text); S.vals[pf.k] = String(v || W.clean(text.replace(/^(it is|it's|its|at|in|near|about|around)\s+/i, "")).slice(0, 80)); changed.push(pf.k); S.last = pf.k;
  } else {
    S.svc.fields.forEach(f => { if (!S.vals[f.k]) { const v = f.ex(text) || f.ex(S.transcript); if (v) { S.vals[f.k] = String(v); changed.push(f.k); S.last = f.k; } } });
    if (pf && !S.vals[pf.k] && changed.length === 0) { S.vals[pf.k] = W.clean(text).slice(0, 80); changed.push(pf.k); }
  }
  const miss = missingReq();
  S.pending = miss.length ? miss[0].k : null;
  renderForm(changed);
  if (miss.length) askQ(FT(S.svc, miss[0]).q);
  else bubble(t("all_done"), true, true, null, autoListen);
}
function readBack() {
  if (!S) return; const parts = S.svc.fields.filter(f => S.vals[f.k]).map(f => FT(S.svc, f).label + ": " + S.vals[f.k]);
  const msg = parts.length ? parts.join(". ") + ". " + (ISOK[curLang] || ISOK["en-IN"]) : "…";
  bubble(msg, false, !!parts.length); const was = Voice.tts; Voice.tts = true; Voice.speak(msg); Voice.tts = was;
}
function trySubmit() {
  if (!S || S.submitted) return; const miss = missingReq();
  if (miss.length) { const q = FT(S.svc, miss[0]).q; bubble(t("still_need") + " " + miss.map(m => FT(S.svc, m).label).join(", ") + ". " + q, true, false, null, autoListen); S.pending = miss[0].k; renderForm([]); return; }
  const { svc } = S, f = allVals(), X = ST(svc); const id = svc.pre + "-" + (1000 + Math.floor(Math.random() * 9000));
  const lines = [];
  if (svc.danger) lines.push("DANGER: " + (curLang === "en-IN" ? "flagged to the head office (simulated)" : t("routed") + " " + svc.dept));
  lines.push(t("routed") + " " + svc.dept);
  S.derived.forEach(d => lines.push(d[0] + ": " + d[1]));
  if (svc.cat !== "forms" && svc.cat !== "extra") lines.push(t("later"));
  const rows = svc.fields.filter(x => S.vals[x.k]).map(x => [FT(svc, x).label, S.vals[x.k]]).concat([[t("urgency"), urgencyOf()]], S.derived);
  const rep = { id, sid: svc.id, title: X.title, dept: svc.dept, status: "Submitted", created: new Date().toISOString(), rows, esc: 0, lines, tl: [{ t: new Date().toISOString(), m: "Submitted from voice" }, { t: new Date().toISOString(), m: "Routed to " + svc.dept }] };
  Reports.add(rep); S.submitted = true; stopListening();
  $("#ticketBox").innerHTML = `<div class="ticket"><div class="id">${esc(id)}</div><div>${esc(X.title)} ${esc(t("demo_sub"))}</div><ul>${lines.map(l => `<li>${esc(l)}</li>`).join("")}</ul>
    <div class="actions"><button class="btn primary sm" id="seeRep">${esc(t("view_rep"))}</button><button class="btn ghost sm" id="home2">${esc(t("home"))}</button></div></div>`;
  $("#submit").disabled = true; $("#seeRep").onclick = () => { location.hash = "#/r/" + id; }; $("#home2").onclick = () => { location.hash = "#/"; };
  bubble(t("ref") + " " + id + ".", true, true, t("ref") + " " + id.split("").join(" ").replace("-", "dash") + ".");
  $("#ticketBox").scrollIntoView({ behavior: "smooth", block: "nearest" });
}

/* ======================= assistant ("Speak now") ======================= */
function renderAsk() {
  setStageColors("#ff3d7a", "#ffc21a");
  inner.innerHTML = `
  <div class="s-head"><div class="s-title"><div class="s-badge">${icon("mic")}</div><div><h2>${esc(t("ask_t"))}</h2><p>${esc(t("ask_s"))}</p></div></div>
    <button class="back" id="back">${icon("left")}${esc(t("back"))}</button></div>
  <div class="panel voice">
    <div class="microw"><button class="mic" aria-label="Mic">${icon("mic")}</button>
      <div class="mstat"><div class="bars" aria-hidden="true">${BARS}</div><div class="mtxt" aria-live="polite">${esc(t("tap"))}</div></div></div>
    <div id="bubble"></div>
    <div class="said" id="said"><small>${esc(t("said"))}</small><div class="log"></div><div class="live-t"></div></div>
    <div class="typed"><textarea class="tx" id="typed" rows="2" placeholder="${esc(t("ph"))}"></textarea><button class="btn primary sm" id="sendTyped">${icon("send")}${esc(t("send"))}</button></div>
  </div>
  <div class="panel"><h3 style="font-family:var(--head);letter-spacing:-.03em;font-size:1.6em">${esc(t("ask_pick"))}</h3><div class="assist-list" id="alist"></div></div>`;
  $("#back").onclick = () => { location.hash = "#/"; };
  $("#alist").innerHTML = SERVICES.map(s => `<a class="pill" href="#/s/${s.id}" style="--c:${s.colors[0]}"><span class="dot"></span>${esc(ST(s).title)}</a>`).join("");
  const route2 = text => {
    $(".log").innerHTML = `<p>${esc(text)}</p>`;
    const score = s => { let n = (text.match(new RegExp(s.kw.source, "gi")) || []).length; if (KWX[s.id]) n += (text.match(new RegExp(KWX[s.id].source, "g")) || []).length; return n; };
    const best = SERVICES.map(s => ({ s, n: score(s) })).filter(x => x.n).sort((a, b) => b.n - a.n)[0];
    if (best) { bubble(t("ask_open") + " “" + ST(best.s).title + "”…", true, true); PREFILL = { id: best.s.id, text }; setTimeout(() => { location.hash = "#/s/" + best.s.id; }, 900); }
    else bubble(t("ask_none"), true, false, null, autoListen);
  };
  S = { mu: null, submitted: false };
  const mu = micUI(inner, route2); S.mu = mu;
  const send = wireTyped($("#typed"), route2); $("#sendTyped").onclick = send;
  if (matchMedia("(pointer:fine)").matches) $("#typed").focus({ preventScroll: true });
  autoMic = false; bubble(t("ask_prompt"), true, false, null, autoListen);
}

/* ======================= report view ======================= */
function renderReport(r) {
  const svc = byId(r.sid) || { colors: ["#a78bff", "#6a4bff"], icon: "file" }; setStageColors(svc.colors[0], svc.colors[1]);
  const cls = r.status === "Fixed" ? "fixed" : r.status === "Reopened" ? "reopened" : "";
  const askFix = r.sid && byId(r.sid) && !["forms", "extra"].includes(byId(r.sid).cat);
  inner.innerHTML = `
  <div class="s-head"><div class="s-title"><div class="s-badge">${icon(svc.icon)}</div><div><h2>${esc(r.title)}</h2><p>${esc(r.id)} · ${esc(fmt(r.created))}</p></div></div><button class="back" id="back">${icon("left")}${esc(t("back"))}</button></div>
  <div class="panel"><span class="pill-st ${cls}">${esc(r.status)}${r.esc ? " · " + r.esc : ""}</span>
    <div class="fields" style="margin-top:16px">${r.rows.map(x => `<div class="fld filled"><span class="l">${esc(x[0])}</span><span class="v">${esc(x[1])}</span><span class="tag">${esc(t("sent"))}</span></div>`).join("")}</div></div>
  <div class="panel"><h3 style="font-family:var(--head);letter-spacing:-.03em;font-size:1.6em">${esc(t("progress"))}</h3>
    <div class="tl">${r.tl.map(x => `<div><b>${esc(x.m)}</b><br><small>${esc(fmt(x.t))}</small></div>`).join("")}</div>
    ${askFix ? `<div id="fixq" style="margin-top:14px"><div class="bubble">${icon("mic")}<span>${esc(t("fixq"))}</span></div>
      <div class="actions"><button class="btn ok" id="yes">${icon("check")}${esc(t("yes"))}</button><button class="btn danger" id="no">${icon("close")}${esc(t("no"))}</button>
      <button class="btn ghost" id="sayit">${icon("mic")}${esc(t("say"))}</button></div><div class="mtxt" id="fixmsg" style="margin-top:10px"></div></div>` : ""}
  </div>`;
  $("#back").onclick = () => { location.hash = "#/"; };
  if (!askFix) return;
  const set = ok => {
    Reports.update(r.id, x => { if (ok) { x.status = "Fixed"; x.tl.push({ t: new Date().toISOString(), m: "Citizen confirmed it is fixed" }); } else { x.status = "Reopened"; x.esc = (x.esc || 0) + 1; x.tl.push({ t: new Date().toISOString(), m: "Citizen says it is NOT fixed. Reopened and escalated to supervisor (level " + x.esc + ")" }); } });
    renderReport(Reports.get(r.id));
  };
  $("#yes").onclick = () => set(true); $("#no").onclick = () => set(false);
  $("#sayit").onclick = () => {
    const msg = $("#fixmsg"); msg.textContent = t("listening");
    const NEG = /\b(not|no|nahi|nahin|still|abhi tak|nope)\b|இல்லை|లేదు|ಇಲ್ಲ|नहीं|नही/i, POS = /\b(yes|fixed|done|ho gaya|theek|haan|working)\b|ஆம்|சரி|అవును|ಹೌದು|हाँ|हां|ठीक/i;
    const h = { onState() {}, onError: m => { msg.textContent = m; }, onText: (x, fin) => { if (!fin) { msg.textContent = x; return; } if (NEG.test(x)) set(false); else if (POS.test(x)) set(true); else msg.textContent = "“" + x + "”"; } };
    const x = Voice.start(h); if (x && x.then) x.then(v => { activeListen = v; }); else activeListen = x;
  };
}

/* extra tiny styles for the transcript box and typed input */
const st = document.createElement("style");
st.textContent = `.said{padding:1em 1.2em;border-radius:20px;background:rgba(0,0,0,.28);border:1px solid var(--line);min-height:5.5em}
.said small{display:block;color:var(--faint);font-size:.74em;letter-spacing:.1em;text-transform:uppercase;margin-bottom:.4em}
.said .log p{margin:.15em 0;line-height:1.45}.said .live-t{color:var(--muted)}
.said.live .live-t::after{content:"";display:inline-block;width:2px;height:1em;background:var(--fg);margin-left:3px;vertical-align:-.15em;animation:blink 1s steps(2) infinite}
@keyframes blink{50%{opacity:0}}
.typed{display:flex;gap:10px;align-items:flex-end}.typed .tx{min-height:3.2em}
.fld .v:empty::before{content:var(--waiting,"Waiting for you to say it…")}
html[data-view="plain"] .said{background:#faf9f5}`;
document.head.appendChild(st);

/* ======================= boot ======================= */
buildLangBar(); applyStatic(); renderRows(); renderSos(); applyView(view); bgTick();
if (location.protocol === "file:") { const w = document.createElement("div"); w.style.cssText = "position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:300;background:#ff4d5e;color:#fff;padding:10px 18px;border-radius:99px;font-weight:700;box-shadow:0 10px 30px rgba(0,0,0,.4)"; w.textContent = t("file_warn"); document.body.appendChild(w); }
Voice.init().then(() => { if (IMGS.length) renderRows(); });
route();
})();

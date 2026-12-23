// ========== 13. JS: ผลงานและช่องติดต่อ ==========
const $ = s => document.querySelector(s);
document.querySelectorAll("[data-name]").forEach(e => e.textContent = CONFIG.name);
document.querySelectorAll("[data-tag]").forEach(e => e.textContent = CONFIG.tag);

let timer;
function toast(t){ $("#toast").textContent = t; $("#toast").hidden = false; clearTimeout(timer); timer = setTimeout(() => $("#toast").hidden = true, 2500); }

const isVideo = src => /\.(mp4|webm)$/i.test(src);
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
function media(w, full){
  if (!w.src) return make("div", "ph", "ตัวอย่าง · ใส่ไฟล์ผลงาน");
  const m = make(isVideo(w.src) ? "video" : "img"); m.src = w.src;
  if (isVideo(w.src)) { m.muted = !full; m.controls = full; m.playsInline = true; m.preload = "metadata"; } else m.alt = w.title;
  return m;
}
CONFIG.works.forEach(w => {
  const el = make("button", "card work"); el.dataset.type = w.type;
  el.append(media(w), make("b", "", w.title), make("small", "", w.type));
  el.onclick = () => {
    $("#vtitle").textContent = w.title; $("#vdesc").textContent = w.desc; $("#vbody").replaceChildren(media(w, true));
    if (w.link) { const a = make("a", "btn", "เปิดลิงก์ผลงาน"); a.href = w.link; a.target = "_blank"; a.rel = "noopener"; $("#vbody").append(a); }
    $("#view").showModal();
  };
  $("#grid").append(el);
});
$("#view").onclose = () => $("#vbody").replaceChildren();
["ทั้งหมด", ...new Set(CONFIG.works.map(w => w.type))].forEach((t, i) => {
  const f = make("button", "chip", t); f.setAttribute("aria-pressed", i === 0);
  f.onclick = () => {
    [...$("#filters").children].forEach(c => c.setAttribute("aria-pressed", c === f));
    document.querySelectorAll(".work").forEach(e => e.hidden = i > 0 && e.dataset.type !== t);
  };
  $("#filters").append(f);
});
$("[data-about]").textContent = CONFIG.about;
CONFIG.skills.forEach(k => $("#skills").append(make("li", "chip", k)));
CONFIG.contacts.forEach(c => {
  const el = make(c.url ? "a" : "button", "btn", c.label);
  if (c.url) { el.href = c.url; el.target = "_blank"; el.rel = "noopener"; } else el.onclick = () => toast("ยังไม่ได้ใส่ลิงก์ " + c.label);
  $("#contacts").append(el);
});

if (matchMedia("(prefers-reduced-motion: reduce)").matches) $("#bg").pause();

// ========== 14. JS: เพลง ==========
// เพลง: ถ้ายังไม่มีไฟล์ จะเล่นเสียงบรรยากาศที่สร้างในหน้าเว็บ
const audio = new Audio(); audio.loop = true;
let ctx, gain, hasSong = false, playing = false;
function loadSong(src, title){ audio.src = src; hasSong = true; $("#track").textContent = title; }
if (CONFIG.music) loadSong(CONFIG.music, CONFIG.title);
function ambient(){
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  gain = ctx.createGain(); gain.connect(ctx.destination);
  [220, 261.6, 329.6, 440].forEach((f, n) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
    o.frequency.value = f; g.gain.value = .05; l.frequency.value = .07 + n * .03; lg.gain.value = .035;
    l.connect(lg).connect(g.gain); o.connect(g).connect(gain); o.start(); l.start();
  });
}
function volume(){ if (yt) yt.setVolume($("#vol").value * 100); audio.volume = +$("#vol").value; if (gain) gain.gain.value = +$("#vol").value; }
function show(){ $("#player").classList.toggle("on", playing); $("#play").textContent = playing ? "❚❚" : "▶"; $("#state").textContent = playing ? "กำลังเล่น" : "หยุดอยู่"; }
async function play(){
  if (yt && !hasSong) { ctx && ctx.suspend(); volume(); yt.playVideo(); return; }
  try {
    if (hasSong) { ctx && ctx.suspend(); volume(); await audio.play(); }
    else { $("#track").textContent = "เสียงบรรยากาศ (ตัวอย่าง)"; if (!ctx) ambient(); volume(); await ctx.resume(); }
    playing = true;
  } catch { playing = false; toast("เล่นเพลงไม่ได้ ลองเลือกไฟล์ MP3"); }
  show();
}
$("#play").onclick = () => { if (!playing) return play(); yt && yt.pauseVideo(); audio.pause(); ctx && ctx.suspend(); playing = false; show(); };
$("#vol").oninput = volume;
$("#song").onchange = e => { const f = e.target.files[0]; if (f) { yt && yt.pauseVideo(); loadSong(URL.createObjectURL(f), f.name); play(); } };

// ========== 15. JS: หิมะ ==========
// หิมะ
const cv = $("#snow"), x = cv.getContext("2d");
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const flakes = Array.from({length: 90}, () => ({x: Math.random(), y: Math.random(), r: Math.random() * 2 + .5, v: Math.random() * .0006 + .0002}));
function size(){ cv.width = innerWidth; cv.height = innerHeight; if (still) draw(); }
function draw(){
  x.clearRect(0, 0, cv.width, cv.height);
  x.fillStyle = "#e8f4ff"; x.shadowColor = "#bfe3ff"; x.shadowBlur = 8;
  for (const f of flakes) {
    if (!still) f.y = (f.y + f.v) % 1;
    x.globalAlpha = f.r / 3; x.beginPath(); x.arc(f.x * cv.width, f.y * cv.height, f.r, 0, 7); x.fill();
  }
  if (!still) requestAnimationFrame(draw);
}
addEventListener("resize", size); size(); if (!still) draw();
// ========== 16. JS: เพลงจาก YouTube ==========
// เพลงจาก YouTube: เครื่องเล่นฝังใช้ได้เมื่อเปิดผ่านเว็บ (http/https)
let yt = null;
if (CONFIG.youtube) $("#ytlink").href = "https://youtu.be/" + CONFIG.youtube; else $("#ytlink").hidden = true;
if (CONFIG.youtube && location.protocol.startsWith("http")) {
  window.onYouTubeIframeAPIReady = () => {
    const holder = document.createElement("div"); $("#yt").append(holder);
    const p = new YT.Player(holder, {
      videoId: CONFIG.youtube, width: 200, height: 200,
      playerVars: { playsinline: 1, loop: 1, playlist: CONFIG.youtube },
      events: {
        onReady: () => { yt = p; volume(); if (!hasSong) $("#track").textContent = p.getVideoData().title || "เพลงจาก YouTube"; },
        onStateChange: e => { if (hasSong) return; playing = e.data === 1; show(); },
        onError: () => { yt = null; $("#yt").replaceChildren(); toast("วิดีโอนี้เล่นในหน้าเว็บไม่ได้"); }
      }
    });
  };
  const sc = document.createElement("script"); sc.src = "https://www.youtube.com/iframe_api"; document.body.append(sc);
}

// ========== 17. JS: เอฟเฟกต์ตอนกด ==========
// เอฟเฟกต์ตอนกด + แสงตามเมาส์บนการ์ด
addEventListener("pointerdown", e => {
  const host = $("#view").open ? $("#view") : document.body;
  const add = cls => { const d = document.createElement("span"); d.className = cls; d.style.left = e.clientX + "px"; d.style.top = e.clientY + "px"; host.append(d); return d; };
  const ring = add("ripple"); ring.onanimationend = () => ring.remove();
  if (still) return;
  for (let n = 0; n < 10; n++) {
    const d = add("spark"), a = n / 10 * 6.283, r = 30 + Math.random() * 35;
    d.animate([{opacity: 1}, {transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) scale(0)`, opacity: 0}], {duration: 600, easing: "cubic-bezier(.2,.8,.2,1)"}).onfinish = () => d.remove();
  }
});
document.querySelectorAll(".card").forEach(el => el.addEventListener("pointermove", e => {
  const b = el.getBoundingClientRect();
  el.style.setProperty("--mx", e.clientX - b.left + "px"); el.style.setProperty("--my", e.clientY - b.top + "px");
}));
// ========== 18. JS: ปุ่มเครื่องเล่น ==========
// เครื่องเล่น: ย่อ/ขยาย ปิด แถบเวลา ปิดเสียง
const pl = $("#player");
$("#track").textContent = CONFIG.title;
pl.style.setProperty("--thumb", "url(data:image/png;base64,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)");
$("#size").onclick = () => { const mini = pl.classList.toggle("mini"); $("#size path").setAttribute("d", mini ? "M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7" : "M20 10h-6V4M14 10l7-7M4 14h6v6M10 14l-7 7"); $("#size").setAttribute("aria-label", mini ? "ขยายเครื่องเล่น" : "ย่อเครื่องเล่น"); };
$("#close").onclick = () => { if (playing) $("#play").click(); pl.hidden = true; $("#reopen").hidden = false; };
$("#reopen").onclick = () => { pl.hidden = false; $("#reopen").hidden = true; };
let muted = false, lastVol = .6;
$("#mute").onclick = () => { muted = !muted; if (muted) { lastVol = $("#vol").value; $("#vol").value = 0; } else $("#vol").value = lastVol; volume(); $("#mute").setAttribute("aria-pressed", muted); };
const fmt = t => Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
const source = () => hasSong ? [audio.currentTime, audio.duration] : yt ? [yt.getCurrentTime(), yt.getDuration()] : [0, 0];
setInterval(() => {
  const [t, d] = source(), ok = d > 0 && isFinite(d);
  $("#seek").disabled = !ok; $("#now").textContent = fmt(t || 0); $("#dur").textContent = ok ? fmt(d) : "--:--";
  if (ok && document.activeElement !== $("#seek")) $("#seek").value = t / d * 1000;
  $("#seek").style.setProperty("--p", $("#seek").value / 10 + "%");
}, 250);
$("#seek").onchange = e => { const t = e.target.value / 1000 * source()[1]; if (hasSong) audio.currentTime = t; else if (yt) yt.seekTo(t, true); e.target.blur(); };

// เล่นเพลงทันทีที่เปิดเว็บ ถ้าเบราว์เซอร์บล็อก จะให้แตะหนึ่งครั้ง
const enter = document.createElement("button");
enter.id = "enter"; enter.hidden = true; enter.innerHTML = "<span>แตะเพื่อเข้าสู่เว็บ</span>";
document.body.append(enter);
enter.onclick = () => { enter.hidden = true; play(); };
audio.play().then(() => { playing = true; volume(); show(); }).catch(() => { enter.hidden = false; enter.focus(); });

// ========== 19. JS: เสียงกด ==========
// เสียงเอฟเฟกต์ตอนกด (สร้างในหน้าเว็บ ไม่ต้องใช้ไฟล์)
let fxOn = true, fxCtx;
function blip(from, to, dur, vol){
  if (!fxOn) return;
  fxCtx = fxCtx || new (window.AudioContext || window.webkitAudioContext)();
  fxCtx.resume();
  const o = fxCtx.createOscillator(), g = fxCtx.createGain(), t = fxCtx.currentTime;
  o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g).connect(fxCtx.destination); o.start(t); o.stop(t + dur);
}
document.addEventListener("click", e => {
  const el = e.target.closest("button, a, .pick, #logo");
  if (!el || el.id === "fx") return;
  if (el.matches("#logo")) blip(260, 1300, .35, .12);
  else if (el.matches(".work, #size")) blip(420, 980, .16, .14);
  else if (el.matches("#close, dialog .btn")) blip(700, 260, .14, .12);
  else blip(1100, 620, .09, .12);
}, true);
$("#fx").onclick = () => { fxOn = !fxOn; $("#fx").textContent = "เสียงกด: " + (fxOn ? "เปิด" : "ปิด"); $("#fx").setAttribute("aria-pressed", !fxOn); blip(900, 1400, .1, .12); };

// ========== 20. JS: เมนูบอกตำแหน่ง ==========
// เมนูบอกตำแหน่งที่กำลังดู
const navLinks = [...document.querySelectorAll('header a[href^="#"]:not([href="#top"])')];
function mark(){ let id = ""; document.querySelectorAll(".band").forEach(b => { if (b.getBoundingClientRect().top < innerHeight * .5) id = b.id; }); navLinks.forEach(a => a.setAttribute("aria-current", a.hash === "#" + id)); }
addEventListener("scroll", mark, {passive: true}); mark();

// ========== 21. JS: สลับภาษา ==========
// สลับภาษาไทย/อังกฤษ (ข้อความใหม่ใน CONFIG ให้เพิ่มคำแปลตรงนี้)
const EN = [
  ["เขียนแนะนำตัว ประสบการณ์ และสไตล์งานของคุณตรงนี้", "Introduce yourself, your experience and your style here."],
  ["ตัวอย่าง · ใส่ไฟล์ผลงาน", "Sample · add your work file"], ["รายละเอียดผลงาน", "Project details"],
  ["เปิดลิงก์ผลงาน", "Open project link"], ["ชื่อผลงาน", "Project"], ["ชมผลงาน", "View work"], ["ติดต่องาน", "Hire me"],
  ["ผลงาน", "Work"], ["เกี่ยวกับ", "About"], ["ติดต่อ", "Contact"], ["ทั้งหมด", "All"],
  ["เสียงกด: เปิด", "Click sound: on"], ["เสียงกด: ปิด", "Click sound: off"],
  ["กำลังเล่น", "Now playing"], ["หยุดอยู่", "Paused"], ["เลือกเพลง", "Choose a song"],
  ["แตะเพื่อเข้าสู่เว็บ", "Tap to enter"], ["ยังไม่ได้ใส่ลิงก์", "No link added yet:"],
  ["เล่นเพลงไม่ได้ ลองเลือกไฟล์ MP3", "Can't play this. Try an MP3 file."], ["ปิด", "Close"]
];
let lang = "th";
try { lang = localStorage.getItem("lang") || "th"; } catch {}
const watch = () => obs.observe(document.body, {subtree: true, childList: true, characterData: true});
function translate(){
  obs.disconnect();
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    if (/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) continue;
    if (n.data !== n.shown) n.th = n.data;
    const out = lang === "en" ? EN.reduce((t, [th, en]) => t.split(th).join(en), n.th) : n.th;
    if (n.data !== out) n.data = out;
    n.shown = out;
  }
  watch();
}
const obs = new MutationObserver(translate);
function setLang(l){ lang = l; document.documentElement.lang = l; $("#lang").textContent = l === "th" ? "EN" : "ไทย"; try { localStorage.setItem("lang", l); } catch {} translate(); }
$("#lang").onclick = () => setLang(lang === "th" ? "en" : "th");
setLang(lang);

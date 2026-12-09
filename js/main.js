const YOUTUBE_VIDEO_ID = "dQw4w9WgXcQ";

/* =========================================================
   main.js — Machine à états, sauvegarde, HUD, cinématique,
   transitions narratives, neige, confettis et vidéo YouTube.
   ---------------------------------------------------------
   ↑ YOUTUBE_VIDEO_ID (ligne 1) : identifiant de la vidéo de
   récompense. Mettre "" pour n'afficher qu'un message final.
   ========================================================= */
import { audio } from "./audio.js";
import { setText, bi, apply as applyI18n } from "./i18n.js";
import { createIntro } from "./intro.js";
import { createSantaRun } from "./game1-santarun.js";
import { createCarrotKitchen } from "./game2-carrots.js";
import { createDoorCode } from "./game3-doorcode.js";
import { createPumping } from "./game4-pumping.js";

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const SAVE_KEY = "mission-sauvetage-noel:save:v2";
const GAME_COUNT = 4;
const STEP_SCREEN = {
  1: "game1",
  2: "game2",
  3: "game3",
  4: "game4",
  5: "victory",
};
const SCREEN_STEP = { game1: 1, game2: 2, game3: 3, game4: 4, victory: 5 };
const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

/* ---------------------------------------------------------
   Sauvegarde (localStorage)
   --------------------------------------------------------- */
function freshState() {
  return { unlocked: 1, completed: [false, false, false, false] };
}

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw);
    const unlocked = Math.min(
      GAME_COUNT + 1,
      Math.max(1, Number(d.unlocked) || 1),
    );
    const completed = Array.from({ length: GAME_COUNT }, (_, i) =>
      Boolean(d.completed && d.completed[i]),
    );
    return { unlocked, completed };
  } catch {
    return null;
  }
}

let state = loadSave() || freshState();
let hasSave = loadSave() !== null;

function persist() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    /* stockage indisponible */
  }
  hasSave = true;
}

function clearSave() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    /* ignore */
  }
  hasSave = false;
}

/* ---------------------------------------------------------
   Toast (bilingue)
   --------------------------------------------------------- */
const toastEl = $("#toast");
let toastTimer = 0;
function toast(key, params = {}, ms = 2600) {
  setText(toastEl, key, params);
  toastEl.classList.remove("show");
  void toastEl.offsetWidth;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), ms);
}

/* ---------------------------------------------------------
   Neige d'arrière-plan
   --------------------------------------------------------- */
function startSnow(canvas) {
  const g = canvas.getContext("2d");
  let w = 0,
    h = 0,
    flakes = [],
    last = performance.now();

  function makeFlake(anywhere) {
    const r = Math.random() * 2.6 + 0.8;
    return {
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : -10,
      r,
      vy: 18 + r * 14 + Math.random() * 10,
      phase: Math.random() * Math.PI * 2,
      sway: 10 + Math.random() * 25,
      a: 0.35 + Math.random() * 0.55,
    };
  }
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const target = Math.min(
      reducedMotion ? 40 : 160,
      Math.round((w * h) / 11000),
    );
    while (flakes.length < target) flakes.push(makeFlake(true));
    flakes.length = target;
  }
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    g.clearRect(0, 0, w, h);
    g.fillStyle = "#FFFDF9";
    for (const f of flakes) {
      f.y += f.vy * dt;
      f.phase += dt * 0.9;
      if (f.y > h + 10) Object.assign(f, makeFlake(false));
      g.globalAlpha = f.a;
      g.beginPath();
      g.arc(f.x + Math.sin(f.phase) * f.sway, f.y, f.r, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
    requestAnimationFrame(frame);
  }
  window.addEventListener("resize", resize);
  resize();
  requestAnimationFrame(frame);
}

/* ---------------------------------------------------------
   Confettis (écran de victoire)
   --------------------------------------------------------- */
function createConfetti(canvas) {
  const g = canvas.getContext("2d");
  const colors = [
    "#C62828",
    "#1B5E20",
    "#FBC02D",
    "#FFFDF9",
    "#43A047",
    "#FF7043",
    "#FFE082",
  ];
  let parts = [],
    raf = 0,
    running = false,
    w = 0,
    h = 0,
    last = 0,
    rainAcc = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function spawn(x, y, vx, vy) {
    parts.push({
      x,
      y,
      vx,
      vy,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 10,
      size: 5 + Math.random() * 7,
      color: colors[(Math.random() * colors.length) | 0],
      shape:
        Math.random() < 0.18 ? "star" : Math.random() < 0.5 ? "rect" : "circle",
      life: 0,
      wobble: Math.random() * 6,
    });
  }
  function burst(n = 160) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 200 + Math.random() * 520;
      spawn(w / 2, h * 0.42, Math.cos(a) * sp, Math.sin(a) * sp - 260);
    }
  }
  function star(x, y, r) {
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 ? r * 0.45 : r;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      g.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
    }
    g.closePath();
    g.fill();
  }
  function frame(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    rainAcc += dt;
    if (rainAcc > 0.09 && parts.length < 260) {
      rainAcc = 0;
      spawn(
        Math.random() * w,
        -12,
        (Math.random() - 0.5) * 60,
        60 + Math.random() * 60,
      );
    }
    g.clearRect(0, 0, w, h);
    parts = parts.filter((p) => p.y < h + 30 && p.life < 12);
    for (const p of parts) {
      p.life += dt;
      p.vy += 520 * dt;
      p.vx *= 1 - 1.6 * dt;
      p.vy = Math.min(p.vy, 140 + p.size * 6);
      p.x += (p.vx + Math.sin(p.life * 4 + p.wobble) * 30) * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.rot);
      g.fillStyle = p.color;
      if (p.shape === "rect")
        g.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      else if (p.shape === "circle") {
        g.beginPath();
        g.arc(0, 0, p.size / 3, 0, Math.PI * 2);
        g.fill();
      } else star(0, 0, p.size * 0.7);
      g.restore();
    }
    raf = requestAnimationFrame(frame);
  }
  window.addEventListener("resize", () => {
    if (running) resize();
  });
  return {
    start() {
      if (running) return;
      running = true;
      resize();
      parts = [];
      burst(reducedMotion ? 60 : 200);
      last = performance.now();
      raf = requestAnimationFrame(frame);
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
      parts = [];
      g.clearRect(0, 0, w, h);
    },
  };
}

/* ---------------------------------------------------------
   Écrans & jeux
   --------------------------------------------------------- */
const screens = {
  home: $("#screen-home"),
  intro: $("#screen-intro"),
  game1: $("#screen-game1"),
  game2: $("#screen-game2"),
  game3: $("#screen-game3"),
  game4: $("#screen-game4"),
  victory: $("#screen-victory"),
};
const roots = {
  game1: $("#game1-root"),
  game2: $("#game2-root"),
  game3: $("#game3-root"),
  game4: $("#game4-root"),
};

let current = null;
let busy = false;

function anyModalOpen() {
  return $$(".modal").some((m) => !m.hidden);
}

const makeCtx = (n) => ({
  audio,
  toast,
  complete: () => onStageComplete(n),
  applyI18n: (root) => applyI18n(root),
  /** Vrai si une modale ou une transition empêche de jouer */
  isBlocked: () => busy || anyModalOpen(),
});

const games = {
  game1: createSantaRun(makeCtx(1)),
  game2: createCarrotKitchen(makeCtx(2)),
  game3: createDoorCode(makeCtx(3)),
  game4: createPumping(makeCtx(4)),
};

/** Cinématique d'introduction (nouvelle partie uniquement), puis épreuve 1. */
const intro = createIntro({
  audio,
  applyI18n: (root) => applyI18n(root),
  isBlocked: () => busy || anyModalOpen(),
  onDone: () => {
    audio.startMusic();
    goTo("game1");
  },
});

const confetti = createConfetti($("#confetti"));
const transitionEl = $("#transition");
const TRANSITION_MS = reducedMotion ? 160 : 560;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function goTo(name) {
  if (busy || name === current) return;
  busy = true;
  closeAllModals();
  if (current) {
    audio.whoosh();
    transitionEl.classList.add("cover");
    await wait(TRANSITION_MS + 60);
  }
  leave(current);
  enter(name);
  transitionEl.classList.remove("cover");
  await wait(TRANSITION_MS);
  busy = false;
}

function leave(name) {
  if (!name) return;
  screens[name].classList.remove("active");
  if (games[name]) games[name].unmount();
  if (name === "intro") intro.unmount();
  if (name === "victory") confetti.stop();
}

function enter(name) {
  current = name;
  const el = screens[name];
  el.classList.add("active");
  el.scrollTop = 0;
  if (games[name]) games[name].mount(roots[name]);
  if (name === "intro") intro.mount($("#intro-root"));
  if (name === "victory") {
    confetti.start();
    audio.fanfare();
  }
  if (name === "home") refreshHome();
  updateHUD();
  if (document.activeElement && document.activeElement !== document.body)
    document.activeElement.blur();
}

/* ---------------------------------------------------------
   HUD
   --------------------------------------------------------- */
const restartBtn = $("#btn-restart");
const muteBtn = $("#btn-mute");

function updateHUD() {
  const activeStep = SCREEN_STEP[current] || 0;
  $$(".hud-step").forEach((btn) => {
    const step = Number(btn.dataset.step);
    const done =
      step <= GAME_COUNT
        ? state.completed[step - 1]
        : state.unlocked > GAME_COUNT;
    const locked = step > state.unlocked;
    btn.classList.toggle("done", done && step !== activeStep);
    btn.classList.toggle("current", step === activeStep);
    btn.classList.toggle("locked", locked);
    $(".dot", btn).textContent =
      step === 5 ? "🎁" : done && step !== activeStep ? "✓" : String(step);
    btn.setAttribute("aria-current", step === activeStep ? "step" : "false");
    const label = `${bi(`hud.step${step}`)} — ${bi(locked ? "hud.stepLocked" : "hud.stepGo")}`;
    btn.title = label;
    btn.setAttribute("aria-label", label);
  });
  restartBtn.hidden = !games[current];
}

function refreshMute() {
  muteBtn.textContent = audio.muted ? "🔇" : "🔊";
  muteBtn.classList.toggle("muted", audio.muted);
  const label = bi(audio.muted ? "hud.unmute" : "hud.mute");
  muteBtn.setAttribute("aria-label", label);
  muteBtn.title = label;
}

$("#hud-steps").addEventListener("click", (e) => {
  const btn = e.target.closest(".hud-step");
  if (!btn) return;
  audio.ensure();
  const step = Number(btn.dataset.step);
  if (step > state.unlocked) {
    audio.buzz();
    toast("hud.locked");
    return;
  }
  audio.click();
  audio.startMusic();
  goTo(STEP_SCREEN[step]);
});

$("#hud-home").addEventListener("click", () => {
  audio.ensure();
  audio.click();
  goTo("home");
});

restartBtn.addEventListener("click", () => {
  audio.ensure();
  audio.click();
  restartBtn.blur();
  if (games[current] && !busy) {
    games[current].restart();
    toast("toast.restarted");
  }
});

muteBtn.addEventListener("click", () => {
  audio.ensure();
  audio.toggleMute();
  refreshMute();
  if (!audio.muted) audio.click();
  muteBtn.blur();
});

/* ---------------------------------------------------------
   Accueil
   --------------------------------------------------------- */
function refreshHome() {
  const play = $("#btn-play");
  const meta = $("#home-meta");
  /*if (hasSave) {
    setText(play, "home.continue");
    const n = state.completed.filter(Boolean).length;
    setText(meta, "home.progress", { n });
  } else {
    setText(play, "home.play");
    setText(meta, "home.meta");
  }*/
}

$("#btn-play").addEventListener("click", () => {
  audio.ensure();
  audio.click();
  if (!hasSave) {
    // Nouvelle partie : cinématique d'introduction avant l'épreuve 1
    persist();
    goTo("intro");
    return;
  }
  audio.startMusic();
  goTo(STEP_SCREEN[state.unlocked]);
});

$("#btn-reset").addEventListener("click", () => {
  audio.ensure();
  audio.click();
  if (!hasSave) {
    startFresh();
    return;
  }
  openModal("#modal-confirm");
});
$("#confirm-no").addEventListener("click", () => {
  audio.click();
  closeModal("#modal-confirm");
});
$("#confirm-yes").addEventListener("click", () => {
  audio.click();
  closeModal("#modal-confirm");
  startFresh();
});
$("#btn-replay").addEventListener("click", () => {
  audio.click();
  openModal("#modal-confirm");
});

function startFresh() {
  clearSave();
  state = freshState();
  persist();
  audio.stopMusic();
  toast("toast.reset");
  goTo("intro");
}

/* ---------------------------------------------------------
   Transitions narratives (fin d'épreuve)
   --------------------------------------------------------- */
const CUTSCENES = {
  1: `
    <div class="cs cs1">
      <span class="cs-ground"></span>
      <span class="actor cs1-inn">🏠</span>
      <span class="actor cs1-sign">🥕</span>
      <span class="actor cs1-elf">🧝</span>
      <span class="actor cs1-santa">🎅</span>
    </div>`,
  2: `
    <div class="cs cs2">
      <span class="cs-ground"></span>
      <span class="actor cs2-factory">🏭</span>
      <span class="actor cs2-elf">🧝</span>
      <span class="actor cs2-elf2">🧑‍🍳</span>
      <span class="actor cs2-wheel">🛞</span>
      <span class="actor cs2-ride"><span class="cs2-santa">🎅</span><span class="cs2-sleigh">🛷</span></span>
    </div>`,
  3: `
    <div class="cs cs3">
      <div class="cs3-inside">🧸 🚂 🎁 🤖</div>
      <div class="cs3-door l"></div>
      <div class="cs3-door r"></div>
      <span class="actor cs3-santa">🎅</span>
    </div>`,
  4: `
    <div class="cs cs4">
      <span class="cs4-pipe"></span>
      <span class="actor cs4-gift g1">🎁</span>
      <span class="actor cs4-gift g2">🧸</span>
      <span class="actor cs4-gift g3">🎁</span>
      <span class="actor cs4-gift g4">🚂</span>
      <span class="actor cs4-gift g5">🎁</span>
      <span class="actor cs4-sleigh">🛷</span>
    </div>`,
};
const CLEAR = {
  1: { badge: "🏠", next: "game2" },
  2: { badge: "🛞", next: "game3" },
  3: { badge: "🔓", next: "game4" },
  4: { badge: "💦", next: "victory" },
};

let pendingNext = null;
function onStageComplete(n) {
  state.completed[n - 1] = true;
  state.unlocked = Math.max(state.unlocked, n + 1);
  persist();
  updateHUD();
  const c = CLEAR[n];
  $("#clear-badge").textContent = c.badge;
  setText($("#clear-title"), `clear.${n}.title`);
  setText($("#clear-text"), `clear.${n}.text`);
  setText($("#clear-next"), `clear.${n}.next`);
  $("#cutscene").innerHTML = reducedMotion ? "" : CUTSCENES[n];
  pendingNext = c.next;
  audio.win();
  openModal("#modal-clear");
}

$("#clear-next").addEventListener("click", () => {
  audio.click();
  closeModal("#modal-clear");
  if (pendingNext) goTo(pendingNext);
  pendingNext = null;
});

/* ---------------------------------------------------------
   Modales
   --------------------------------------------------------- */
function openModal(sel) {
  const m = $(sel);
  m.hidden = false;
  const focusable = m.querySelector(".btn, button");
  if (focusable) setTimeout(() => focusable.focus({ preventScroll: true }), 60);
}
function closeModal(sel) {
  const m = $(sel);
  if (m.hidden) return;
  m.hidden = true;
  if (sel === "#modal-video") teardownVideo();
  if (sel === "#modal-clear") $("#cutscene").innerHTML = "";
}
function closeAllModals() {
  ["#modal-clear", "#modal-confirm", "#modal-video"].forEach(closeModal);
}

document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (!$("#modal-video").hidden) closeModal("#modal-video");
  else if (!$("#modal-confirm").hidden) closeModal("#modal-confirm");
});
$("#modal-confirm").addEventListener("click", (e) => {
  if (e.target.id === "modal-confirm") closeModal("#modal-confirm");
});
$("#modal-video").addEventListener("click", (e) => {
  if (e.target.id === "modal-video") closeModal("#modal-video");
});

/* ---------------------------------------------------------
   Récompense : vidéo YouTube (ou message final si ID vide)
   --------------------------------------------------------- */
const videoHolder = $("#video-holder");
const videoFrameWrap = $("#video-frame");
const videoCongrats = $("#video-congrats");

function youtubeEmbedUrl(id) {
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;
}

function openVideo() {
  audio.ensure();
  audio.click();
  audio.stopMusic();
  videoHolder.innerHTML = "";
  const id = String(YOUTUBE_VIDEO_ID || "").trim();
  if (id) {
    const frame = document.createElement("iframe");
    frame.src = youtubeEmbedUrl(id);
    frame.title = bi("video.label");
    frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    frame.allowFullscreen = true;
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    videoHolder.append(frame);
    videoFrameWrap.hidden = false;
    videoCongrats.hidden = true;
    $("#modal-video").classList.remove("congrats-only");
  } else {
    videoFrameWrap.hidden = true;
    videoCongrats.hidden = false;
    $("#modal-video").classList.add("congrats-only");
    audio.win();
  }
  openModal("#modal-video");
}

function teardownVideo() {
  // Retirer l'iframe coupe immédiatement le son de la vidéo
  videoHolder.innerHTML = "";
  if (current === "victory") audio.startMusic();
}

$("#btn-video").addEventListener("click", openVideo);
$("#video-close").addEventListener("click", () => {
  audio.click();
  closeModal("#modal-video");
});
$("#video-ok").addEventListener("click", () => {
  audio.click();
  closeModal("#modal-video");
});

/* ---------------------------------------------------------
   Initialisation
   --------------------------------------------------------- */
function buildVictoryStars() {
  const box = $("#victory-stars");
  const frag = document.createDocumentFragment();
  for (let i = 0; i < 110; i++) {
    const s = document.createElement("span");
    s.className = "vstar";
    const size = Math.random() * 2.5 + 1;
    s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 85}%;width:${size}px;height:${size}px;animation-delay:${-Math.random() * 3}s;animation-duration:${1.6 + Math.random() * 2.4}s`;
    frag.append(s);
  }
  box.append(frag);
}

// L'AudioContext ne peut démarrer qu'après un geste du joueur
const unlockAudio = () => {
  audio.ensure();
  window.removeEventListener("pointerdown", unlockAudio);
  window.removeEventListener("keydown", unlockAudio);
};
window.addEventListener("pointerdown", unlockAudio);
window.addEventListener("keydown", unlockAudio);

applyI18n(document);
startSnow($("#snow"));
buildVictoryStars();
refreshMute();
enter("home");

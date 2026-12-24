/* =========================================================
   Épreuve 1 — Course vers le Relais des Elfes (runner Canvas 2D)
   250 m (~25-30 s), saut variable, hitbox indulgentes.
   ========================================================= */
import { t, setText, randomVariant } from './i18n.js';

const W = 760;
const H = 320;
const GROUND = 268;
const TARGET_M = 250;
const PX_PER_M = 48;
const SPEED0 = 320;
const SPEED_MAX = 600;
const ACCEL_PER_M = 1.05;
const JUMP_V = -800;
const GRAVITY = 3400;
const GRAVITY_HOLD = 1900;
const SANTA_X = 110;
const INN_W = 330;
const DOOR_OFFSET = 112; // position de la porte dans l'auberge

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[(Math.random() * arr.length) | 0];
const hash = (i) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const lerp = (a, b, k) => a + (b - a) * k;

export function createSantaRun(ctx) {
  let root = null;
  let canvas = null;
  let g = null;
  let ro = null;
  let raf = 0;
  let last = 0;
  let s = null;
  let held = false;
  let els = {};
  let lastMeterShown = -1;

  const stars = Array.from({ length: 80 }, () => ({
    x: Math.random() * W,
    y: Math.random() * (GROUND - 110),
    r: Math.random() * 1.4 + 0.3,
    p: Math.random() * Math.PI * 2,
  }));
  const flakes = Array.from({ length: 50 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    r: Math.random() * 2 + 0.6,
    v: Math.random() * 30 + 25,
    d: Math.random() * Math.PI * 2,
  }));

  /* ---------------- État ---------------- */
  function newState() {
    return {
      mode: 'ready', // ready | running | crashed | won
      time: 0,
      distPx: 0,
      scroll: 0,
      speed: SPEED0,
      santa: { x: SANTA_X, y: GROUND, vy: 0, ground: true, phase: 0, alpha: 1 },
      obstacles: [],
      nextSpawnAt: 620,
      buffer: 0,
      coyote: 0,
      puffs: [],
      smoke: [],
      milestone: 0,
      inSightShown: false,
      crashT: 0,
      winT: 0,
      winFrom: null,
      innX: null,
      door: 0,
      completed: false,
      shake: 0,
    };
  }

  /* ---------------- Montage ---------------- */
  function template() {
    return `
      <div class="run-wrap">
        <div class="run-top">
          <span class="rp-label">0 m</span>
          <div class="rp-track" role="progressbar" data-i18n-attr="aria-label:run.progress" aria-valuemin="0" aria-valuemax="${TARGET_M}" aria-valuenow="0">
            <div class="rp-fill"></div>
            <div class="rp-santa" aria-hidden="true">🎅</div>
            <div class="rp-goal" aria-hidden="true">🏠</div>
          </div>
          <div class="run-meter"><strong class="rm-val">0</strong> / ${TARGET_M} m</div>
        </div>
        <div class="run-stage">
        <div class="run-canvas-wrap">
          <canvas data-i18n-attr="aria-label:run.canvas"></canvas>
          <div class="run-overlay ov-ready">
            <div class="ready-icons" aria-hidden="true">🎄🎁🛷</div>
            <h3 data-i18n="run.readyTitle"></h3>
            <p data-i18n-html="run.readyText"></p>
            <button class="btn btn-gold btn-go" type="button" data-i18n="run.go"></button>
            <p><small data-i18n-html="run.or"></small></p>
          </div>
          <div class="run-overlay ov-oops" hidden>
            <div class="oops-card">
              <h3 data-i18n="run.oopsTitle"></h3>
              <p class="oops-msg"></p>
              <p class="oops-dist"></p>
              <button class="btn btn-red btn-retry" type="button" data-i18n="run.retry"></button>
              <p class="oops-hint"><small data-i18n-html="run.retryHint"></small></p>
            </div>
          </div>
        </div>
        </div>
        <p class="run-tip" data-i18n="run.tip"></p>
      </div>`;
  }

  function mount(el) {
    root = el;
    root.innerHTML = template();
    ctx.applyI18n(root);
    canvas = root.querySelector('canvas');
    g = canvas.getContext('2d');
    els = {
      wrap: root.querySelector('.run-canvas-wrap'),
      fill: root.querySelector('.rp-fill'),
      santa: root.querySelector('.rp-santa'),
      track: root.querySelector('.rp-track'),
      meter: root.querySelector('.rm-val'),
      ready: root.querySelector('.ov-ready'),
      oops: root.querySelector('.ov-oops'),
      oopsMsg: root.querySelector('.oops-msg'),
      oopsDist: root.querySelector('.oops-dist'),
    };
    root.querySelector('.btn-go').addEventListener('click', (e) => { e.stopPropagation(); start(); });
    root.querySelector('.btn-retry').addEventListener('click', (e) => { e.stopPropagation(); resetRun(true); });
    els.wrap.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    ro = new ResizeObserver(resize);
    ro.observe(els.wrap);
    resize();
    resetRun(false);
    last = performance.now();
    raf = requestAnimationFrame(loop);
  }

  function unmount() {
    cancelAnimationFrame(raf);
    raf = 0;
    if (ro) ro.disconnect();
    ro = null;
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    if (root) root.innerHTML = '';
    root = null;
    canvas = null;
    g = null;
    held = false;
  }

  function resize() {
    if (!canvas) return;
    const cw = els.wrap.clientWidth || W;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round((cw * dpr * H) / W);
    const k = canvas.width / W;
    g.setTransform(k, 0, 0, k, 0, 0);
    if (s) draw();
  }

  function resetRun(autoStart) {
    s = newState();
    held = false;
    lastMeterShown = -1;
    els.oops.hidden = true;
    els.ready.hidden = autoStart;
    updateHud(0);
    if (autoStart) start();
  }

  function start() {
    if (!s || s.mode === 'running') return;
    if (s.mode !== 'ready') resetRun(false);
    ctx.audio.ensure();
    s.mode = 'running';
    els.ready.hidden = true;
    els.oops.hidden = true;
  }

  /* ---------------- Entrées ---------------- */
  function press() {
    if (!s) return;
    if (s.mode === 'ready') { start(); s.buffer = 0.12; held = true; return; }
    if (s.mode === 'running') { s.buffer = 0.12; held = true; return; }
    if (s.mode === 'crashed' && s.time - s.crashT > 0.45) resetRun(true);
  }

  function onPointerDown(e) {
    if (e.button !== 0 || e.target.closest('button')) return;
    e.preventDefault();
    press();
  }
  function onPointerUp() { held = false; }

  function onKeyDown(e) {
    if (ctx.isBlocked()) return;
    const jumpKey = e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW';
    if (jumpKey || ((e.code === 'Enter' || e.code === 'NumpadEnter') && s && s.mode !== 'running')) {
      e.preventDefault();
      if (document.activeElement && document.activeElement.tagName === 'BUTTON') document.activeElement.blur();
      if (!e.repeat) press();
    }
  }
  function onKeyUp(e) {
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') held = false;
  }

  /* ---------------- Boucle ---------------- */
  function loop(now) {
    if (!g) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    draw();
    raf = requestAnimationFrame(loop);
  }

  function makeObstacle(m) {
    const pool = ['gift', 'tree', 'gift', 'tree'];
    if (m > 55) pool.push('elf');
    if (m > 100) pool.push('pile', 'bigtree');
    if (m > 160) pool.push('elf', 'pile', 'bigtree');
    const type = pick(pool);
    const giftColors = [['#C62828', '#FBC02D'], ['#1B5E20', '#FBC02D'], ['#FFFDF9', '#C62828'], ['#1565C0', '#FFFDF9'], ['#FBC02D', '#C62828']];
    const base = { type, x: W + 30, extra: 0, colors: pick(giftColors), colors2: pick(giftColors), seed: Math.random() * 10 };
    switch (type) {
      case 'gift': return { ...base, w: 34, h: 32 };
      case 'pile': return { ...base, w: 38, h: 58 };
      case 'tree': return { ...base, w: 40, h: 62 };
      case 'bigtree': return { ...base, w: 50, h: 82 };
      default: return { ...base, type: 'elf', w: 48, h: 40, extra: 100 };
    }
  }

  function update(dt) {
    s.time += dt;
    const santa = s.santa;

    for (const f of flakes) {
      f.y += f.v * dt;
      f.x -= (s.mode === 'running' ? s.speed * 0.15 : 10) * dt;
      f.d += dt;
      if (f.y > H) { f.y = -4; f.x = Math.random() * W; }
      if (f.x < -5) f.x = W + 5;
    }
    s.puffs = s.puffs.filter((p) => (p.t += dt) < 0.45);
    s.smoke = s.smoke.filter((p) => {
      p.t += dt;
      p.y -= 18 * dt;
      p.dx += 8 * dt;
      return p.t < 2.4;
    });
    if (s.innX !== null && Math.random() < dt * 4) {
      s.smoke.push({ dx: 0, y: GROUND - 196, t: 0 });
    }
    if (s.shake > 0) s.shake = Math.max(0, s.shake - dt);

    if (s.mode === 'ready') {
      santa.phase += dt * 4;
      return;
    }

    if (s.mode === 'running') {
      const m = s.distPx / PX_PER_M;
      s.speed = Math.min(SPEED_MAX, SPEED0 + m * ACCEL_PER_M);
      s.distPx += s.speed * dt;
      s.scroll += s.speed * dt;
      santa.phase += dt * (8 + s.speed / 60);

      // Saut (tampon + « coyote time »)
      if (santa.ground) s.coyote = 0.08; else s.coyote -= dt;
      if (s.buffer > 0) {
        s.buffer -= dt;
        if (santa.ground || s.coyote > 0) {
          santa.vy = JUMP_V;
          santa.ground = false;
          s.coyote = 0;
          s.buffer = 0;
          ctx.audio.jump();
        }
      }
      const grav = held && santa.vy < 0 ? GRAVITY_HOLD : GRAVITY;
      santa.vy += grav * dt;
      santa.y += santa.vy * dt;
      if (santa.y >= GROUND) {
        if (!santa.ground) {
          s.puffs.push({ x: santa.x, t: 0 });
          ctx.audio.land();
        }
        santa.y = GROUND;
        santa.vy = 0;
        santa.ground = true;
      }

      // Obstacles
      if (m < TARGET_M - 26 && s.distPx >= s.nextSpawnAt) {
        const o = makeObstacle(m);
        s.obstacles.push(o);
        s.nextSpawnAt = s.distPx + s.speed * rand(0.85, 1.45) + rand(60, 170) + (o.type === 'elf' ? 150 : 0);
      }
      for (const o of s.obstacles) o.x -= (s.speed + o.extra) * dt;
      s.obstacles = s.obstacles.filter((o) => o.x + o.w > -60);

      // Collisions (boîtes indulgentes)
      const sb = { x: santa.x - 12, y: santa.y - 62, w: 26, h: 58 };
      for (const o of s.obstacles) {
        const inset = o.type === 'tree' || o.type === 'bigtree' ? 10 : 6;
        const ob = { x: o.x + inset, y: GROUND - o.h + 7, w: o.w - inset * 2, h: o.h - 7 };
        if (sb.x < ob.x + ob.w && sb.x + sb.w > ob.x && sb.y < ob.y + ob.h && sb.y + sb.h > ob.y) {
          crash(o.type);
          return;
        }
      }

      // Paliers de 50 m
      const step = Math.floor(m / 50);
      if (step > s.milestone && step < 5) {
        s.milestone = step;
        ctx.audio.milestone();
        if (step % 2 === 0) ctx.toast('run.milestone', { m: step * 50, left: TARGET_M - step * 50 }, 1800);
      }

      // L'auberge des elfes apparaît à l'approche
      const remainingPx = TARGET_M * PX_PER_M - s.distPx;
      if (remainingPx < W + 200) {
        s.innX = SANTA_X + remainingPx + 230 - DOOR_OFFSET;
        if (!s.inSightShown) {
          s.inSightShown = true;
          ctx.toast('run.inSight', {}, 1800);
        }
      }

      updateHud(Math.min(TARGET_M, m));
      if (m >= TARGET_M) win();
      return;
    }

    if (s.mode === 'won') {
      s.winT += dt;
      s.speed = Math.max(0, s.speed - 1400 * dt);
      s.scroll += s.speed * dt;
      s.innX -= s.speed * dt;
      for (const o of s.obstacles) o.x -= (s.speed + o.extra) * dt;
      // Le Père Noël atterrit puis marche jusqu'à la porte
      if (santa.y < GROUND || santa.vy !== 0) {
        santa.vy += GRAVITY * dt;
        santa.y = Math.min(GROUND, santa.y + santa.vy * dt);
        if (santa.y >= GROUND) { santa.vy = 0; santa.ground = true; }
      }
      const doorX = s.innX + DOOR_OFFSET + 26;
      if (santa.x < doorX - 2) {
        santa.x = Math.min(doorX, santa.x + 150 * dt);
        santa.phase += dt * 10;
      } else {
        s.door = Math.min(1, s.door + dt * 2.2);
        if (s.door >= 1) santa.alpha = Math.max(0, santa.alpha - dt * 2);
      }
      if (s.winT > 3 && !s.completed) {
        s.completed = true;
        ctx.complete();
      }
    }
  }

  function crash(type) {
    s.mode = 'crashed';
    s.crashT = s.time;
    s.shake = 0.35;
    held = false;
    ctx.audio.crash();
    const groupKey = type === 'bigtree' ? 'tree' : type === 'pile' ? 'gift' : type;
    const key = Math.random() < 0.6 ? `run.oops.${groupKey}` : 'run.oops.any';
    setText(els.oopsMsg, key, { i: randomVariant(key) });
    setText(els.oopsDist, 'run.oopsDist', { m: Math.floor(s.distPx / PX_PER_M), total: TARGET_M });
    setTimeout(() => {
      if (root && s && s.mode === 'crashed') {
        els.oops.hidden = false;
        ctx.audio.mock();
      }
    }, 380);
  }

  function win() {
    s.mode = 'won';
    s.winT = 0;
    s.winFrom = { x: s.santa.x, y: s.santa.y };
    if (s.innX === null) s.innX = SANTA_X + 230 - DOOR_OFFSET;
    updateHud(TARGET_M);
    ctx.audio.win();
    ctx.toast('run.arrived', {}, 2400);
  }

  function updateHud(m) {
    const v = Math.floor(m);
    if (v === lastMeterShown) return;
    lastMeterShown = v;
    const pct = (v / TARGET_M) * 100;
    els.fill.style.width = `${pct}%`;
    els.santa.style.left = `${pct}%`;
    els.meter.textContent = String(v);
    els.track.setAttribute('aria-valuenow', String(v));
  }

  /* ---------------- Dessin ---------------- */
  function rr(x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }
  function circle(x, y, r) {
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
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

  function draw() {
    g.save();
    if (s.shake > 0) g.translate(rand(-4, 4) * (s.shake / 0.35), rand(-3, 3) * (s.shake / 0.35));
    drawSky();
    drawHills(0.12, GROUND - 70, 26, '#BFD1E6', '#4A6A8F', 150, 0.9);
    drawHills(0.35, GROUND - 28, 18, '#DCE8F4', '#2E5E3E', 210, 1.15);
    drawGround();
    if (s.innX !== null) drawInn(s.innX);
    for (const o of s.obstacles) drawObstacle(o);
    if (s.santa.alpha > 0) {
      g.globalAlpha = s.santa.alpha;
      drawSanta(s.santa.x, s.santa.y, s.santa.phase, !s.santa.ground, s.mode === 'crashed');
      g.globalAlpha = 1;
    }
    drawPuffs();
    drawFlakes();
    g.restore();
  }

  function drawSky() {
    const grd = g.createLinearGradient(0, 0, 0, GROUND);
    grd.addColorStop(0, '#0B1A3A');
    grd.addColorStop(0.6, '#1E3A6E');
    grd.addColorStop(1, '#40639A');
    g.fillStyle = grd;
    g.fillRect(0, 0, W, H);
    g.fillStyle = '#FFFDF9';
    for (const st of stars) {
      g.globalAlpha = 0.45 + Math.sin(s.time * 2 + st.p) * 0.35;
      circle(st.x, st.y, st.r);
    }
    g.globalAlpha = 1;
    const mx = W - 120, my = 64;
    const glow = g.createRadialGradient(mx, my, 10, mx, my, 70);
    glow.addColorStop(0, 'rgba(255,248,225,.45)');
    glow.addColorStop(1, 'rgba(255,248,225,0)');
    g.fillStyle = glow;
    circle(mx, my, 70);
    g.fillStyle = '#FFF8E1';
    circle(mx, my, 24);
    g.fillStyle = 'rgba(200,190,160,.35)';
    circle(mx - 8, my - 5, 5);
    circle(mx + 7, my + 6, 3.5);
  }

  function hillY(wx, base, amp) {
    return base - Math.sin(wx * 0.0045) * amp - Math.sin(wx * 0.013 + 1.3) * amp * 0.4;
  }

  function drawHills(par, base, amp, color, treeColor, spacing, treeScale) {
    const off = s.scroll * par;
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(0, H);
    for (let x = 0; x <= W + 16; x += 16) g.lineTo(x, hillY(x + off, base, amp));
    g.lineTo(W, H);
    g.closePath();
    g.fill();
    g.fillStyle = treeColor;
    const first = Math.floor(off / spacing) - 1;
    for (let i = first; i < first + W / spacing + 3; i++) {
      if (hash(i) < 0.35) continue;
      const x = i * spacing - off + hash(i + 7) * spacing * 0.6;
      const y = hillY(x + off, base, amp) + 4;
      const hgt = (22 + hash(i + 3) * 22) * treeScale;
      g.beginPath();
      g.moveTo(x, y - hgt);
      g.lineTo(x - hgt * 0.38, y);
      g.lineTo(x + hgt * 0.38, y);
      g.closePath();
      g.fill();
    }
  }

  function drawGround() {
    const grd = g.createLinearGradient(0, GROUND, 0, H);
    grd.addColorStop(0, '#FFFDF9');
    grd.addColorStop(1, '#D6E4F2');
    g.fillStyle = grd;
    g.fillRect(0, GROUND, W, H - GROUND);
    g.fillStyle = '#B8CCE4';
    g.fillRect(0, GROUND, W, 2);
    const off = s.scroll;
    const sp = 46;
    const first = Math.floor(off / sp);
    g.fillStyle = 'rgba(150,180,215,.45)';
    for (let i = first; i < first + W / sp + 2; i++) {
      const x = i * sp - off;
      const y = GROUND + 10 + hash(i) * (H - GROUND - 18);
      g.beginPath();
      g.ellipse(x, y, 6 + hash(i + 1) * 10, 1.6, 0, 0, Math.PI * 2);
      g.fill();
    }
  }

  function drawFlakes() {
    g.fillStyle = '#FFFDF9';
    g.globalAlpha = 0.75;
    for (const f of flakes) circle(f.x + Math.sin(f.d) * 6, f.y, f.r);
    g.globalAlpha = 1;
  }

  function drawPuffs() {
    for (const p of s.puffs) {
      const k = p.t / 0.45;
      g.fillStyle = `rgba(255,253,249,${0.8 * (1 - k)})`;
      for (let i = -1; i <= 1; i += 2) circle(p.x + i * (8 + k * 22), GROUND - 4 - k * 6, 5 + k * 5);
    }
  }

  /* --- Relais des Elfes (atelier-restaurant) --- */
  function drawInn(x) {
    const y = GROUND;
    // Fumée de cheminée
    for (const p of s.smoke) {
      g.fillStyle = `rgba(230,235,245,${0.5 * (1 - p.t / 2.4)})`;
      circle(x + 263 + p.dx, p.y, 6 + p.t * 7);
    }
    // Cheminée
    g.fillStyle = '#8D3B2B';
    g.fillRect(x + 250, y - 196, 26, 50);
    g.fillStyle = '#FFFDF9';
    rr(x + 246, y - 202, 34, 9, 4);
    g.fill();
    // Murs en bois
    g.fillStyle = '#6D4C41';
    g.fillRect(x, y - 140, INN_W, 140);
    g.strokeStyle = 'rgba(62,39,35,.6)';
    g.lineWidth = 2;
    for (let i = 1; i < 7; i++) {
      g.beginPath();
      g.moveTo(x, y - i * 20);
      g.lineTo(x + INN_W, y - i * 20);
      g.stroke();
    }
    // Toit enneigé
    g.fillStyle = '#4E342E';
    g.beginPath();
    g.moveTo(x - 22, y - 136);
    g.lineTo(x + INN_W / 2, y - 210);
    g.lineTo(x + INN_W + 22, y - 136);
    g.closePath();
    g.fill();
    g.fillStyle = '#FFFDF9';
    g.beginPath();
    g.moveTo(x - 26, y - 134);
    g.lineTo(x + INN_W / 2, y - 214);
    g.lineTo(x + INN_W + 26, y - 134);
    g.quadraticCurveTo(x + INN_W - 10, y - 126, x + INN_W - 40, y - 138);
    g.quadraticCurveTo(x + INN_W / 2, y - 120, x + 60, y - 138);
    g.quadraticCurveTo(x + 10, y - 126, x - 26, y - 134);
    g.fill();
    // Fenêtres chaleureuses
    const win = (wx, wy) => {
      const glow = g.createRadialGradient(wx + 22, wy + 20, 4, wx + 22, wy + 20, 46);
      glow.addColorStop(0, 'rgba(255,193,7,.55)');
      glow.addColorStop(1, 'rgba(255,193,7,0)');
      g.fillStyle = glow;
      circle(wx + 22, wy + 20, 46);
      g.fillStyle = '#3E2723';
      rr(wx - 4, wy - 4, 52, 48, 4);
      g.fill();
      g.fillStyle = '#FFCA28';
      g.fillRect(wx, wy, 44, 40);
      g.fillStyle = '#3E2723';
      g.fillRect(wx + 20, wy, 4, 40);
      g.fillRect(wx, wy + 18, 44, 4);
      g.fillStyle = '#FFFDF9';
      rr(wx - 6, wy + 40, 56, 6, 3);
      g.fill();
    };
    win(x + 26, y - 110);
    win(x + 200, y - 110);
    // Silhouette d'elfe cuisinier dans la fenêtre
    g.fillStyle = 'rgba(62,39,35,.55)';
    circle(x + 222, y - 86, 7);
    g.beginPath();
    g.moveTo(x + 214, y - 92);
    g.lineTo(x + 222, y - 108);
    g.lineTo(x + 230, y - 92);
    g.fill();
    // Porte
    const dx = x + DOOR_OFFSET;
    const dw = 56, dh = 86;
    g.fillStyle = '#FFE082';
    rr(dx, y - dh, dw, dh, 8);
    g.fill();
    const open = s.door;
    g.fillStyle = '#C62828';
    g.save();
    g.beginPath();
    g.rect(dx, y - dh, dw, dh);
    g.clip();
    rr(dx, y - dh, dw * (1 - open * 0.85), dh, 8);
    g.fill();
    g.fillStyle = '#FBC02D';
    if (open < 0.5) circle(dx + dw - 10, y - 40, 3.5);
    g.restore();
    // Couronne sur la porte
    if (open < 0.3) {
      g.strokeStyle = '#1B5E20';
      g.lineWidth = 6;
      g.beginPath();
      g.arc(dx + dw / 2, y - 60, 11, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = '#C62828';
      circle(dx + dw / 2, y - 49, 3);
    }
    // Enseigne
    g.fillStyle = '#8D6E63';
    g.strokeStyle = '#3E2723';
    g.lineWidth = 3;
    rr(x + 66, y - 140, 158, 36, 6);
    g.fill();
    g.stroke();
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#FBC02D';
    g.font = 'bold 13px "Trebuchet MS", sans-serif';
    g.fillText(`🥕 ${t('run.innSign', {}, 'fr')}`, x + 145, y - 129);
    g.fillStyle = 'rgba(255, 236, 179, 0.85)';
    g.font = 'italic bold 11px "Trebuchet MS", sans-serif';
    g.fillText(t('run.innSign', {}, 'en'), x + 145, y - 114);
    g.textAlign = 'start';
    g.textBaseline = 'alphabetic';
    // Lanternes
    g.fillStyle = '#FFCA28';
    circle(x + 100, y - 70, 5);
    circle(x + 182, y - 70, 5);
  }

  /* --- Père Noël --- */
  function drawSanta(x, y, phase, air, dizzy) {
    g.save();
    g.translate(x, y);
    if (dizzy) g.rotate(-0.25);
    const swing = air ? 0.5 : Math.sin(phase);
    const bob = air ? 0 : Math.abs(Math.sin(phase)) * -2.5;
    g.translate(0, bob);

    const leg = (ox, ang, color) => {
      g.save();
      g.translate(ox, -16);
      g.rotate(ang);
      g.fillStyle = color;
      rr(-4.5, 0, 9, 12, 3);
      g.fill();
      g.fillStyle = '#212121';
      rr(-5, 9, 14, 7, 3);
      g.fill();
      g.restore();
    };

    leg(-4, air ? -0.5 : swing * 0.75, '#9E2020');
    g.save();
    g.translate(-6, -42);
    g.rotate(air ? -2.4 : swing * 0.8);
    g.fillStyle = '#9E2020';
    rr(-4, 0, 8, 17, 4);
    g.fill();
    g.fillStyle = '#1B5E20';
    circle(0, 19, 4.5);
    g.restore();
    g.fillStyle = '#C62828';
    g.beginPath();
    g.ellipse(0, -33, 18, 20, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#FFFDF9';
    rr(-17, -19, 34, 6, 3);
    g.fill();
    g.fillRect(-2, -52, 5, 34);
    g.fillStyle = '#212121';
    g.fillRect(-18, -34, 36, 6);
    g.strokeStyle = '#FBC02D';
    g.lineWidth = 2;
    g.strokeRect(-4, -35, 8, 8);
    leg(5, air ? 0.6 : -swing * 0.75, '#C62828');
    g.fillStyle = '#F8D3B5';
    circle(6, -58, 11);
    g.fillStyle = '#FFFDF9';
    g.beginPath();
    g.moveTo(-4, -60);
    g.quadraticCurveTo(-4, -38, 8, -39);
    g.quadraticCurveTo(21, -42, 18, -58);
    g.quadraticCurveTo(10, -51, -4, -60);
    g.fill();
    g.fillStyle = '#E57373';
    circle(16, -58, 3);
    if (dizzy) {
      g.strokeStyle = '#3E2723';
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(8, -65); g.lineTo(13, -60); g.moveTo(13, -65); g.lineTo(8, -60);
      g.stroke();
    } else {
      g.fillStyle = '#3E2723';
      circle(11, -62, 1.7);
    }
    g.fillStyle = '#FFFDF9';
    g.beginPath();
    g.ellipse(13, -54, 6, 2.6, 0.1, 0, Math.PI * 2);
    g.fill();
    const hb = air ? -4 : Math.sin(phase * 0.5) * 2;
    g.fillStyle = '#C62828';
    g.beginPath();
    g.moveTo(-5, -64);
    g.quadraticCurveTo(-1, -86, -17, -79 + hb);
    g.quadraticCurveTo(6, -82, 18, -64);
    g.closePath();
    g.fill();
    g.fillStyle = '#FFFDF9';
    rr(-7, -69, 27, 7, 3.5);
    g.fill();
    circle(-18, -78 + hb, 4.5);
    g.save();
    g.translate(4, -44);
    g.rotate(air ? -2.2 : -swing * 0.8 + 0.15);
    g.fillStyle = '#C62828';
    rr(-4, 0, 8, 17, 4);
    g.fill();
    g.fillStyle = '#FFFDF9';
    g.fillRect(-4.5, 13, 9, 3);
    g.fillStyle = '#1B5E20';
    circle(0, 19, 4.5);
    g.restore();
    if (dizzy) {
      g.fillStyle = '#FBC02D';
      for (let i = 0; i < 3; i++) {
        const a = s.time * 5 + (i * Math.PI * 2) / 3;
        circle(6 + Math.cos(a) * 16, -86 + Math.sin(a) * 5, 2.8);
      }
    }
    g.restore();
  }

  /* --- Obstacles --- */
  function drawObstacle(o) {
    if (o.type === 'tree' || o.type === 'bigtree') drawTree(o);
    else if (o.type === 'gift') drawGift(o.x, GROUND - o.h, o.w, o.h, o.colors);
    else if (o.type === 'pile') {
      drawGift(o.x, GROUND - 30, o.w, 30, o.colors);
      drawGift(o.x + 5, GROUND - o.h, o.w - 10, 28, o.colors2);
    } else drawElf(o);
  }

  function drawTree(o) {
    const { x, w, h } = o;
    const cx = x + w / 2;
    g.fillStyle = '#5D4037';
    g.fillRect(cx - 5, GROUND - 10, 10, 10);
    const levels = [
      { yb: GROUND - 8, yt: GROUND - h * 0.62, hw: w / 2, c: '#1B5E20' },
      { yb: GROUND - h * 0.36, yt: GROUND - h * 0.86, hw: w * 0.4, c: '#1E6B26' },
      { yb: GROUND - h * 0.62, yt: GROUND - h, hw: w * 0.3, c: '#2E7D32' },
    ];
    for (const L of levels) {
      g.fillStyle = L.c;
      g.beginPath();
      g.moveTo(cx, L.yt);
      g.lineTo(cx - L.hw, L.yb);
      g.lineTo(cx + L.hw, L.yb);
      g.closePath();
      g.fill();
      g.strokeStyle = 'rgba(255,253,249,.85)';
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(cx - L.hw + 3, L.yb - 1);
      g.quadraticCurveTo(cx - L.hw / 2, L.yb - 5, cx, L.yb - 1);
      g.quadraticCurveTo(cx + L.hw / 2, L.yb - 5, cx + L.hw - 3, L.yb - 1);
      g.stroke();
    }
    const balls = [['#C62828', -0.22, 0.3], ['#FBC02D', 0.2, 0.22], ['#42A5F5', 0.05, 0.55], ['#C62828', -0.12, 0.72]];
    for (const [c, dx, dy] of balls) {
      g.fillStyle = c;
      circle(cx + dx * w, GROUND - h * dy, 2.6);
    }
    g.fillStyle = '#FBC02D';
    star(cx, GROUND - h - 2, 6);
  }

  function drawGift(x, y, w, h, [box, ribbon]) {
    g.fillStyle = 'rgba(0,0,0,.12)';
    g.beginPath();
    g.ellipse(x + w / 2, GROUND + 2, w / 2 + 2, 3, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = box;
    rr(x, y + 5, w, h - 5, 3);
    g.fill();
    g.fillStyle = 'rgba(0,0,0,.12)';
    g.fillRect(x + w * 0.72, y + 5, w * 0.28, h - 5);
    g.fillStyle = box;
    rr(x - 2, y + 2, w + 4, 8, 2);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,.15)';
    g.fillRect(x - 2, y + 2, w + 4, 2);
    g.fillStyle = ribbon;
    g.fillRect(x + w / 2 - 3, y + 2, 6, h - 2);
    g.fillRect(x, y + h * 0.55, w, 5);
    g.beginPath();
    g.ellipse(x + w / 2 - 6, y - 1, 6, 3.5, -0.5, 0, Math.PI * 2);
    g.ellipse(x + w / 2 + 6, y - 1, 6, 3.5, 0.5, 0, Math.PI * 2);
    g.fill();
    circle(x + w / 2, y + 1, 2.6);
  }

  function drawElf(o) {
    const { x, w } = o;
    const y = GROUND;
    const wob = Math.sin(s.time * 14 + o.seed) * 1.2;
    g.strokeStyle = 'rgba(255,253,249,.85)';
    g.lineWidth = 2;
    g.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const ly = y - 10 - i * 10;
      g.beginPath();
      g.moveTo(x + w + 6 + i * 4, ly);
      g.lineTo(x + w + 20 + i * 6, ly);
      g.stroke();
    }
    g.strokeStyle = '#FBC02D';
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(x + w - 2, y - 2);
    g.lineTo(x + 8, y - 2);
    g.quadraticCurveTo(x - 2, y - 2, x + 1, y - 12);
    g.stroke();
    g.fillStyle = '#C62828';
    rr(x + 4, y - 13, w - 8, 7, 3);
    g.fill();
    g.fillStyle = '#FFFDF9';
    rr(x + 2, y - 21 + wob, 18, 6, 3);
    g.fill();
    g.fillStyle = '#C62828';
    g.fillRect(x + 6, y - 21 + wob, 3, 6);
    g.fillRect(x + 12, y - 21 + wob, 3, 6);
    g.fillStyle = '#1B5E20';
    rr(x - 2, y - 23 + wob, 7, 8, 3);
    g.fill();
    g.fillStyle = '#2E7D32';
    g.beginPath();
    g.ellipse(x + w * 0.55, y - 22 + wob, 11, 10, -0.3, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#4E342E';
    g.fillRect(x + w * 0.55 - 10, y - 21 + wob, 20, 3);
    g.strokeStyle = '#2E7D32';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(x + w * 0.5, y - 28 + wob);
    g.lineTo(x + w * 0.38, y - 42 + wob);
    g.moveTo(x + w * 0.62, y - 28 + wob);
    g.lineTo(x + w * 0.7, y - 42 + wob);
    g.stroke();
    g.fillStyle = '#F8D3B5';
    circle(x + w * 0.38, y - 43 + wob, 2.6);
    circle(x + w * 0.7, y - 43 + wob, 2.6);
    const hx = x + w * 0.5, hy = y - 34 + wob;
    circle(hx, hy, 8);
    g.beginPath();
    g.moveTo(hx - 7, hy - 2);
    g.lineTo(hx - 13, hy - 6);
    g.lineTo(hx - 6, hy + 3);
    g.fill();
    g.fillStyle = '#3E2723';
    circle(hx - 3, hy - 1, 1.4);
    g.strokeStyle = '#8D3B2B';
    g.lineWidth = 1.4;
    g.beginPath();
    g.arc(hx - 2, hy + 2, 3, 0.2, Math.PI - 0.2);
    g.stroke();
    const flap = Math.sin(s.time * 12 + o.seed) * 3;
    g.fillStyle = '#C62828';
    g.beginPath();
    g.moveTo(hx - 7, hy - 5);
    g.quadraticCurveTo(hx + 6, hy - 18, hx + 22, hy - 10 + flap);
    g.quadraticCurveTo(hx + 8, hy - 6, hx + 7, hy - 3);
    g.closePath();
    g.fill();
    g.fillStyle = '#FFFDF9';
    circle(hx + 22, hy - 10 + flap, 3.2);
    g.lineCap = 'butt';
  }

  return {
    mount,
    unmount,
    restart() {
      if (root) resetRun(false);
    },
  };
}

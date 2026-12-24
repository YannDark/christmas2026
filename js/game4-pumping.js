/* =========================================================
   Épreuve 4 — Curage & Pompage de la Logistique
   1. Hydrocurage : 2 bouchons, 3 clics rapides chacun
   2. Alignement : grille 5x5 de tuyaux à pivoter (90°)
   3. Pompe de relevage : manomètre jusqu'à 4,5 bars + aspiration des cadeaux
   ========================================================= */
import { setText } from './i18n.js';

const N = 5;
const SRC_ROW = 1;      // la cuve d'aspiration alimente (1,0) par la gauche
const DST_ROW = 3;      // la hotte est raccordée à (3,4) par la droite
const HITS_NEEDED = 3;
const REFORM_MS = 1300;
const TARGET_BAR = 4.5;
const MAX_BAR = 6;

// Directions : 0 = N, 1 = E, 2 = S, 3 = O
const DR = [-1, 0, 1, 0];
const DC = [0, 1, 0, -1];
const BASE = { straight: [0, 2], elbow: [0, 1] };

// Chemin solution (ligne, colonne, ouvertures)
const SOLUTION = [
  [1, 0, [3, 1]],
  [1, 1, [3, 2]],
  [2, 1, [0, 2]],
  [3, 1, [0, 1]],
  [3, 2, [3, 0]],
  [2, 2, [2, 1]],
  [2, 3, [3, 2]],
  [3, 3, [0, 1]],
  [3, 4, [3, 1]],
];

const randInt = (n) => Math.floor(Math.random() * n);

function openings(tile) {
  const r = ((tile.rot % 4) + 4) % 4;
  return BASE[tile.type].map((d) => (d + r) % 4);
}

/** Déduit type + rotation correcte d'une case à partir de ses ouvertures. */
function solveTile(dirs) {
  const [a, b] = dirs;
  if ((a + 2) % 4 === b) return { type: 'straight', rot: a % 2 };
  for (let r = 0; r < 4; r++) {
    const set = [r, (r + 1) % 4];
    if (set.includes(a) && set.includes(b)) return { type: 'elbow', rot: r };
  }
  return { type: 'straight', rot: 0 };
}

function pipeSvg(type) {
  const d = type === 'straight' ? 'M50 0 L50 100' : 'M50 0 L50 32 Q50 50 68 50 L100 50';
  const flanges = type === 'straight'
    ? '<rect class="flange" x="30" y="0" width="40" height="8" rx="2"/><rect class="flange" x="30" y="92" width="40" height="8" rx="2"/>'
    : '<rect class="flange" x="30" y="0" width="40" height="8" rx="2"/><rect class="flange" x="92" y="30" width="8" height="40" rx="2"/>';
  return `
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <g class="pipe-rot">
        <path class="pipe-case" d="${d}"/>
        <path class="pipe-core" d="${d}"/>
        <path class="pipe-flow" d="${d}"/>
        ${flanges}
        <circle class="pipe-bolt" cx="50" cy="50" r="5"/>
      </g>
    </svg>`;
}

function clogSvg() {
  return `
    <svg viewBox="0 0 120 90" aria-hidden="true">
      <path class="clog-blob" d="M18 50 Q10 26 34 20 Q46 4 66 14 Q90 6 100 28 Q116 44 102 62 Q100 84 72 80 Q54 92 38 80 Q12 78 18 50 Z"/>
      <path class="clog-grease" d="M30 40 Q44 30 58 40 Q72 50 88 38" stroke-width="5" fill="none" stroke-linecap="round"/>
      <rect class="clog-wipe" x="40" y="44" width="30" height="20" rx="2" transform="rotate(-14 55 54)"/>
      <path d="M44 50 l20 -5 M46 56 l20 -5" stroke="#B0BEC5" stroke-width="1.5" transform="rotate(-14 55 54)"/>
      <rect class="clog-wipe" x="70" y="22" width="22" height="16" rx="2" transform="rotate(20 81 30)"/>
      <circle cx="34" cy="62" r="4" fill="#FFF59D" opacity=".7"/>
      <circle cx="90" cy="58" r="3" fill="#FFF59D" opacity=".7"/>
      <g class="clog-face">
        <circle cx="54" cy="34" r="3" fill="#3E2723"/><circle cx="70" cy="34" r="3" fill="#3E2723"/>
        <path d="M54 44 Q62 50 70 44" stroke="#3E2723" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      </g>
    </svg>`;
}

function gaugeSvg() {
  const cx = 100, cy = 108, r = 78;
  const pt = (v, rad) => {
    const a = (v / MAX_BAR) * Math.PI;
    return [cx - rad * Math.cos(a), cy - rad * Math.sin(a)];
  };
  const arc = (v0, v1, rad) => {
    const [x0, y0] = pt(v0, rad);
    const [x1, y1] = pt(v1, rad);
    return `M${x0.toFixed(1)} ${y0.toFixed(1)} A${rad} ${rad} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  };
  let ticks = '';
  for (let v = 0; v <= MAX_BAR * 2; v++) {
    const val = v / 2;
    const major = v % 2 === 0;
    const [x0, y0] = pt(val, r - (major ? 14 : 8));
    const [x1, y1] = pt(val, r);
    ticks += `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="#263238" stroke-width="${major ? 3 : 1.5}"/>`;
    if (major) {
      const [lx, ly] = pt(val, r - 26);
      ticks += `<text x="${lx.toFixed(1)}" y="${(ly + 5).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="bold" fill="#263238">${val}</text>`;
    }
  }
  return `
    <svg class="gauge-svg" viewBox="0 0 200 140" aria-hidden="true">
      <circle cx="${cx}" cy="${cy}" r="${r + 14}" fill="#B8860B"/>
      <circle cx="${cx}" cy="${cy}" r="${r + 8}" fill="#FFFDF9"/>
      <path d="${arc(0, 3.5, r - 4)}" stroke="#90CAF9" stroke-width="8" fill="none"/>
      <path d="${arc(3.5, 4, r - 4)}" stroke="#FFE082" stroke-width="8" fill="none"/>
      <path d="${arc(4, 5, r - 4)}" stroke="#43A047" stroke-width="10" fill="none"/>
      <path d="${arc(5, 6, r - 4)}" stroke="#E53935" stroke-width="8" fill="none"/>
      ${ticks}
      <g class="needle" style="transform: rotate(0deg); transform-origin: ${cx}px ${cy}px">
        <path d="M${cx} ${cy - 4} L${cx - r + 16} ${cy} L${cx} ${cy + 4} Z" fill="#C62828"/>
      </g>
      <circle cx="${cx}" cy="${cy}" r="9" fill="#263238"/>
      <circle cx="${cx}" cy="${cy}" r="4" fill="#FBC02D"/>
    </svg>`;
}

export function createPumping(ctx) {
  let root = null;
  let els = {};
  let timers = [];
  let raf = 0;
  let st = null;

  const later = (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id); return id; };
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

  function newState() {
    return {
      phase: 1,
      sections: [{ hits: 0, done: false, timer: 0 }, { hits: 0, done: false, timer: 0 }],
      grid: makeGrid(),
      connected: false,
      litPath: [],
      pumping: false,
      done: false,
    };
  }

  function makeGrid() {
    let grid;
    do {
      grid = [];
      for (let r = 0; r < N; r++) {
        const row = [];
        for (let c = 0; c < N; c++) {
          row.push({
            type: Math.random() < 0.55 ? 'elbow' : 'straight',
            rot: randInt(4),
            material: Math.random() < 0.5 ? 'pvc' : 'iron',
          });
        }
        grid.push(row);
      }
      for (const [r, c, dirs] of SOLUTION) {
        const sol = solveTile(dirs);
        grid[r][c].type = sol.type;
        // rotation de départ volontairement fausse
        grid[r][c].rot = (sol.rot + 1 + randInt(3)) % 4;
      }
    } while (flow(grid).connected);
    return grid;
  }

  /** Calcule les cases alimentées depuis la cuve. */
  function flow(grid) {
    const lit = new Set();
    const parent = new Map();
    const startTile = grid[SRC_ROW][0];
    if (!openings(startTile).includes(3)) return { lit, connected: false, path: [] };
    const key = (r, c) => `${r},${c}`;
    const queue = [[SRC_ROW, 0]];
    lit.add(key(SRC_ROW, 0));
    while (queue.length) {
      const [r, c] = queue.shift();
      for (const d of openings(grid[r][c])) {
        const nr = r + DR[d];
        const nc = c + DC[d];
        if (nr < 0 || nr >= N || nc < 0 || nc >= N) continue;
        const k = key(nr, nc);
        if (lit.has(k)) continue;
        if (openings(grid[nr][nc]).includes((d + 2) % 4)) {
          lit.add(k);
          parent.set(k, key(r, c));
          queue.push([nr, nc]);
        }
      }
    }
    const endKey = key(DST_ROW, N - 1);
    const connected = lit.has(endKey) && openings(grid[DST_ROW][N - 1]).includes(1);
    const path = [];
    if (connected) {
      let k = endKey;
      while (k) {
        path.unshift(k.split(',').map(Number));
        k = parent.get(k);
      }
    }
    return { lit, connected, path };
  }

  /* ---------------- Rendu ---------------- */
  function template() {
    const sections = [0, 1].map((i) => `
      <div class="jet-section" data-s="${i}">
        <div class="jet-head">
          <strong data-i18n="pump.section" data-i18n-params='{"n":${i + 1}}'></strong>
          <span class="jet-hits" data-i18n="pump.hits" data-i18n-mode="inline" data-i18n-params='{"n":0}'></span>
        </div>
        <div class="jet-pipe">
          <div class="nozzle" aria-hidden="true"><span class="hose"></span><span class="lance"></span></div>
          <div class="jet-stream" aria-hidden="true"></div>
          <div class="pipe-tube">
            <div class="pipe-water"></div>
            <button class="clog" type="button" data-s="${i}" data-i18n-attr="aria-label:pump.clog">${clogSvg()}</button>
          </div>
          <div class="droplets" aria-hidden="true"></div>
        </div>
        <p class="clog-label" data-i18n="pump.clog"></p>
      </div>`).join('');

    let tiles = '';
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const tile = st.grid[r][c];
        tiles += `<button class="tile mat-${tile.material}" type="button" data-r="${r}" data-c="${c}"
          style="grid-row:${r + 1};grid-column:${c + 2}"
          data-i18n-attr="aria-label:pump.tile" data-i18n-params='{"r":${r + 1},"c":${c + 1}}'>${pipeSvg(tile.type)}</button>`;
      }
    }

    return `
      <div class="pumping">
        <ol class="pump-steps">
          <li data-p="1"><span class="ps-num">1</span><span data-i18n="pump.step1" data-i18n-mode="inline"></span></li>
          <li data-p="2"><span class="ps-num">2</span><span data-i18n="pump.step2" data-i18n-mode="inline"></span></li>
          <li data-p="3"><span class="ps-num">3</span><span data-i18n="pump.step3" data-i18n-mode="inline"></span></li>
        </ol>
        <div class="pump-layout">
          <div class="pump-main">
            <section class="phase phase-jet">
              <h3 data-i18n="pump.p1Title"></h3>
              <p data-i18n-html="pump.p1Text"></p>
              <div class="jet-sections">${sections}</div>
            </section>
            <section class="phase phase-grid" hidden>
              <h3 data-i18n="pump.p2Title"></h3>
              <p data-i18n-html="pump.p2Text"></p>
              <div class="board-fit">
              <div class="pipe-board">
                <div class="board-tank" style="grid-row:${SRC_ROW + 1};grid-column:1">
                  <div class="tank-body"><div class="tank-level"></div><span class="tank-icon">🛢️</span></div>
                  <span class="board-label" data-i18n="pump.tank"></span>
                  <span class="stub stub-right"></span>
                </div>
                ${tiles}
                <div class="board-hopper" style="grid-row:${DST_ROW + 1};grid-column:${N + 2}">
                  <span class="stub stub-left"></span>
                  <div class="hopper-body"><span class="hopper-icon">🛷</span><span class="hopper-count">0</span></div>
                  <span class="board-label" data-i18n="pump.hopper"></span>
                </div>
                <div class="gift-layer" aria-hidden="true"></div>
              </div>
              </div>
            </section>
          </div>
          <aside class="pump-side">
            <div class="station-plate" data-i18n="pump.station" data-i18n-mode="inline"></div>
            <div class="gauge">
              <p class="gauge-title" data-i18n="pump.gauge" data-i18n-mode="inline"></p>
              ${gaugeSvg()}
              <div class="gauge-readout"><span class="gauge-val">0.0</span> <span data-i18n="pump.unit"></span></div>
            </div>
            <h4 class="p3-title" data-i18n="pump.p3Title"></h4>
            <button class="pump-btn" type="button" disabled>
              <span class="pump-btn-cap"></span>
              <span class="pump-btn-label" data-i18n="pump.button"></span>
            </button>
            <p class="pump-status" data-i18n="pump.locked"></p>
          </aside>
        </div>
      </div>`;
  }

  function render() {
    clearTimers();
    cancelAnimationFrame(raf);
    st = newState();
    root.innerHTML = template();
    ctx.applyI18n(root);
    els = {
      wrap: root.querySelector('.pumping'),
      steps: [...root.querySelectorAll('.pump-steps li')],
      jetPhase: root.querySelector('.phase-jet'),
      gridPhase: root.querySelector('.phase-grid'),
      sections: [...root.querySelectorAll('.jet-section')],
      board: root.querySelector('.pipe-board'),
      tiles: [...root.querySelectorAll('.tile')],
      giftLayer: root.querySelector('.gift-layer'),
      hopper: root.querySelector('.board-hopper'),
      hopperCount: root.querySelector('.hopper-count'),
      tank: root.querySelector('.board-tank'),
      needle: root.querySelector('.needle'),
      gaugeVal: root.querySelector('.gauge-val'),
      gauge: root.querySelector('.gauge'),
      btn: root.querySelector('.pump-btn'),
      status: root.querySelector('.pump-status'),
    };
    root.querySelector('.jet-sections').addEventListener('click', (e) => {
      const clog = e.target.closest('.clog');
      if (clog) hitClog(Number(clog.dataset.s));
    });
    els.board.addEventListener('click', (e) => {
      const tile = e.target.closest('.tile');
      if (tile) rotateTile(Number(tile.dataset.r), Number(tile.dataset.c));
    });
    els.btn.addEventListener('click', startPump);
    els.tiles.forEach((tile) => applyRotation(tile, false));
    setPhase(1);
    updateFlow(false);
  }

  function setPhase(p) {
    st.phase = p;
    els.steps.forEach((li) => {
      const n = Number(li.dataset.p);
      li.classList.toggle('done', n < p || (n === 3 && st.done));
      li.classList.toggle('current', n === p && !st.done);
    });
  }

  /* ---------------- Phase 1 : hydrocurage ---------------- */
  function hitClog(i) {
    if (st.phase !== 1) return;
    const sec = st.sections[i];
    if (sec.done) return;
    const el = els.sections[i];
    sec.hits++;
    ctx.audio.jet();
    el.classList.remove('firing');
    void el.offsetWidth;
    el.classList.add('firing');
    spawnDroplets(el);
    const clog = el.querySelector('.clog');
    clog.style.setProperty('--hp', String(1 - sec.hits / (HITS_NEEDED + 0.5)));
    clog.classList.remove('hit');
    void clog.offsetWidth;
    clog.classList.add('hit');
    setText(el.querySelector('.jet-hits'), 'pump.hits', { n: sec.hits });
    clearTimeout(sec.timer);
    if (sec.hits >= HITS_NEEDED) {
      sec.done = true;
      el.classList.add('cleared');
      setText(el.querySelector('.jet-hits'), 'pump.clear');
      later(() => ctx.audio.splash(), 120);
      ctx.toast('pump.sectionDone', { n: i + 1 }, 1800);
      if (st.sections.every((s) => s.done)) {
        setText(els.status, 'pump.p1Done');
        later(() => {
          if (!root) return;
          ctx.audio.whoosh();
          els.jetPhase.hidden = true;
          els.gridPhase.hidden = false;
          setPhase(2);
          setText(els.status, 'pump.waiting');
        }, 1500);
      }
      return;
    }
    // Pas assez rapide ? Le bouchon se reforme.
    sec.timer = later(() => {
      if (!root || sec.done) return;
      sec.hits = 0;
      clog.style.setProperty('--hp', '1');
      clog.classList.remove('hit');
      void clog.offsetWidth;
      clog.classList.add('reform');
      later(() => clog.classList.remove('reform'), 500);
      setText(el.querySelector('.jet-hits'), 'pump.hits', { n: 0 });
      ctx.audio.blorp();
      ctx.toast('pump.reform', {}, 1600);
    }, REFORM_MS);
  }

  function spawnDroplets(section) {
    const box = section.querySelector('.droplets');
    for (let k = 0; k < 10; k++) {
      const d = document.createElement('span');
      d.style.setProperty('--dx', `${(Math.random() - 0.3) * 90}px`);
      d.style.setProperty('--dy', `${-20 - Math.random() * 60}px`);
      d.style.animationDelay = `${Math.random() * 0.12}s`;
      box.append(d);
      later(() => d.remove(), 800);
    }
  }

  /* ---------------- Phase 2 : alignement ---------------- */
  function applyRotation(tileEl, animate) {
    const tile = st.grid[Number(tileEl.dataset.r)][Number(tileEl.dataset.c)];
    const g = tileEl.querySelector('.pipe-rot');
    g.style.transition = animate ? '' : 'none';
    g.style.transform = `rotate(${tile.rot * 90}deg)`;
  }

  function rotateTile(r, c) {
    if (st.phase !== 2 || st.connected) {
      if (st.phase === 1) ctx.toast('pump.locked', {}, 1500);
      return;
    }
    const tile = st.grid[r][c];
    tile.rot++;
    ctx.audio.ratchet();
    const el = els.tiles.find((n) => Number(n.dataset.r) === r && Number(n.dataset.c) === c);
    applyRotation(el, true);
    updateFlow(true);
  }

  function updateFlow(announce) {
    const res = flow(st.grid);
    els.tiles.forEach((el) => {
      el.classList.toggle('lit', res.lit.has(`${el.dataset.r},${el.dataset.c}`));
    });
    els.tank.classList.toggle('lit', res.lit.size > 0);
    st.connected = res.connected;
    st.litPath = res.path;
    els.hopper.classList.toggle('lit', res.connected);
    els.board.classList.toggle('complete', res.connected);
    if (res.connected && announce) {
      ctx.audio.sparkle();
      ctx.toast('pump.connected', {}, 2000);
      setText(els.status, 'pump.connected');
      els.btn.disabled = false;
      els.btn.classList.add('ready');
      setPhase(3);
    }
  }

  /* ---------------- Phase 3 : pompe de relevage ---------------- */
  function startPump() {
    if (!st.connected || st.pumping || st.done) return;
    st.pumping = true;
    els.btn.disabled = true;
    els.btn.classList.remove('ready');
    els.btn.classList.add('running');
    els.wrap.classList.add('pumping-on');
    setText(els.status, 'pump.running');
    ctx.audio.pump(3.6);
    animateGauge();
    later(sendGifts, 1500);
  }

  function animateGauge() {
    const t0 = performance.now();
    const DUR = 2600;
    const step = (now) => {
      if (!root) return;
      const k = Math.min(1, (now - t0) / DUR);
      const ease = 1 - Math.pow(1 - k, 3);
      // léger dépassement puis stabilisation dans la zone verte
      const overshoot = Math.sin(k * Math.PI) * 0.35;
      const jitter = k < 1 ? (Math.random() - 0.5) * 0.08 : 0;
      const v = Math.min(MAX_BAR, TARGET_BAR * ease + overshoot * (1 - k) + jitter);
      els.needle.style.transform = `rotate(${(v / MAX_BAR) * 180}deg)`;
      els.gaugeVal.textContent = v.toFixed(1);
      if (k < 1) raf = requestAnimationFrame(step);
      else {
        els.needle.style.transform = `rotate(${(TARGET_BAR / MAX_BAR) * 180}deg)`;
        els.gaugeVal.textContent = TARGET_BAR.toFixed(1);
        els.gauge.classList.add('in-green');
      }
    };
    raf = requestAnimationFrame(step);
  }

  function centerOf(el) {
    const b = els.board.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return [r.left - b.left + r.width / 2, r.top - b.top + r.height / 2];
  }

  function sendGifts() {
    if (!root) return;
    const points = [centerOf(els.tank.querySelector('.tank-body'))];
    for (const [r, c] of st.litPath) {
      const el = els.tiles.find((n) => Number(n.dataset.r) === r && Number(n.dataset.c) === c);
      points.push(centerOf(el));
    }
    points.push(centerOf(els.hopper.querySelector('.hopper-body')));
    const icons = ['🎁', '🧸', '🎁', '🚂', '🎁', '🪀', '🎁', '🤖'];
    const DUR = 1500;
    let arrived = 0;
    icons.forEach((icon, k) => {
      later(() => {
        if (!root) return;
        const gift = document.createElement('span');
        gift.className = 'flying-gift';
        gift.textContent = icon;
        els.giftLayer.append(gift);
        ctx.audio.suction();
        const frames = points.map(([x, y], i) => ({
          transform: `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${i * 40}deg) scale(${i === 0 || i === points.length - 1 ? 0.6 : 1})`,
        }));
        const anim = gift.animate(frames, { duration: DUR, easing: 'linear' });
        anim.onfinish = () => {
          gift.remove();
          if (!root) return;
          arrived++;
          els.hopperCount.textContent = String(arrived * 25);
          els.hopper.classList.remove('gulp');
          void els.hopper.offsetWidth;
          els.hopper.classList.add('gulp');
          ctx.audio.pop();
          if (arrived === icons.length) finish();
        };
      }, k * 220);
    });
  }

  function finish() {
    st.done = true;
    st.pumping = false;
    els.btn.classList.remove('running');
    els.btn.classList.add('done');
    els.wrap.classList.remove('pumping-on');
    setPhase(3);
    setText(els.status, 'pump.win');
    els.status.classList.add('win');
    ctx.audio.win();
    ctx.toast('pump.win', {}, 3200);
    later(() => { if (root) ctx.complete(); }, 2600);
  }

  return {
    mount(el) {
      root = el;
      render();
    },
    unmount() {
      clearTimers();
      cancelAnimationFrame(raf);
      ctx.audio.stopPump();
      if (root) root.innerHTML = '';
      root = null;
    },
    restart() {
      if (!root) return;
      ctx.audio.stopPump();
      render();
    },
  };
}

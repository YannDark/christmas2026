/* =========================================================
   Épreuve 2 — La Cuisine des Carottes
   4 poêles (clic ou touches 1-4). Crue → Dorée → Fumante → Carbonisée.
   Objectif : servir 10 carottes dorées sans en brûler plus de 2.
   ========================================================= */
import { setText, randomVariant } from './i18n.js';

const TOTAL = 10;
const MAX_BURNT = 2;
const SMOKE_TIME = 1.35;
const BURNT_STAY = 1.6;
const rand = (a, b) => a + Math.random() * (b - a);
const lerp = (a, b, k) => a + (b - a) * k;

/** Carotte SVG (réutilisée dans les poêles, le plat et l'animation de service). */
function carrotSvg(cls = '') {
  return `
    <svg class="carrot-svg ${cls}" viewBox="0 0 120 40" aria-hidden="true">
      <g class="carrot-leaves">
        <path d="M22 20 Q8 6 2 10 Q12 14 20 21 Z"/>
        <path d="M22 20 Q6 20 0 26 Q12 26 21 22 Z"/>
        <path d="M23 19 Q14 0 8 2 Q14 10 21 20 Z"/>
      </g>
      <path class="carrot-body" d="M20 20 Q24 8 40 8 L110 17 Q116 20 110 23 L40 32 Q24 32 20 20 Z"/>
      <path class="carrot-lines" d="M46 12 l4 5 M62 11 l3 5 M78 13 l3 4 M54 28 l4 -5 M70 28 l3 -4 M90 25 l3 -3" stroke-width="1.6" stroke-linecap="round" fill="none"/>
      <path class="carrot-shine" d="M34 14 Q50 10 80 13" stroke-width="2.5" stroke-linecap="round" fill="none"/>
    </svg>`;
}

function panSvg() {
  return `
    <svg class="pan-svg" viewBox="0 0 200 150" aria-hidden="true">
      <rect class="pan-handle" x="88" y="104" width="24" height="44" rx="8"/>
      <ellipse class="pan-shadow" cx="100" cy="82" rx="88" ry="54"/>
      <ellipse class="pan-rim" cx="100" cy="74" rx="86" ry="54"/>
      <ellipse class="pan-inner" cx="100" cy="74" rx="74" ry="44"/>
      <ellipse class="pan-oil" cx="84" cy="64" rx="34" ry="10"/>
      <ellipse class="halo" cx="100" cy="74" rx="66" ry="36"/>
      <g class="sparkles">
        <path d="M46 40 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 l8 -3 z"/>
        <path d="M150 46 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 l6 -2 z"/>
        <path d="M140 104 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 l6 -2 z"/>
      </g>
      <g class="smoke">
        <circle cx="86" cy="56" r="12"/><circle cx="108" cy="50" r="14"/><circle cx="124" cy="58" r="10"/>
      </g>
    </svg>`;
}

function chefSvg() {
  return `
    <svg class="chef-svg" viewBox="0 0 160 220" aria-hidden="true">
      <!-- Toque -->
      <path d="M48 62 Q30 30 56 26 Q62 6 82 12 Q100 2 110 22 Q134 22 118 62 Z" fill="#FFFDF9" stroke="#CFD8DC" stroke-width="2"/>
      <rect x="48" y="56" width="70" height="16" rx="4" fill="#FFFDF9" stroke="#CFD8DC" stroke-width="2"/>
      <!-- Oreilles pointues -->
      <path d="M44 92 L22 78 L46 106 Z" fill="#F8D3B5"/>
      <path d="M122 92 L144 78 L120 106 Z" fill="#F8D3B5"/>
      <!-- Tête -->
      <circle class="chef-face" cx="83" cy="98" r="36" fill="#F8D3B5"/>
      <circle cx="64" cy="108" r="7" fill="#FF8A80" opacity=".55"/>
      <circle cx="102" cy="108" r="7" fill="#FF8A80" opacity=".55"/>
      <g class="chef-eyes">
        <circle cx="70" cy="94" r="4.5" fill="#3E2723"/><circle cx="96" cy="94" r="4.5" fill="#3E2723"/>
        <circle cx="71.5" cy="92.5" r="1.4" fill="#fff"/><circle cx="97.5" cy="92.5" r="1.4" fill="#fff"/>
      </g>
      <path class="chef-brows" d="M62 84 L76 86 M104 84 L90 86" stroke="#5D4037" stroke-width="3" stroke-linecap="round"/>
      <path d="M70 104 Q76 100 83 104 Q90 100 96 104 Q90 110 83 106 Q76 110 70 104 Z" fill="#6D4C41"/>
      <path class="chef-mouth" d="M72 116 Q83 126 94 116" stroke="#8D3B2B" stroke-width="3" fill="none" stroke-linecap="round"/>
      <!-- Corps -->
      <path d="M40 140 Q83 124 126 140 L132 210 L34 210 Z" fill="#FFFDF9" stroke="#CFD8DC" stroke-width="2"/>
      <path d="M70 134 L83 150 L96 134" fill="#C62828"/>
      <circle cx="83" cy="166" r="3" fill="#1B5E20"/><circle cx="83" cy="182" r="3" fill="#1B5E20"/><circle cx="83" cy="198" r="3" fill="#1B5E20"/>
      <!-- Bras + cuillère en bois -->
      <path d="M126 150 Q146 160 148 130" stroke="#FFFDF9" stroke-width="14" stroke-linecap="round" fill="none"/>
      <circle cx="148" cy="128" r="7" fill="#F8D3B5"/>
      <path d="M150 124 L156 80" stroke="#A1887F" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="157" cy="74" rx="7" ry="10" fill="#A1887F"/>
    </svg>`;
}

export function createCarrotKitchen(ctx) {
  let root = null;
  let els = {};
  let raf = 0;
  let last = 0;
  let st = null;
  let timers = [];

  const later = (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id); return id; };
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

  function newState() {
    return {
      mode: 'ready', // ready | playing | failed | won
      served: 0,
      burnt: 0,
      time: 0,
      quietT: 0,
      pans: [0.4, 1.5, 2.7, 3.9].map((wait) => ({ state: 'empty', t: 0, wait, dRaw: 0, dGold: 0 })),
    };
  }

  function template() {
    const legend = ['raw', 'golden', 'smoking', 'burnt']
      .map((k) => `<li class="lg-${k}"><span class="lg-dot"></span><span data-i18n="kit.legend.${k}"></span></li>`)
      .join('');
    const pans = [0, 1, 2, 3].map((i) => `
      <div class="pan-slot state-empty" data-idx="${i}">
        <button class="pan" type="button" data-idx="${i}" data-i18n-attr="aria-label:kit.panLabel" data-i18n-params='{"n":${i + 1}}'>
          <div class="burner"><span></span><span></span><span></span><span></span><span></span></div>
          ${panSvg()}
          <div class="pan-carrot">${carrotSvg()}</div>
          <span class="pan-key">${i + 1}</span>
        </button>
        <span class="pan-state" data-i18n="kit.state.empty" data-i18n-mode="inline"></span>
        <div class="cook-bar"><i></i></div>
      </div>`).join('');
    return `
      <div class="kitchen">
        <div class="kit-top">
          <div class="kit-score kit-served">
            <span class="kit-ico" aria-hidden="true">🥕</span>
            <span class="kit-label" data-i18n="kit.served"></span>
            <strong class="kit-served-val" data-i18n="kit.servedCount" data-i18n-params='{"n":0,"total":${TOTAL}}'></strong>
          </div>
          <ul class="kit-legend">${legend}</ul>
          <div class="kit-score kit-burnt">
            <span class="kit-ico" aria-hidden="true">🔥</span>
            <span class="kit-label" data-i18n="kit.burnt"></span>
            <strong class="kit-burnt-val" data-i18n="kit.burntCount" data-i18n-params='{"n":0,"max":${MAX_BURNT}}'></strong>
          </div>
        </div>
        <div class="kit-main">
          <div class="chef">
            <div class="chef-bubble">
              <span class="chef-name" data-i18n="kit.chefName" data-i18n-mode="inline"></span>
              <p class="chef-text" data-i18n="chef.intro"></p>
            </div>
            ${chefSvg()}
          </div>
          <div class="stove">
            <div class="stove-top">${pans}</div>
            <div class="stove-front">
              <span class="knob"></span><span class="knob"></span>
              <span class="oven-window"></span>
              <span class="knob"></span><span class="knob"></span>
            </div>
          </div>
          <div class="dish">
            <div class="dish-plate"><div class="dish-pile"></div></div>
            <p class="dish-label" data-i18n="kit.dish" data-i18n-mode="inline"></p>
          </div>
        </div>
        <div class="kit-overlay ov-ready">
          <div class="overlay-card">
            <h3 data-i18n="kit.readyTitle"></h3>
            <p data-i18n-html="kit.readyText"></p>
            <button class="btn btn-gold btn-start" type="button" data-i18n="kit.start"></button>
          </div>
        </div>
        <div class="kit-overlay ov-fail" hidden>
          <div class="overlay-card fail-card">
            <h3 data-i18n="kit.failTitle"></h3>
            <p data-i18n="kit.failText"></p>
            <button class="btn btn-red btn-retry" type="button" data-i18n="kit.retry"></button>
          </div>
        </div>
      </div>`;
  }

  function mount(el) {
    root = el;
    render();
    window.addEventListener('keydown', onKeyDown);
  }

  function render() {
    clearTimers();
    cancelAnimationFrame(raf);
    st = newState();
    root.innerHTML = template();
    ctx.applyI18n(root);
    els = {
      kitchen: root.querySelector('.kitchen'),
      slots: [...root.querySelectorAll('.pan-slot')],
      served: root.querySelector('.kit-served-val'),
      burnt: root.querySelector('.kit-burnt-val'),
      chef: root.querySelector('.chef'),
      chefText: root.querySelector('.chef-text'),
      pile: root.querySelector('.dish-pile'),
      plate: root.querySelector('.dish-plate'),
      ready: root.querySelector('.ov-ready'),
      fail: root.querySelector('.ov-fail'),
    };
    root.querySelector('.stove-top').addEventListener('click', (e) => {
      const pan = e.target.closest('.pan');
      if (pan) clickPan(Number(pan.dataset.idx));
    });
    root.querySelector('.btn-start').addEventListener('click', start);
    root.querySelector('.btn-retry').addEventListener('click', () => { ctx.audio.click(); render(); start(); });
    last = performance.now();
    raf = requestAnimationFrame(loop);
  }

  function unmount() {
    clearTimers();
    cancelAnimationFrame(raf);
    raf = 0;
    window.removeEventListener('keydown', onKeyDown);
    document.querySelectorAll('.fly-carrot').forEach((n) => n.remove());
    if (root) root.innerHTML = '';
    root = null;
  }

  function start() {
    if (!st || st.mode !== 'ready') return;
    ctx.audio.ensure();
    ctx.audio.click();
    ctx.audio.ignite();
    st.mode = 'playing';
    els.ready.hidden = true;
    els.kitchen.classList.add('lit');
  }

  /* ---------------- Chef ---------------- */
  function chefSay(key, mood = 'happy', fixedText = false) {
    st.quietT = 0;
    if (fixedText) setText(els.chefText, key);
    else setText(els.chefText, key, { i: randomVariant(key) });
    els.chef.classList.remove('talk', 'mood-happy', 'mood-angry', 'mood-worried');
    void els.chef.offsetWidth;
    els.chef.classList.add('talk', `mood-${mood}`);
  }

  /* ---------------- Boucle ---------------- */
  function maxActive() {
    if (st.served < 3) return 2;
    if (st.served < 6) return 3;
    return 4;
  }

  function loop(now) {
    if (!root) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (st.mode === 'playing') update(dt);
    raf = requestAnimationFrame(loop);
  }

  function update(dt) {
    st.time += dt;
    st.quietT += dt;
    if (st.quietT > 9) chefSay('chef.idle', 'happy');
    const active = st.pans.filter((p) => p.state !== 'empty' && p.state !== 'burnt').length;
    let spawnedThisFrame = false;
    st.pans.forEach((p, i) => {
      switch (p.state) {
        case 'empty':
          p.wait -= dt;
          if (p.wait <= 0 && !spawnedThisFrame && active < maxActive()) {
            spawnedThisFrame = true;
            p.state = 'raw';
            p.t = 0;
            p.dRaw = rand(2.4, 4.2);
            p.dGold = lerp(2.1, 1.35, st.served / TOTAL);
            ctx.audio.plop();
            setSlot(i);
          }
          break;
        case 'raw':
        case 'golden':
        case 'smoking': {
          p.t += dt;
          const tGold = p.dRaw;
          const tSmoke = p.dRaw + p.dGold;
          const tBurn = tSmoke + SMOKE_TIME;
          if (p.state === 'raw' && p.t >= tGold) {
            p.state = 'golden';
            ctx.audio.ding();
            setSlot(i);
          } else if (p.state === 'golden' && p.t >= tSmoke) {
            p.state = 'smoking';
            ctx.audio.hiss();
            setSlot(i);
          } else if (p.state === 'smoking' && p.t >= tBurn) {
            burn(i);
          }
          const bar = els.slots[i].querySelector('.cook-bar i');
          bar.style.width = `${Math.min(100, (p.t / tBurn) * 100)}%`;
          break;
        }
        case 'burnt':
          p.t += dt;
          if (p.t >= BURNT_STAY) emptyPan(i);
          break;
        default:
          break;
      }
    });
  }

  function setSlot(i) {
    const p = st.pans[i];
    const slot = els.slots[i];
    slot.className = `pan-slot state-${p.state}`;
    setText(slot.querySelector('.pan-state'), `kit.state.${p.state}`);
    if (p.state === 'empty') slot.querySelector('.cook-bar i').style.width = '0%';
    if (p.state === 'raw') {
      const bar = slot.querySelector('.cook-bar');
      const total = p.dRaw + p.dGold + SMOKE_TIME;
      bar.style.setProperty('--g1', `${(p.dRaw / total) * 100}%`);
      bar.style.setProperty('--g2', `${((p.dRaw + p.dGold) / total) * 100}%`);
    }
  }

  function emptyPan(i, wait = rand(0.6, 1.6)) {
    const p = st.pans[i];
    p.state = 'empty';
    p.t = 0;
    p.wait = wait;
    setSlot(i);
  }

  function burn(i) {
    const p = st.pans[i];
    p.state = 'burnt';
    p.t = 0;
    st.burnt++;
    setSlot(i);
    ctx.audio.burn();
    setText(els.burnt, 'kit.burntCount', { n: st.burnt, max: MAX_BURNT });
    els.burnt.parentElement.classList.remove('bump');
    void els.burnt.offsetWidth;
    els.burnt.parentElement.classList.add('bump');
    // Le clin d'œil obligatoire du chef
    chefSay('chef.burnt', 'worried', true);
    if (st.burnt > MAX_BURNT) fail();
  }

  function fail() {
    st.mode = 'failed';
    chefSay('chef.burnt', 'angry', true);
    later(() => {
      if (!root) return;
      els.fail.hidden = false;
      ctx.audio.mock();
    }, 900);
  }

  function clickPan(i) {
    if (!st) return;
    if (st.mode === 'ready') { start(); return; }
    if (st.mode !== 'playing') return;
    const p = st.pans[i];
    const slot = els.slots[i];
    slot.classList.remove('poke');
    void slot.offsetWidth;
    slot.classList.add('poke');
    switch (p.state) {
      case 'empty':
        ctx.audio.miss();
        chefSay('chef.empty', 'worried', true);
        break;
      case 'raw':
        ctx.audio.buzz();
        chefSay('chef.raw', 'worried');
        break;
      case 'golden':
        serve(i);
        break;
      case 'smoking':
        ctx.audio.trash();
        chefSay('chef.smoke', 'worried');
        emptyPan(i);
        break;
      default:
        break;
    }
  }

  function serve(i) {
    st.served++;
    ctx.audio.serve();
    flyToDish(els.slots[i].querySelector('.pan-carrot'));
    emptyPan(i);
    setText(els.served, 'kit.servedCount', { n: st.served, total: TOTAL });
    els.served.parentElement.classList.remove('bump');
    void els.served.offsetWidth;
    els.served.parentElement.classList.add('bump');
    if (st.served >= TOTAL) {
      st.mode = 'won';
      st.pans.forEach((p, k) => { if (p.state !== 'empty') emptyPan(k, 99); });
      chefSay('chef.win', 'happy', true);
      els.kitchen.classList.add('won');
      later(() => ctx.audio.win(), 400);
      later(() => { if (root) ctx.complete(); }, 2000);
    } else {
      chefSay('chef.serve', 'happy');
    }
  }

  function flyToDish(fromEl) {
    const a = fromEl.getBoundingClientRect();
    const b = els.plate.getBoundingClientRect();
    const fly = document.createElement('div');
    fly.className = 'fly-carrot';
    fly.innerHTML = carrotSvg('golden');
    fly.style.left = `${a.left + a.width / 2 - 45}px`;
    fly.style.top = `${a.top + a.height / 2 - 15}px`;
    document.body.append(fly);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2);
    const dy = b.top + b.height / 2 - (a.top + a.height / 2);
    const anim = fly.animate([
      { transform: 'translate(0,0) rotate(0deg) scale(1)' },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 140}px) rotate(200deg) scale(1.15)`, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) rotate(380deg) scale(.7)` },
    ], { duration: 650, easing: 'cubic-bezier(.3,.7,.4,1)' });
    const served = st.served;
    anim.onfinish = () => {
      fly.remove();
      if (!root) return;
      const c = document.createElement('div');
      c.className = 'pile-carrot';
      const k = served - 1;
      const row = Math.floor(k / 4);
      const col = k % 4;
      c.style.left = `${12 + col * 18 + (row % 2) * 9}%`;
      c.style.bottom = `${22 + row * 13}%`;
      c.style.transform = `rotate(${-20 + Math.random() * 40}deg)`;
      c.innerHTML = carrotSvg('golden');
      els.pile.append(c);
    };
  }

  function onKeyDown(e) {
    if (!root || ctx.isBlocked()) return;
    if (/^[1-4]$/.test(e.key)) {
      e.preventDefault();
      const i = Number(e.key) - 1;
      const btn = els.slots[i].querySelector('.pan');
      btn.classList.add('pressed');
      later(() => btn.classList.remove('pressed'), 120);
      clickPan(i);
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && st.mode !== 'playing') {
      if (document.activeElement && document.activeElement.tagName === 'BUTTON') return;
      e.preventDefault();
      if (st.mode === 'ready') start();
      else if (st.mode === 'failed' && !els.fail.hidden) { render(); start(); }
    }
  }

  return {
    mount,
    unmount,
    restart() {
      if (root) render();
    },
  };
}

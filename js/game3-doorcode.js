/* =========================================================
   Épreuve 3 — La Porte Sécurisée de l'Usine de Jouets
   Digicode 6 chiffres. AUCUN indice affiché à l'écran :
   le code se trouve sur un post-it physique de l'escape game.
   ========================================================= */
import { setText } from './i18n.js';

const SECRET = '241226';
const LEN = SECRET.length;

export function createDoorCode(ctx) {
  let root = null;
  let entry = '';
  let locked = false;
  let els = {};
  let timers = [];

  const later = (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id); return id; };
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

  function template() {
    const slots = Array.from({ length: LEN }, () => '<span class="dc-slot"></span>').join('');
    const keys = [1, 2, 3, 4, 5, 6, 7, 8, 9]
      .map((n) => `<button type="button" class="dc-key" data-key="${n}">${n}</button>`)
      .join('');
    return `
      <div class="door-layout">
        <div class="vault">
          <div class="vault-sign"><span class="gear" aria-hidden="true">⚙️</span> <span data-i18n="door.sign" data-i18n-mode="inline"></span> <span class="gear" aria-hidden="true">⚙️</span></div>
          <div class="vault-frame">
            <div class="vault-inside" aria-hidden="true">
              <div class="inside-glow"></div>
              <div class="inside-items">🧸 🚂 🎁 🤖 🪀</div>
              <div class="inside-belt"></div>
            </div>
            <div class="vault-door door-left">
              <div class="hazard"></div>
              <div class="plate"><span class="rivet"></span><span class="rivet"></span><span class="rivet"></span><span class="rivet"></span></div>
            </div>
            <div class="vault-door door-right">
              <div class="hazard"></div>
              <div class="plate"><span class="rivet"></span><span class="rivet"></span><span class="rivet"></span><span class="rivet"></span></div>
            </div>
            <div class="vault-wheel" aria-hidden="true">
              <span></span><span></span><span></span>
            </div>
            <div class="vault-bolts" aria-hidden="true"><i></i><i></i><i></i></div>
            <div class="steam" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
          </div>
          <div class="beacons" aria-hidden="true"><span class="beacon"></span><span class="beacon"></span></div>
          <div class="vault-warning" data-i18n="door.warning" data-i18n-mode="inline"></div>
        </div>

        <div class="dc-panel" role="group" data-i18n-attr="aria-label:door.keypad">
          <div class="dc-head">
            <span class="dc-screws" aria-hidden="true"></span>
            <span class="dc-title" data-i18n="door.panel" data-i18n-mode="inline"></span>
            <span class="dc-led" aria-hidden="true"></span>
          </div>
          <div class="dc-status"><span class="dc-status-text" data-i18n="door.status.locked" data-i18n-mode="inline"></span></div>
          <div class="dc-screen" aria-live="polite" data-i18n-attr="aria-label:door.screen">${slots}</div>
          <div class="dc-keys">
            ${keys}
            <button type="button" class="dc-key dc-clear" data-key="clear" data-i18n="door.clear"></button>
            <button type="button" class="dc-key" data-key="0">0</button>
            <button type="button" class="dc-key dc-ok" data-key="ok" data-i18n="door.ok"></button>
          </div>
          <p class="dc-msg" data-i18n="door.prompt"></p>
          <div class="dc-grille" aria-hidden="true"></div>
        </div>
      </div>`;
  }

  function render() {
    clearTimers();
    entry = '';
    locked = false;
    root.innerHTML = template();
    ctx.applyI18n(root);
    els = {
      vault: root.querySelector('.vault'),
      panel: root.querySelector('.dc-panel'),
      screen: root.querySelector('.dc-screen'),
      slots: [...root.querySelectorAll('.dc-slot')],
      led: root.querySelector('.dc-led'),
      status: root.querySelector('.dc-status'),
      statusText: root.querySelector('.dc-status-text'),
      msg: root.querySelector('.dc-msg'),
      keys: [...root.querySelectorAll('.dc-key')],
    };
    els.panel.addEventListener('click', (e) => {
      const btn = e.target.closest('.dc-key');
      if (btn) input(btn.dataset.key);
    });
    refresh();
  }

  function refresh() {
    els.slots.forEach((slot, i) => {
      const had = slot.textContent !== '';
      slot.textContent = entry[i] || '';
      slot.classList.toggle('filled', Boolean(entry[i]) && !had);
      slot.classList.toggle('cursor', i === entry.length && !locked);
    });
  }

  function setMsg(key, params, cls = '') {
    els.msg.className = `dc-msg ${cls}`;
    setText(els.msg, key, params);
  }

  function setStatus(key, cls) {
    els.status.className = `dc-status ${cls || ''}`;
    setText(els.statusText, key);
  }

  function flashKey(k) {
    const btn = els.keys.find((b) => b.dataset.key === k);
    if (!btn) return;
    btn.classList.add('pressed');
    later(() => btn.classList.remove('pressed'), 120);
  }

  function input(k) {
    if (locked) return;
    if (k === 'clear') {
      ctx.audio.click();
      entry = '';
      resetIndicators();
      refresh();
      setMsg('door.cleared');
      return;
    }
    if (k === 'back') {
      if (!entry) return;
      ctx.audio.click();
      entry = entry.slice(0, -1);
      refresh();
      return;
    }
    if (k === 'ok') {
      validate();
      return;
    }
    if (/^\d$/.test(k)) {
      if (entry.length >= LEN) {
        ctx.audio.buzz();
        setMsg('door.max', null, 'hint');
        return;
      }
      ctx.audio.key();
      resetIndicators();
      entry += k;
      refresh();
    }
  }

  function resetIndicators() {
    els.led.className = 'dc-led';
    els.screen.classList.remove('err');
    els.vault.classList.remove('alarm');
    setStatus('door.status.locked');
  }

  function validate() {
    if (entry.length < LEN) {
      ctx.audio.buzz();
      setMsg('door.short', { n: LEN - entry.length }, 'hint');
      return;
    }
    if (entry === SECRET) {
      success();
      return;
    }
    locked = true;
    ctx.audio.buzzer();
    later(() => ctx.audio.mock(), 450);
    els.led.className = 'dc-led err';
    els.screen.classList.add('err');
    setStatus('door.status.denied', 'denied');
    els.vault.classList.add('alarm');
    [els.panel, els.vault].forEach((n) => {
      n.classList.remove('shake');
      void n.offsetWidth;
      n.classList.add('shake');
    });
    // Message fixe (identique à chaque échec), qui ne révèle jamais le code
    setMsg('door.denied', null, 'taunt');
    later(() => {
      if (!root) return;
      els.panel.classList.remove('shake');
      els.vault.classList.remove('shake');
      entry = '';
      locked = false;
      refresh();
    }, 1000);
  }

  function success() {
    locked = true;
    refresh();
    ctx.audio.unlock();
    els.led.className = 'dc-led ok';
    els.screen.classList.remove('err');
    els.screen.classList.add('ok');
    setStatus('door.status.open', 'open');
    els.keys.forEach((b) => { b.disabled = true; });
    setMsg('door.granted', null, 'good');
    els.vault.classList.remove('alarm');
    later(() => { els.vault.classList.add('unbolt'); ctx.audio.clunk(); }, 500);
    later(() => { els.vault.classList.add('open'); ctx.audio.doorOpen(); }, 1300);
    later(() => { if (root) ctx.complete(); }, 3400);
  }

  function onKeyDown(e) {
    if (!root || ctx.isBlocked()) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    let k = null;
    if (/^\d$/.test(e.key)) k = e.key;
    else if (e.key === 'Backspace') k = 'back';
    else if (e.key === 'Delete' || e.key === 'Escape') k = 'clear';
    else if (e.key === 'Enter') k = 'ok';
    if (!k) return;
    e.preventDefault();
    if (k !== 'back') flashKey(k);
    input(k);
  }

  return {
    mount(el) {
      root = el;
      render();
      window.addEventListener('keydown', onKeyDown);
    },
    unmount() {
      clearTimers();
      window.removeEventListener('keydown', onKeyDown);
      if (root) root.innerHTML = '';
      root = null;
    },
    restart() {
      if (root) {
        render();
      }
    },
  };
}

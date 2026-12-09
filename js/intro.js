/* =========================================================
   intro.js — Cinématique d'introduction (SVG + CSS + bruitages)
   Le traîneau est garé dans la neige ; des lutins viennent
   dévisser une roue et s'enfuient en gloussant ; le Père Noël
   sort, découvre le traîneau penché… et part en courant vers
   le Relais des Elfes. « Passer / Skip » disponible à tout moment.
   ========================================================= */
import { setText } from './i18n.js';

/** Durée de la scène animée (doit correspondre à --in-dur dans le CSS). */
const SCENE_MS = 17000;
/** Lancement automatique de l'épreuve 1 si le joueur ne clique pas. */
const AUTO_START_MS = 20000;
/** Apparition du bouton « C'est parti ! ». */
const GO_AT_MS = 15200;

/** Repères de la timeline : légendes bilingues et bruitages. */
const CUES = [
  { at: 0, cap: 'intro.c1' },
  { at: 600, sfx: 'sparkle' },
  { at: 2500, cap: 'intro.c2', sfx: 'tiptoe' },
  { at: 3400, sfx: 'tiptoe' },
  { at: 4300, sfx: 'tiptoe' },
  { at: 5500, sfx: 'ratchet' },
  { at: 5900, sfx: 'ratchet' },
  { at: 6300, sfx: 'ratchet' },
  { at: 6700, sfx: 'ratchet' },
  { at: 7000, cap: 'intro.c3', sfx: 'clunk' },
  { at: 7350, sfx: 'giggle' },
  { at: 8350, sfx: 'giggle' },
  { at: 9450, cap: 'intro.c4', sfx: 'pop' },
  { at: 9750, sfx: 'hoho' },
  { at: 12200, cap: 'intro.c5', sfx: 'gasp' },
  { at: 14600, cap: 'intro.c6', sfx: 'whoosh' },
];

/* ---------- Personnages (dessinés pieds à l'origine) ---------- */

function elfArt(hat) {
  return `
    <ellipse cx="-6" cy="-2" rx="8" ry="4" fill="#4E342E"/>
    <ellipse cx="7" cy="-2" rx="8" ry="4" fill="#4E342E"/>
    <rect x="-9" y="-16" width="6" height="14" rx="2" fill="#1B5E20"/>
    <rect x="3" y="-16" width="6" height="14" rx="2" fill="#1B5E20"/>
    <path d="M-15 -14 L15 -14 L9 -42 L-9 -42 Z" fill="#2E7D32"/>
    <path d="M-15 -14 L-10 -9 L-5 -14 L0 -9 L5 -14 L10 -9 L15 -14 Z" fill="#FBC02D"/>
    <rect x="-13" y="-25" width="26" height="4" fill="#3E2723"/>
    <rect x="-3" y="-26" width="6" height="6" fill="#FBC02D"/>
    <path d="M8 -36 L22 -28" stroke="#2E7D32" stroke-width="6" stroke-linecap="round"/>
    <circle cx="23" cy="-28" r="4" fill="#FFCC80"/>
    <polygon points="-10,-54 -21,-62 -11,-47" fill="#FFCC80"/>
    <polygon points="10,-54 21,-62 11,-47" fill="#FFCC80"/>
    <circle cx="0" cy="-52" r="12" fill="#FFCC80"/>
    <circle cx="-4" cy="-54" r="1.8" fill="#3E2723"/>
    <circle cx="5" cy="-54" r="1.8" fill="#3E2723"/>
    <circle cx="-7" cy="-48" r="2.6" fill="#FF8A80" opacity=".7"/>
    <circle cx="8" cy="-48" r="2.6" fill="#FF8A80" opacity=".7"/>
    <path d="M-4 -46 Q1 -41 6 -46" stroke="#3E2723" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <path d="M-13 -58 Q0 -66 13 -58 L-2 -92 Z" fill="${hat}"/>
    <rect x="-14" y="-62" width="28" height="6" rx="3" fill="#FFFDF9"/>
    <circle cx="-2" cy="-93" r="4.5" fill="#FFFDF9"/>`;
}

function santaArt() {
  return `
    <ellipse cx="-10" cy="-3" rx="12" ry="6" fill="#212121"/>
    <ellipse cx="10" cy="-3" rx="12" ry="6" fill="#212121"/>
    <rect x="-16" y="-26" width="12" height="22" rx="3" fill="#B71C1C"/>
    <rect x="4" y="-26" width="12" height="22" rx="3" fill="#B71C1C"/>
    <ellipse cx="0" cy="-50" rx="30" ry="32" fill="#C62828"/>
    <rect x="-28" y="-26" width="56" height="8" rx="4" fill="#FFFDF9"/>
    <rect x="-4" y="-80" width="8" height="56" fill="#FFFDF9" opacity=".9"/>
    <rect x="-30" y="-52" width="60" height="9" fill="#212121"/>
    <rect x="-8" y="-55" width="16" height="15" rx="2" fill="none" stroke="#FBC02D" stroke-width="3.5"/>
    <ellipse cx="-30" cy="-58" rx="8" ry="17" fill="#B71C1C" transform="rotate(18 -30 -58)"/>
    <ellipse cx="30" cy="-58" rx="8" ry="17" fill="#B71C1C" transform="rotate(-18 30 -58)"/>
    <circle cx="-35" cy="-43" r="7" fill="#212121"/>
    <circle cx="35" cy="-43" r="7" fill="#212121"/>
    <circle cx="0" cy="-92" r="17" fill="#FFCC80"/>
    <path d="M-18 -92 Q-22 -62 0 -58 Q22 -62 18 -92 Q0 -80 -18 -92 Z" fill="#FFFDF9"/>
    <path d="M-12 -84 Q-5 -90 0 -85 Q5 -90 12 -84 Q5 -80 0 -83 Q-5 -80 -12 -84 Z" fill="#ECEFF1"/>
    <circle cx="-3" cy="-89" r="4" fill="#FFAB91"/>
    <circle cx="-9" cy="-97" r="2" fill="#3E2723"/>
    <circle cx="5" cy="-97" r="2" fill="#3E2723"/>
    <path d="M-13 -102 L-5 -104 M1 -104 L9 -102" stroke="#ECEFF1" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M-17 -104 Q-4 -128 22 -118 Q30 -112 34 -98 L17 -104 Z" fill="#C62828"/>
    <rect x="-19" y="-108" width="38" height="9" rx="4.5" fill="#FFFDF9"/>
    <circle cx="35" cy="-96" r="6" fill="#FFFDF9"/>`;
}

function wheelArt() {
  return `
    <circle r="26" fill="#6D4C41" stroke="#3E2723" stroke-width="5"/>
    <circle r="18" fill="none" stroke="#8D6E63" stroke-width="2"/>
    <path d="M0 -24 V24 M-24 0 H24 M-17 -17 L17 17 M-17 17 L17 -17" stroke="#3E2723" stroke-width="3"/>
    <circle r="7" fill="#FBC02D" stroke="#B8860B" stroke-width="2"/>`;
}

function sceneSvg() {
  const stars = Array.from({ length: 34 }, (_, i) => {
    const x = (i * 137) % 940 + 10;
    const y = (i * 53) % 150 + 12;
    const r = (i % 3) * 0.5 + 0.9;
    return `<circle class="in-star" cx="${x}" cy="${y}" r="${r}" style="animation-delay:${-(i % 7) * 0.45}s"/>`;
  }).join('');
  return `
  <svg class="intro-svg" viewBox="0 0 960 420" role="img" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="inSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#081534"/>
        <stop offset=".7" stop-color="#1B3466"/>
        <stop offset="1" stop-color="#3B5A8C"/>
      </linearGradient>
      <radialGradient id="inGlow" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="#FFE082" stop-opacity=".9"/>
        <stop offset="1" stop-color="#FFE082" stop-opacity="0"/>
      </radialGradient>
    </defs>

    <rect width="960" height="420" fill="url(#inSky)"/>
    <g fill="#FFFDF9">${stars}</g>
    <circle cx="140" cy="82" r="34" fill="#FFF8E1"/>
    <circle cx="154" cy="72" r="30" fill="#0F2148" opacity=".25"/>

    <!-- Collines et sapins -->
    <path d="M0 300 Q120 230 260 280 T520 270 T780 262 T960 280 V420 H0 Z" fill="#C9D8EE"/>
    <g fill="#1E4D2B">
      <path d="M60 290 l22 -60 l22 60 Z"/><path d="M110 296 l16 -44 l16 44 Z"/>
      <path d="M560 282 l18 -50 l18 50 Z"/><path d="M600 288 l14 -38 l14 38 Z"/>
    </g>
    <path d="M0 338 Q240 326 480 334 T960 330 V420 H0 Z" fill="#F4F8FD"/>
    <path d="M0 366 Q300 356 620 368 T960 362" stroke="#DCE6F3" stroke-width="3" fill="none"/>

    <!-- Maison du Père Noël -->
    <g class="in-house">
      <rect x="846" y="128" width="26" height="50" fill="#6D4C41"/>
      <rect x="842" y="122" width="34" height="10" rx="4" fill="#FFFDF9"/>
      <g class="in-smoke" fill="#E3EAF5">
        <circle cx="859" cy="110" r="9"/><circle cx="866" cy="92" r="11"/><circle cx="858" cy="70" r="13"/>
      </g>
      <rect x="720" y="192" width="190" height="146" fill="#8D6E63"/>
      <path d="M720 214 H910 M720 238 H910 M720 262 H910 M720 286 H910 M720 310 H910" stroke="#6D4C41" stroke-width="3"/>
      <path d="M700 198 L815 118 L930 198 Z" fill="#B71C1C"/>
      <path d="M696 200 Q712 186 730 198 Q760 184 790 196 Q815 180 842 196 Q872 184 900 198 Q918 188 934 200 L815 116 Z" fill="#FFFDF9"/>
      <circle cx="852" cy="250" r="30" fill="url(#inGlow)"/>
      <rect x="830" y="228" width="44" height="42" rx="4" fill="#FFE082" stroke="#4E342E" stroke-width="5"/>
      <path d="M852 228 V270 M830 249 H874" stroke="#4E342E" stroke-width="4"/>
      <rect x="745" y="250" width="52" height="88" rx="4" fill="#2B1A12"/>
      <rect x="748" y="253" width="46" height="85" fill="#FFE082" opacity=".55"/>
      <g class="in-door">
        <rect x="745" y="250" width="52" height="88" rx="4" fill="#5D4037" stroke="#3E2723" stroke-width="3"/>
        <circle cx="771" cy="276" r="11" fill="none" stroke="#2E7D32" stroke-width="6"/>
        <circle cx="771" cy="266" r="3" fill="#C62828"/>
        <circle cx="787" cy="300" r="3.5" fill="#FBC02D"/>
      </g>
    </g>

    <!-- Traîneau (la roue arrière est animée séparément) -->
    <g class="in-sleigh">
      <path d="M332 276 L318 196 Q316 182 334 186 L352 232 Z" fill="#8E1B1B"/>
      <circle cx="388" cy="212" r="30" fill="#795548"/>
      <path d="M368 196 Q388 168 410 196" stroke="#5D4037" stroke-width="5" fill="none"/>
      <rect x="402" y="196" width="26" height="24" rx="3" fill="#43A047"/>
      <rect x="413" y="196" width="4" height="24" fill="#FBC02D"/>
      <rect x="360" y="190" width="20" height="20" rx="3" fill="#1E88E5" transform="rotate(-12 370 200)"/>
      <path d="M340 230 L560 230 Q598 230 606 202 Q614 180 632 186 Q628 216 602 262 Q586 300 546 300 L360 300 Q336 300 336 276 Z" fill="#C62828" stroke="#8E1B1B" stroke-width="4"/>
      <path d="M350 246 L566 246 Q590 244 600 226" stroke="#FBC02D" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M380 270 q12 -14 24 0 q12 14 24 0 q12 -14 24 0 q12 14 24 0 q12 -14 24 0" stroke="#FBC02D" stroke-width="3" fill="none"/>
      <rect x="370" y="300" width="14" height="14" fill="#3E2723"/>
      <rect x="548" y="300" width="14" height="14" fill="#3E2723"/>
      <g transform="translate(555 312)">${wheelArt()}</g>
    </g>

    <!-- Roue arrière dévissée -->
    <g class="in-wheel-move">
      <g transform="translate(380 312)">
        <g class="in-wheel-spin">${wheelArt()}</g>
      </g>
    </g>
    <g transform="translate(380 300)"><g class="in-crack">
      <path d="M0 -44 L9 -14 L40 -18 L14 2 L30 30 L0 12 L-30 30 L-14 2 L-40 -18 L-9 -14 Z" fill="#FFE082" stroke="#F57F17" stroke-width="3"/>
    </g></g>

    <!-- Lutins farceurs -->
    <g class="in-elves">
      <g class="in-elves-flip">
        <g transform="translate(300 338)"><g class="in-bob in-bob-a">${elfArt('#C62828')}</g></g>
        <g transform="translate(345 338)"><g class="in-bob in-bob-b">${elfArt('#1E88E5')}</g></g>
      </g>
    </g>

    <!-- Père Noël -->
    <g class="in-santa">
      <g transform="translate(771 338)">
        <g class="in-santa-bob">${santaArt()}</g>
        <g class="in-bang">
          <path d="M-24 -176 h48 a10 10 0 0 1 10 10 v26 a10 10 0 0 1 -10 10 h-18 l-6 12 l-6 -12 h-18 a10 10 0 0 1 -10 -10 v-26 a10 10 0 0 1 10 -10 Z" fill="#FFFDF9" stroke="#C62828" stroke-width="3"/>
          <text x="0" y="-144" text-anchor="middle" font-size="30" font-weight="800" fill="#C62828">!?</text>
        </g>
      </g>
    </g>
  </svg>`;
}

export function createIntro(ctx) {
  let root = null;
  let timers = [];
  let done = false;
  let els = {};

  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  function caption(key) {
    els.cap.classList.remove('show');
    void els.cap.offsetWidth;
    setText(els.cap, key);
    els.cap.classList.add('show');
  }

  function showGo() {
    els.go.classList.add('show');
    els.go.disabled = false;
    ctx.audio.sparkle();
    setTimeout(() => els.go && els.go.focus({ preventScroll: true }), 50);
  }

  function finish() {
    if (done || !root) return;
    done = true;
    ctx.audio.click();
    ctx.onDone();
  }

  function onKey(e) {
    if (!root || done || ctx.isBlocked()) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      finish();
    }
  }

  function mount(el) {
    root = el;
    done = false;
    root.innerHTML = `
      <div class="intro" role="region" data-i18n-attr="aria-label:intro.label">
        <div class="intro-top">
          <p class="intro-kicker" data-i18n="intro.kicker" data-i18n-mode="inline"></p>
          <button class="btn btn-ghost btn-small intro-skip" type="button" data-i18n="intro.skip" data-i18n-mode="inline"></button>
        </div>
        <div class="intro-frame">${sceneSvg()}</div>
        <div class="intro-caption" aria-live="polite"><p class="intro-cap"></p></div>
        <div class="intro-actions">
          <button class="btn btn-gold btn-xl btn-shine intro-go" type="button" disabled data-i18n="intro.go" data-i18n-mode="inline"></button>
        </div>
      </div>`;
    ctx.applyI18n(root);
    els = {
      cap: root.querySelector('.intro-cap'),
      go: root.querySelector('.intro-go'),
      skip: root.querySelector('.intro-skip'),
      scene: root.querySelector('.intro'),
    };
    els.skip.addEventListener('click', finish);
    els.go.addEventListener('click', finish);
    document.addEventListener('keydown', onKey);

    CUES.forEach((c) => later(() => {
      if (c.cap) caption(c.cap);
      if (c.sfx && typeof ctx.audio[c.sfx] === 'function') ctx.audio[c.sfx]();
    }, c.at));
    later(showGo, GO_AT_MS);
    later(() => els.scene.classList.add('ended'), SCENE_MS);
    later(finish, AUTO_START_MS);
  }

  function unmount() {
    timers.forEach(clearTimeout);
    timers = [];
    document.removeEventListener('keydown', onKey);
    if (root) root.innerHTML = '';
    root = null;
    els = {};
  }

  return { mount, unmount };
}

/* =========================================================
   audio.js — Synthétiseur Web Audio (aucun fichier externe)
   Bruitages + boucle « Jingle Bells » (mélodie du domaine public)
   ========================================================= */

const MUTE_KEY = 'mission-sauvetage-noel:muted';
const BPM = 132;

const NOTE = { C3: 48, F3: 53, G3: 55, C5: 72, D5: 74, E5: 76, F5: 77, G5: 79 };
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

// Mélodie : [note, durée en temps]
const VERSE = [
  ['E5', 1], ['E5', 1], ['E5', 2],
  ['E5', 1], ['E5', 1], ['E5', 2],
  ['E5', 1], ['G5', 1], ['C5', 1.5], ['D5', 0.5],
  ['E5', 4],
];
const MELODY = [
  ...VERSE,
  ['F5', 1], ['F5', 1], ['F5', 1.5], ['F5', 0.5],
  ['F5', 1], ['E5', 1], ['E5', 1], ['E5', 0.5], ['E5', 0.5],
  ['E5', 1], ['D5', 1], ['D5', 1], ['E5', 1],
  ['D5', 2], ['G5', 2],
  ...VERSE,
  ['F5', 1], ['F5', 1], ['F5', 1.5], ['F5', 0.5],
  ['F5', 1], ['E5', 1], ['E5', 1], ['E5', 0.5], ['E5', 0.5],
  ['G5', 1], ['G5', 1], ['F5', 1], ['D5', 1],
  ['C5', 4],
  ['R', 4],
];
// Basse : une fondamentale par mesure (4 temps)
const BASS_BARS = ['C3', 'C3', 'C3', 'C3', 'F3', 'C3', 'G3', 'G3', 'C3', 'C3', 'C3', 'C3', 'F3', 'C3', 'G3', 'C3', 'G3'];

function buildEvents() {
  const events = [];
  let beat = 0;
  for (const [n, d] of MELODY) {
    if (n !== 'R') events.push({ beat, kind: 'bell', midi: NOTE[n], dur: d });
    beat += d;
  }
  const total = beat;
  BASS_BARS.forEach((root, bar) => {
    const b = bar * 4;
    events.push({ beat: b, kind: 'bass', midi: NOTE[root], dur: 1.6 });
    events.push({ beat: b + 2, kind: 'bass', midi: NOTE[root] + 7, dur: 1.6 });
  });
  for (let b = 0; b < total; b += 1) {
    events.push({ beat: b, kind: 'jingle', vol: 0.05 });
    events.push({ beat: b + 0.5, kind: 'jingle', vol: 0.025 });
  }
  events.sort((a, b) => a.beat - b.beat);
  return { events, total };
}
const SONG = buildEvents();

class ChristmasAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.sfx = null;
    this.music = null;
    this.noiseBuffer = null;
    this.musicOn = false;
    this.timer = null;
    this.evIdx = 0;
    this.loopStart = 0;
    let saved = null;
    try { saved = localStorage.getItem(MUTE_KEY); } catch { /* stockage indisponible */ }
    this.muted = saved === '1';
  }

  /** Crée / réveille le contexte audio (doit suivre un geste utilisateur). */
  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.ratio.value = 4;
      comp.connect(this.ctx.destination);
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.9;
      this.master.connect(comp);
      this.sfx = this.ctx.createGain();
      this.sfx.gain.value = 0.8;
      this.sfx.connect(this.master);
      this.music = this.ctx.createGain();
      this.music.gain.value = 0.32;
      this.music.connect(this.master);
      // Buffer de bruit blanc réutilisable
      const len = this.ctx.sampleRate;
      this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  /* ---------------- Mute ---------------- */
  setMuted(m) {
    this.muted = m;
    try { localStorage.setItem(MUTE_KEY, m ? '1' : '0'); } catch { /* ignore */ }
    if (this.ctx) {
      const t = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(t);
      this.master.gain.setTargetAtTime(m ? 0 : 0.9, t, 0.05);
    }
  }
  toggleMute() { this.setMuted(!this.muted); return this.muted; }

  /* ---------------- Primitives ---------------- */
  _tone(freq, o = {}) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime + (o.at || 0);
    const dur = o.dur ?? 0.2;
    const vol = o.vol ?? 0.2;
    const att = o.attack ?? 0.005;
    const osc = ctx.createOscillator();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (o.slide) osc.frequency.exponentialRampToValueAtTime(o.slide, t + (o.slideDur ?? dur));
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + att);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    if (o.filter) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = o.filter;
      g.connect(f);
      f.connect(o.dest || this.sfx);
    } else {
      g.connect(o.dest || this.sfx);
    }
    if (o.vib) {
      const lfo = ctx.createOscillator();
      lfo.frequency.value = o.vib.rate;
      const lg = ctx.createGain();
      lg.gain.value = o.vib.depth;
      lfo.connect(lg);
      lg.connect(osc.frequency);
      lfo.start(t);
      lfo.stop(t + dur + 0.05);
    }
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  _noise(o = {}) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime + (o.at || 0);
    const dur = o.dur ?? 0.2;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = o.type || 'bandpass';
    f.frequency.setValueAtTime(o.freq || 1000, t);
    if (o.sweepTo) f.frequency.exponentialRampToValueAtTime(o.sweepTo, t + dur);
    f.Q.value = o.q ?? 1;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(o.vol ?? 0.2, t + (o.attack ?? 0.005));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(o.dest || this.sfx);
    src.start(t, Math.random() * 0.5);
    src.stop(t + dur + 0.05);
  }

  _bellAt(freq, t, dur, vol, dest) {
    const ctx = this.ctx;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(dur, 1.4) + 0.35);
    g.connect(dest);
    [[1, 1], [2, 0.35], [3.01, 0.12], [4.2, 0.05]].forEach(([mult, amp]) => {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = freq * mult;
      const og = ctx.createGain();
      og.gain.value = amp;
      o.connect(og);
      og.connect(g);
      o.start(t);
      o.stop(t + Math.min(dur, 1.4) + 0.4);
    });
  }

  /* ---------------- Musique ---------------- */
  startMusic() {
    const ctx = this.ensure();
    if (!ctx || this.musicOn) return;
    this.musicOn = true;
    this.music.gain.cancelScheduledValues(ctx.currentTime);
    this.music.gain.setValueAtTime(0.0001, ctx.currentTime);
    this.music.gain.exponentialRampToValueAtTime(0.32, ctx.currentTime + 1.2);
    this.evIdx = 0;
    this.loopStart = ctx.currentTime + 0.15;
    this._tick();
    this.timer = setInterval(() => this._tick(), 60);
  }

  stopMusic() {
    if (!this.musicOn) return;
    this.musicOn = false;
    clearInterval(this.timer);
    this.timer = null;
    if (this.ctx) {
      const t = this.ctx.currentTime;
      this.music.gain.cancelScheduledValues(t);
      this.music.gain.setTargetAtTime(0.0001, t, 0.15);
      // Recrée un bus musique neuf pour couper net les notes déjà planifiées
      const old = this.music;
      setTimeout(() => { try { old.disconnect(); } catch { /* ignore */ } }, 900);
      this.music = this.ctx.createGain();
      this.music.gain.value = 0.32;
      this.music.connect(this.master);
    }
  }

  _tick() {
    if (!this.musicOn || !this.ctx) return;
    const spb = 60 / BPM;
    const ahead = this.ctx.currentTime + 0.3;
    for (;;) {
      const ev = SONG.events[this.evIdx];
      const t = this.loopStart + ev.beat * spb;
      if (t > ahead) break;
      if (t >= this.ctx.currentTime - 0.02) this._playEvent(ev, t, spb);
      this.evIdx++;
      if (this.evIdx >= SONG.events.length) {
        this.evIdx = 0;
        this.loopStart += SONG.total * spb;
      }
    }
  }

  _playEvent(ev, t, spb) {
    const ctx = this.ctx;
    const dest = this.music;
    if (ev.kind === 'bell') {
      this._bellAt(mtof(ev.midi), t, ev.dur * spb, 0.16, dest);
    } else if (ev.kind === 'bass') {
      const o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.value = mtof(ev.midi);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.22, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + ev.dur * spb);
      o.connect(g);
      g.connect(dest);
      o.start(t);
      o.stop(t + ev.dur * spb + 0.05);
    } else if (ev.kind === 'jingle') {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const f = ctx.createBiquadFilter();
      f.type = 'highpass';
      f.frequency.value = 7000;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(ev.vol * 2.2, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
      src.connect(f);
      f.connect(g);
      g.connect(dest);
      src.start(t, Math.random() * 0.5);
      src.stop(t + 0.14);
    }
  }

  /* ---------------- Bruitages ---------------- */
  click() { this._tone(880, { type: 'triangle', dur: 0.06, vol: 0.12 }); }
  pop() { this._tone(420, { slide: 980, dur: 0.1, vol: 0.18 }); }

  whoosh() { this._noise({ dur: 0.55, freq: 300, sweepTo: 3200, q: 0.8, vol: 0.14, attack: 0.15 }); }

  crackle() {
    for (let i = 0; i < 9; i++) {
      this._noise({ at: i * 0.05 + Math.random() * 0.04, dur: 0.04, freq: 1800 + Math.random() * 2500, q: 3, vol: 0.22 });
    }
    this._noise({ dur: 0.6, type: 'lowpass', freq: 600, vol: 0.08, attack: 0.05 });
  }

  sparkle() {
    [2093, 2637, 3136, 4186].forEach((f, i) => this._tone(f, { at: i * 0.06, dur: 0.25, vol: 0.08 }));
  }

  miss() { this._tone(260, { type: 'triangle', slide: 180, dur: 0.12, vol: 0.12 }); }

  jump() { this._tone(320, { type: 'square', slide: 760, slideDur: 0.12, dur: 0.14, vol: 0.06, filter: 2400 }); }

  land() { this._noise({ dur: 0.08, type: 'lowpass', freq: 900, vol: 0.12 }); }

  milestone() {
    this._tone(1047, { type: 'triangle', dur: 0.12, vol: 0.12 });
    this._tone(1568, { type: 'triangle', at: 0.1, dur: 0.22, vol: 0.12 });
  }

  crash() {
    this._noise({ dur: 0.35, type: 'lowpass', freq: 1200, sweepTo: 200, vol: 0.35 });
    this._tone(320, { type: 'sawtooth', slide: 70, dur: 0.5, vol: 0.12, filter: 900 });
  }

  mock() {
    // « Wah wah wah waaah » de trombone moqueur
    const notes = [392, 370, 349, 330];
    notes.forEach((f, i) => {
      const last = i === notes.length - 1;
      this._tone(f, {
        type: 'sawtooth', at: i * 0.32, dur: last ? 0.9 : 0.3, vol: 0.14, attack: 0.04, filter: 1100,
        vib: last ? { rate: 6, depth: 10 } : null,
      });
    });
  }

  key() { this._tone(740, { type: 'square', dur: 0.06, vol: 0.05, filter: 2500 }); }

  buzz() { this._tone(110, { type: 'square', dur: 0.25, vol: 0.08, filter: 800 }); }

  unlock() {
    this._noise({ dur: 0.05, freq: 3000, q: 2, vol: 0.3 });
    this._noise({ at: 0.12, dur: 0.06, freq: 2000, q: 2, vol: 0.3 });
    [1319, 1661, 1976, 2637].forEach((f, i) => this._tone(f, { at: 0.2 + i * 0.08, dur: 0.5, vol: 0.09 }));
  }

  win() {
    const seq = [523, 659, 784, 1047];
    seq.forEach((f, i) => this._tone(f, { type: 'triangle', at: i * 0.11, dur: 0.25, vol: 0.18 }));
    this._tone(1047, { type: 'triangle', at: 0.45, dur: 0.9, vol: 0.18, vib: { rate: 6, depth: 8 } });
    this._tone(1319, { type: 'sine', at: 0.45, dur: 0.9, vol: 0.1 });
    this._tone(1568, { type: 'sine', at: 0.45, dur: 0.9, vol: 0.08 });
    this.sparkle();
  }

  /* ---------- Cuisine ---------- */
  ignite() {
    this._noise({ dur: 0.5, freq: 600, sweepTo: 2400, q: 0.7, vol: 0.18, attack: 0.02 });
    this._tone(90, { type: 'triangle', dur: 0.3, vol: 0.12 });
  }

  plop() {
    this._tone(220, { slide: 520, dur: 0.09, vol: 0.18 });
    this._noise({ at: 0.05, dur: 0.35, type: 'highpass', freq: 3500, vol: 0.07, attack: 0.03 });
  }

  /** Clochette : la carotte est dorée */
  ding() {
    this._tone(2637, { dur: 0.6, vol: 0.12 });
    this._tone(3520, { at: 0.06, dur: 0.7, vol: 0.09 });
    this._tone(5274, { at: 0.06, dur: 0.4, vol: 0.03 });
  }

  hiss() {
    this._noise({ dur: 0.6, type: 'highpass', freq: 4500, vol: 0.12, attack: 0.05 });
  }

  /** Bruit de grillé : la carotte est carbonisée */
  burn() {
    this.crackle();
    this._noise({ dur: 0.9, type: 'bandpass', freq: 5000, q: 0.6, vol: 0.14, attack: 0.04 });
    this._tone(180, { type: 'sawtooth', slide: 60, dur: 0.5, vol: 0.06, filter: 600 });
  }

  trash() {
    this._noise({ dur: 0.18, type: 'lowpass', freq: 900, vol: 0.2 });
    this._tone(200, { type: 'triangle', slide: 120, dur: 0.2, vol: 0.12 });
  }

  serve() {
    this.pop();
    [1568, 2093, 2637].forEach((f, i) => this._tone(f, { type: 'triangle', at: 0.05 + i * 0.06, dur: 0.22, vol: 0.08 }));
  }

  /* ---------- Porte de l'usine ---------- */
  buzzer() {
    this._tone(140, { type: 'square', dur: 0.55, vol: 0.12, filter: 1200 });
    this._tone(147, { type: 'sawtooth', dur: 0.55, vol: 0.06, filter: 900 });
  }

  clunk() {
    [0, 0.18, 0.36].forEach((at) => {
      this._noise({ at, dur: 0.08, type: 'lowpass', freq: 700, vol: 0.35 });
      this._tone(70, { type: 'sine', at, dur: 0.15, vol: 0.25 });
    });
  }

  /* ---------- Cinématique d'introduction ---------- */

  /** Pas feutrés de lutins sur la pointe des pieds. */
  tiptoe() {
    [0, 0.22, 0.44, 0.66].forEach((at, i) => this._tone(i % 2 ? 1320 : 1175, { type: 'triangle', at, dur: 0.07, vol: 0.06 }));
  }

  /** Gloussements de lutins farceurs (« hi hi hi ! »). */
  giggle() {
    for (let k = 0; k < 2; k += 1) {
      const base = 1150 + k * 260;
      for (let i = 0; i < 5; i += 1) {
        const at = k * 0.17 + i * 0.12;
        this._tone(base + i * 40, { type: 'triangle', at, dur: 0.09, slide: base + i * 40 + 260, slideDur: 0.06, vol: 0.09, vib: { rate: 28, depth: 40 } });
      }
    }
  }

  /** « Ho ho ho ! » grave du Père Noël. */
  hoho() {
    [0, 0.34, 0.68].forEach((at) => {
      this._tone(196, { type: 'sawtooth', at, dur: 0.26, slide: 150, vol: 0.09, filter: 700, attack: 0.02 });
      this._noise({ at, dur: 0.12, type: 'lowpass', freq: 500, vol: 0.05 });
    });
  }

  /** Surprise du Père Noël (« Hein ?! »). */
  gasp() {
    this._noise({ dur: 0.35, type: 'bandpass', freq: 1400, q: 1.2, vol: 0.1, attack: 0.04 });
    this._tone(330, { type: 'triangle', at: 0.05, slide: 620, slideDur: 0.25, dur: 0.32, vol: 0.12 });
    this._tone(620, { type: 'triangle', at: 0.42, slide: 260, dur: 0.5, vol: 0.1, vib: { rate: 7, depth: 12 } });
  }

  doorOpen() {
    this._noise({ dur: 1.8, type: 'lowpass', freq: 300, sweepTo: 900, vol: 0.22, attack: 0.2 });
    this._tone(55, { type: 'sawtooth', slide: 80, dur: 1.6, vol: 0.08, filter: 300, attack: 0.2 });
    this._noise({ at: 0.2, dur: 1.2, type: 'highpass', freq: 3000, vol: 0.1, attack: 0.1 });
    setTimeout(() => this.sparkle(), 1200);
  }

  /* ---------- Curage & pompage ---------- */
  /** Jet d'hydrocurage haute pression */
  jet() {
    this._noise({ dur: 0.38, type: 'bandpass', freq: 1800, sweepTo: 6500, q: 1.2, vol: 0.32, attack: 0.01 });
    this._noise({ dur: 0.3, type: 'highpass', freq: 6000, vol: 0.12 });
  }

  splash() {
    this._noise({ dur: 0.6, type: 'lowpass', freq: 2200, sweepTo: 400, vol: 0.35 });
    for (let i = 0; i < 6; i++) this._tone(600 + Math.random() * 900, { at: 0.05 + i * 0.05, slide: 1600, dur: 0.06, vol: 0.06 });
  }

  blorp() {
    this._tone(300, { slide: 90, dur: 0.35, vol: 0.18, vib: { rate: 22, depth: 40 } });
  }

  ratchet() {
    this._noise({ dur: 0.04, freq: 2500, q: 4, vol: 0.25 });
    this._noise({ at: 0.06, dur: 0.04, freq: 1800, q: 4, vol: 0.2 });
  }

  suction() {
    this._noise({ dur: 0.45, type: 'bandpass', freq: 400, sweepTo: 2500, q: 2, vol: 0.12, attack: 0.05 });
  }

  /** Bruit de pompe de relevage (moteur + pulsations) pendant `sec` secondes */
  pump(sec = 3) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    this.stopPump();
    const t = ctx.currentTime;
    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime(0.35, t + 0.5);
    out.gain.setValueAtTime(0.35, t + sec - 0.6);
    out.gain.exponentialRampToValueAtTime(0.0001, t + sec);
    out.connect(this.sfx);
    const motor = ctx.createOscillator();
    motor.type = 'sawtooth';
    motor.frequency.setValueAtTime(40, t);
    motor.frequency.exponentialRampToValueAtTime(70, t + 1.2);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 420;
    const chug = ctx.createGain();
    chug.gain.value = 0.5;
    const lfo = ctx.createOscillator();
    lfo.frequency.setValueAtTime(4, t);
    lfo.frequency.linearRampToValueAtTime(9, t + 1.5);
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.45;
    lfo.connect(lfoGain);
    lfoGain.connect(chug.gain);
    motor.connect(lp);
    lp.connect(chug);
    chug.connect(out);
    const water = ctx.createBufferSource();
    water.buffer = this.noiseBuffer;
    water.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 700;
    bp.Q.value = 0.8;
    const wg = ctx.createGain();
    wg.gain.value = 0.25;
    water.connect(bp);
    bp.connect(wg);
    wg.connect(out);
    [motor, lfo, water].forEach((n) => { n.start(t); n.stop(t + sec + 0.1); });
    this.pumpNodes = { out, nodes: [motor, lfo, water] };
  }

  stopPump() {
    if (!this.pumpNodes || !this.ctx) return;
    const { out, nodes } = this.pumpNodes;
    this.pumpNodes = null;
    const t = this.ctx.currentTime;
    out.gain.cancelScheduledValues(t);
    out.gain.setTargetAtTime(0.0001, t, 0.05);
    nodes.forEach((n) => { try { n.stop(t + 0.2); } catch { /* déjà arrêté */ } });
  }

  fanfare() {
    const seq = [[523, 0], [523, 0.15], [523, 0.3], [659, 0.45], [784, 0.75], [659, 1.0], [784, 1.15], [1047, 1.35]];
    seq.forEach(([f, at]) => this._tone(f, { type: 'sawtooth', at, dur: at === 1.35 ? 1.2 : 0.22, vol: 0.1, filter: 2600, attack: 0.02 }));
    seq.forEach(([f, at]) => this._tone(f * 2, { type: 'sine', at, dur: 0.3, vol: 0.05 }));
    setTimeout(() => this.sparkle(), 1400);
  }
}

export const audio = new ChristmasAudio();

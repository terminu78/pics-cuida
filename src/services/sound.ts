import { useEffect } from 'preact/hooks';
import type { Ambience, CompanionId } from '../types';
import { getState } from '../hooks/useStore';

/**
 * Sons sintetizados na hora com Web Audio: nenhum arquivo de áudio para baixar (0 KB),
 * funciona offline e respeita a CSP. Tudo começa desligado e só toca depois de um toque
 * da pessoa (regra dos navegadores). Volumes baixos de propósito.
 */
let ctx: AudioContext | null = null;
let master: GainNode | null = null;

function audio(): AudioContext | null {
  if (typeof window === 'undefined' || !('AudioContext' in window)) return null;
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0.6;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

const on = (k?: 'soundBell' | 'soundWin' | 'soundVoice') => {
  const s = getState();
  return s.sound && (!k || s[k]);
};

/** Nota com envelope suave (ataque curto, queda exponencial). */
function tone(freq: number, start: number, dur: number, vol: number, type: OscillatorType = 'sine', glideTo?: number) {
  const c = audio();
  if (!c || !master) return;
  const t = c.currentTime + start;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t + dur * 0.8);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.05);
}

/** Sino suave: fundamental + harmônicos que somem antes. */
function bellAt(freq: number, vol = 0.18) {
  tone(freq, 0, 2.6, vol);
  tone(freq * 2.01, 0, 1.4, vol * 0.35);
  tone(freq * 3.02, 0, 0.7, vol * 0.12);
}

/** Respiração: sino mais agudo ao inspirar, mais grave ao expirar. */
export function bell(phase: 'in' | 'out') {
  if (on('soundBell')) bellAt(phase === 'in' ? 528 : 396);
}

/** Contagem: um "toc" de madeira por segundo; o último segundo é um pouco mais agudo. */
export function tick(last = false) {
  if (!on('soundBell')) return;
  tone(last ? 1320 : 990, 0, 0.07, 0.09, 'triangle');
  tone(last ? 660 : 495, 0, 0.05, 0.05, 'sine');
}

/** Conquista: arpejo curto e leve. */
export function chime() {
  if (!on('soundWin')) return;
  [523.25, 659.25, 783.99].forEach((f, i) => tone(f, i * 0.09, 0.9, 0.12, 'triangle'));
  tone(1046.5, 0.27, 1.2, 0.06);
}

/** Companheira nova desbloqueada: brilhos noturnos que sobem, depois do arpejo de conquista. */
export function unlockSound() {
  if (!on('soundWin')) return;
  const t0 = 1.1;
  [659.25, 783.99, 987.77, 1174.66, 1318.51].forEach((f, i) => tone(f, t0 + i * 0.11, 0.7, 0.07, 'sine'));
  tone(329.63, t0, 1.6, 0.05, 'triangle');
  tone(1975.5, t0 + 0.6, 1.4, 0.035, 'sine', 2093);
}

/** Lembrete: um sino só, bem baixo. */
export function softBell() {
  if (on()) bellAt(660, 0.1);
}

/** Vozinhas dos companheiros: curtas, cada uma com seu jeito. */
export function voice(id: CompanionId) {
  if (!on('soundVoice')) return;
  switch (id) {
    case 'tatu':
      tone(230, 0, 0.28, 0.16, 'sine', 290);
      tone(260, 0.3, 0.22, 0.12, 'sine', 210);
      break;
    case 'preguica':
      tone(330, 0, 0.7, 0.13, 'sine', 250);
      break;
    case 'gato':
      tone(620, 0, 0.5, 0.11, 'triangle', 880);
      tone(860, 0.32, 0.3, 0.07, 'triangle', 560);
      break;
    case 'cachorro':
      tone(420, 0, 0.14, 0.13, 'triangle', 300);
      tone(440, 0.2, 0.14, 0.13, 'triangle', 310);
      break;
    case 'andorinha':
      [0, 0.12, 0.24].forEach((t, i) => tone(2300 + i * 200, t, 0.09, 0.06, 'sine', 3100));
      break;
    case 'noa':
      // um "hm." baixinho, de quem fala pouco
      tone(196, 0, 0.32, 0.1, 'triangle', 175);
      break;
  }
}

// ---------- ambiente da natureza ----------
let noise: AudioBuffer | null = null;
let amb: { stop: () => void } | null = null;

/** 4 s de ruído rosa em laço (base para vento e chuva). */
function noiseBuffer(c: AudioContext) {
  if (noise) return noise;
  const n = c.sampleRate * 4;
  noise = c.createBuffer(1, n, c.sampleRate);
  const d = noise.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < n; i++) {
    const w = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + w * 0.029591;
    b1 = 0.985 * b1 + w * 0.032534;
    b2 = 0.95 * b2 + w * 0.048056;
    d[i] = (b0 + b1 + b2 + w * 0.05) * 0.9;
  }
  return noise;
}

function startAmbience(kind: Exclude<Ambience, 'off'>) {
  const c = audio();
  if (!c || !master) return;
  const out = c.createGain();
  out.gain.setValueAtTime(0.0001, c.currentTime);
  out.gain.exponentialRampToValueAtTime(1, c.currentTime + 1.5);
  out.connect(master);

  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c);
  src.loop = true;
  const f = c.createBiquadFilter();
  const g = c.createGain();
  const nodes: AudioScheduledSourceNode[] = [src];

  if (kind === 'chuva') {
    f.type = 'bandpass';
    f.frequency.value = 2400;
    f.Q.value = 0.4;
    g.gain.value = 0.22;
  } else {
    // vento: grave, com rajadas lentas (o filtro "respira")
    f.type = 'lowpass';
    f.frequency.value = 420;
    g.gain.value = kind === 'vento' ? 0.5 : 0.18;
    const lfo = c.createOscillator();
    const depth = c.createGain();
    lfo.frequency.value = 0.07;
    depth.gain.value = 260;
    lfo.connect(depth).connect(f.frequency);
    lfo.start();
    nodes.push(lfo);
  }
  src.connect(f).connect(g).connect(out);
  src.start();

  // pássaros: cantos curtos em intervalos irregulares
  let timer: number | undefined;
  if (kind === 'passaros') {
    const sing = () => {
      const base = 2200 + Math.random() * 1400;
      const notes = 2 + Math.floor(Math.random() * 4);
      for (let i = 0; i < notes; i++) tone(base + Math.random() * 500, i * 0.13, 0.11, 0.035, 'sine', base * 1.35);
      timer = window.setTimeout(sing, 2200 + Math.random() * 5000);
    };
    timer = window.setTimeout(sing, 1200);
  }

  amb = {
    stop: () => {
      clearTimeout(timer);
      const t = c.currentTime;
      out.gain.cancelScheduledValues(t);
      out.gain.setValueAtTime(out.gain.value, t);
      out.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
      nodes.forEach((n) => n.stop(t + 0.9));
    },
  };
}

function stopAmbience() {
  amb?.stop();
  amb = null;
}

/** Toca o ambiente escolhido enquanto a atividade está aberta e o app visível. */
export function useAmbience(active: boolean, visible: boolean) {
  const s = getState();
  const kind = s.sound ? s.ambience : 'off';
  useEffect(() => {
    if (!active || !visible || kind === 'off') return;
    startAmbience(kind);
    return stopAmbience;
  }, [active, visible, kind]);
}

/** Libera o áudio no primeiro toque (exigência dos navegadores). */
if (typeof window !== 'undefined') {
  const unlock = () => {
    if (getState().sound) audio();
  };
  window.addEventListener('pointerdown', unlock, { passive: true });
}

/** Ruído curto filtrado (folhas, água). */
function burst(type: BiquadFilterType, freq: number, dur: number, vol: number) {
  const c = audio();
  if (!c || !master) return;
  const t = c.currentTime;
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c);
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.04);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(master);
  src.start(t, Math.random() * 3);
  src.stop(t + dur + 0.05);
}

/** Minha casa: objeto caindo pela janela ("fuuu…" descendo e um "ploft" abafado lá fora). */
export function fallOut() {
  if (!on()) return;
  tone(880, 0, 0.6, 0.07, 'sine', 200);
  const c = audio();
  if (!c) return;
  setTimeout(() => {
    burst('lowpass', 420, 0.35, 0.22);
    tone(130, 0, 0.22, 0.12, 'sine', 60);
  }, 650);
}

export type Poke = 'bola' | 'folhas' | 'agua' | 'piu' | 'flor';
/** Detalhes das casas dos companheiros: sons curtinhos e baixos ao tocar. */
export function poke(kind: Poke) {
  if (!on()) return;
  switch (kind) {
    case 'bola':
      [0, 0.28, 0.48].forEach((t, i) => tone(180 - i * 20, t, 0.12, 0.14 - i * 0.03, 'sine', 90));
      break;
    case 'folhas':
      burst('highpass', 2500, 0.45, 0.16);
      break;
    case 'agua':
      burst('bandpass', 900, 0.6, 0.2);
      tone(700, 0.05, 0.18, 0.05, 'sine', 1300);
      tone(820, 0.22, 0.16, 0.04, 'sine', 1500);
      break;
    case 'piu':
      [0, 0.16].forEach((t) => tone(2600, t, 0.12, 0.06, 'sine', 3400));
      break;
    case 'flor':
      [1318.5, 1568, 2093].forEach((f, i) => tone(f, i * 0.07, 0.5, 0.04, 'triangle'));
      break;
  }
}

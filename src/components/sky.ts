/**
 * Céu que acompanha o relógio do celular.
 * Cada momento do dia tem uma paleta; entre eles as cores são misturadas minuto a minuto,
 * então o cenário muda devagar, sem saltos (madrugada → amanhecer → manhã → meio-dia →
 * tarde → entardecer → crepúsculo → noite).
 */
export interface Sky {
  skyTop: string;
  skyBottom: string;
  haze: string;
  orb: string;
  orbGlow: string;
  far: string;
  farSnow: string;
  mid: string;
  near: string;
  front: string;
  wall: string;
  roof: string;
  window: string;
  pine: string;
  pineLight: string;
  cloud: string;
  /** visibilidade das estrelas (0 a 1) */
  stars: number;
  cloudOp: number;
  /** brilho das janelas acesas (0 a 1) */
  lights: number;
}

const NOITE: Sky = {
  skyTop: '#101b26', skyBottom: '#2e4357', haze: '#3a5066', orb: '#eae5d9', orbGlow: '#5c7489',
  far: '#2a3c4c', farSnow: '#4a5e70', mid: '#253a33', near: '#1f322b', front: '#182822',
  wall: '#3e4e57', roof: '#24323c', window: '#f6d58e', pine: '#13211b', pineLight: '#1a2b24', cloud: '#3d5266',
  stars: 1, cloudOp: 0.35, lights: 1,
};
const MADRUGADA: Sky = {
  skyTop: '#26384f', skyBottom: '#8a8ba3', haze: '#9693a8', orb: '#f3c9a6', orbGlow: '#c99a9a',
  far: '#56687a', farSnow: '#8090a0', mid: '#465d54', near: '#3a5046', front: '#2e443a',
  wall: '#77818a', roof: '#3a4b59', window: '#f6d58e', pine: '#1f3229', pineLight: '#2a3f35', cloud: '#a59fb2',
  stars: 0.45, cloudOp: 0.5, lights: 0.8,
};
const AMANHECER: Sky = {
  skyTop: '#7f9db8', skyBottom: '#f2c7a8', haze: '#f4d6be', orb: '#fff0d6', orbGlow: '#f6c59a',
  far: '#a3b2c0', farSnow: '#e9e3e0', mid: '#86a090', near: '#6c8873', front: '#55715f',
  wall: '#efe4d8', roof: '#4e6c82', window: '#f3d9a8', pine: '#38544a', pineLight: '#46645a', cloud: '#fbe3d6',
  stars: 0, cloudOp: 0.8, lights: 0.3,
};
const MANHA: Sky = {
  skyTop: '#9dbdce', skyBottom: '#f2e8d8', haze: '#f7f1e6', orb: '#fff6df', orbGlow: '#fbe9c4',
  far: '#b4c8d2', farSnow: '#e6edef', mid: '#93ac9c', near: '#77917b', front: '#5e7b68',
  wall: '#f1ece1', roof: '#54758d', window: '#a9c6d5', pine: '#405e50', pineLight: '#4f6e5d', cloud: '#ffffff',
  stars: 0, cloudOp: 0.75, lights: 0,
};
const MEIODIA: Sky = {
  skyTop: '#86afc8', skyBottom: '#e8ede7', haze: '#f1f3ee', orb: '#fffbee', orbGlow: '#fdf3d6',
  far: '#adc3ce', farSnow: '#eef2f3', mid: '#8eaa97', near: '#74917a', front: '#5b7965',
  wall: '#f4f0e7', roof: '#54758d', window: '#a9c6d5', pine: '#3e5c4e', pineLight: '#4d6c5b', cloud: '#ffffff',
  stars: 0, cloudOp: 0.85, lights: 0,
};
const TARDE: Sky = {
  skyTop: '#6f95ae', skyBottom: '#ebcfaf', haze: '#f1dcc2', orb: '#ffe9bf', orbGlow: '#f3c99a',
  far: '#9db0bc', farSnow: '#e4e2dc', mid: '#86a08d', near: '#6c8872', front: '#4f6b5a',
  wall: '#efe3d2', roof: '#4e6c82', window: '#c9d6d8', pine: '#3a5649', pineLight: '#48665a', cloud: '#fbefe2',
  stars: 0, cloudOp: 0.75, lights: 0,
};
const ENTARDECER: Sky = {
  skyTop: '#5c7ea0', skyBottom: '#f0b48a', haze: '#f2c29c', orb: '#ffd9a6', orbGlow: '#f2a877',
  far: '#8e9bb0', farSnow: '#e6cfc2', mid: '#768f80', near: '#5e7a66', front: '#4a6554',
  wall: '#ead6c2', roof: '#465f74', window: '#f6d58e', pine: '#324c41', pineLight: '#3f5b4f', cloud: '#f8cfb2',
  stars: 0, cloudOp: 0.8, lights: 0.4,
};
const CREPUSCULO: Sky = {
  skyTop: '#2c3c5b', skyBottom: '#b5879a', haze: '#a6879a', orb: '#f0a989', orbGlow: '#b07a8a',
  far: '#4d5b70', farSnow: '#76809a', mid: '#3d554b', near: '#32483e', front: '#273b32',
  wall: '#6a6a72', roof: '#2f3e4c', window: '#f6d58e', pine: '#1c2e26', pineLight: '#263a31', cloud: '#8a7896',
  stars: 0.4, cloudOp: 0.55, lights: 0.9,
};

/** [hora do dia, paleta]. A lista dá a volta: 24h = 0h. */
const KEYS: [number, Sky][] = [
  [0, NOITE],
  [4.5, NOITE],
  [5.5, MADRUGADA],
  [6.5, AMANHECER],
  [8.5, MANHA],
  [12.5, MEIODIA],
  [15.5, TARDE],
  [17.5, ENTARDECER],
  [18.5, CREPUSCULO],
  [19.5, NOITE],
  [24, NOITE],
];

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mixHex = (a: string, b: string, t: number) => {
  const A = hex(a);
  const B = hex(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
};

export function skyAt(hour: number): Sky {
  let i = 0;
  while (i < KEYS.length - 2 && hour >= KEYS[i + 1][0]) i++;
  const [h0, a] = KEYS[i];
  const [h1, b] = KEYS[i + 1];
  // suaviza a transição (começa e termina devagar)
  const lin = Math.min(1, Math.max(0, (hour - h0) / (h1 - h0)));
  const t = lin * lin * (3 - 2 * lin);
  const out = {} as Record<string, string | number>;
  for (const k of Object.keys(a) as (keyof Sky)[]) {
    const va = a[k];
    const vb = b[k];
    out[k] = typeof va === 'number' ? va + ((vb as number) - va) * t : mixHex(va, vb as string, t);
  }
  return out as unknown as Sky;
}

/** Hora decimal do celular (ex.: 18h30 → 18.5). */
export const hourOf = (d: Date) => d.getHours() + d.getMinutes() / 60;

/** Céu escuro? Usado para trocar a cor do texto sobre a paisagem. */
export function isDarkSky(s: Sky) {
  const [r, g, b] = hex(s.skyTop).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.18;
}

/**
 * Sol entre 6h e 18h e lua entre 18h e 6h, em arco da esquerda para a direita.
 * Perto do horizonte o astro desce atrás das montanhas.
 */
export function orbAt(hour: number) {
  const day = hour >= 6 && hour < 18;
  const f = day ? (hour - 6) / 12 : (((hour - 18 + 24) % 24) / 12);
  return {
    sun: day,
    // arco estreito: no celular em pé só o centro da paisagem aparece
    x: 88 + f * 214,
    y: 168 - Math.sin(Math.PI * f) * 120,
  };
}

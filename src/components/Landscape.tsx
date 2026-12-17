import type { ComponentChildren } from 'preact';
import type { Period } from '../types';
import './landscape.css';

/**
 * Paisagem contemplativa em SVG vetorial: poucos KB, nítida em qualquer tela.
 * Manhã, tarde e noite mudam só as cores e os astros; as formas são as mesmas.
 */
interface Palette {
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
}

const PALETTES: Record<Period, Palette> = {
  manha: {
    skyTop: '#9DBDCE', skyBottom: '#F2E8D8', haze: '#F7F1E6', orb: '#FFF6DF', orbGlow: '#FBE9C4',
    far: '#B4C8D2', farSnow: '#E6EDEF', mid: '#93AC9C', near: '#77917B', front: '#5E7B68',
    wall: '#F1ECE1', roof: '#54758D', window: '#A9C6D5', pine: '#405E50', pineLight: '#4F6E5D', cloud: '#FFFFFF',
  },
  tarde: {
    skyTop: '#6F95AE', skyBottom: '#EBCFAF', haze: '#F1DCC2', orb: '#FFE9BF', orbGlow: '#F3C99A',
    far: '#9DB0BC', farSnow: '#E4E2DC', mid: '#86A08D', near: '#6C8872', front: '#4F6B5A',
    wall: '#EFE3D2', roof: '#4E6C82', window: '#F3D9A8', pine: '#3A5649', pineLight: '#48665A', cloud: '#FBEFE2',
  },
  noite: {
    skyTop: '#101B26', skyBottom: '#2E4357', haze: '#3A5066', orb: '#EAE5D9', orbGlow: '#5C7489',
    far: '#2A3C4C', farSnow: '#4A5E70', mid: '#253A33', near: '#1F322B', front: '#182822',
    wall: '#3E4E57', roof: '#24323C', window: '#F6D58E', pine: '#13211B', pineLight: '#1A2B24', cloud: '#3D5266',
  },
};

// estrelas em posições fixas (sem aleatoriedade a cada renderização)
const STARS = Array.from({ length: 34 }, (_, i) => ({
  x: (i * 97.3) % 390,
  y: 8 + ((i * 53.7) % 120),
  r: i % 5 === 0 ? 1.3 : 0.8,
  tw: i % 4 === 0,
}));

const pine = (x: number, y: number, h: number, c: string, c2: string, key: string) => (
  <g key={key} transform={`translate(${x} ${y})`}>
    <rect x={-0.6} y={-h * 0.12} width={1.2} height={h * 0.14} fill={c} />
    <path d={`M0 ${-h} L${h * 0.28} ${-h * 0.42} L${-h * 0.28} ${-h * 0.42}Z`} fill={c2} />
    <path d={`M0 ${-h * 0.72} L${h * 0.36} ${-h * 0.1} L${-h * 0.36} ${-h * 0.1}Z`} fill={c} />
  </g>
);

const house = (x: number, y: number, s: number, p: Palette, key: string) => (
  <g key={key} transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={0} y={0} width={12} height={8} fill={p.wall} />
    <path d="M-1.5 0.5 L6 -6 L13.5 0.5Z" fill={p.roof} />
    <rect x={2} y={2.5} width={3} height={3} fill={p.window} class="lsc-window" />
    <rect x={7.5} y={3} width={2.6} height={5} fill={p.roof} opacity={0.7} />
  </g>
);

export function Landscape({
  period,
  children,
  class: cls = '',
}: {
  period: Period;
  children?: ComponentChildren;
  class?: string;
}) {
  const p = PALETTES[period];
  const night = period === 'noite';
  const orb = period === 'manha' ? { x: 300, y: 78 } : period === 'tarde' ? { x: 82, y: 112 } : { x: 316, y: 58 };
  return (
    <div class={`landscape landscape--${period} ${cls}`} style={{ '--front': p.front } as Record<string, string>}>
      <svg class="landscape__svg" viewBox="0 0 390 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <defs>
          <linearGradient id="lsc-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color={p.skyTop} />
            <stop offset="0.75" stop-color={p.skyBottom} />
          </linearGradient>
          <radialGradient id="lsc-glow">
            <stop offset="0" stop-color={p.orbGlow} stop-opacity="0.9" />
            <stop offset="1" stop-color={p.orbGlow} stop-opacity="0" />
          </radialGradient>
          <linearGradient id="lsc-haze" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color={p.haze} stop-opacity="0" />
            <stop offset="1" stop-color={p.haze} stop-opacity="0.55" />
          </linearGradient>
        </defs>

        <rect width="390" height="300" fill="url(#lsc-sky)" />

        {night && (
          <g class="lsc-stars">
            {STARS.map((s, i) => (
              <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#F7F7F3" class={s.tw ? 'lsc-twinkle' : undefined} style={{ animationDelay: `${(i % 7) * 0.6}s` }} opacity={0.75} />
            ))}
          </g>
        )}

        {/* sol ou lua */}
        <circle cx={orb.x} cy={orb.y} r="60" fill="url(#lsc-glow)" />
        <circle cx={orb.x} cy={orb.y} r={night ? 13 : 20} fill={p.orb} />
        {night && <circle cx={orb.x + 5} cy={orb.y - 4} r="12" fill={p.skyTop} opacity="0.92" />}

        {/* nuvens em deriva lenta */}
        <g class="lsc-clouds" fill={p.cloud} opacity={night ? 0.35 : 0.75}>
          <g class="lsc-cloud lsc-cloud--a">
            <ellipse cx="70" cy="60" rx="26" ry="6" />
            <ellipse cx="84" cy="55" rx="14" ry="7" />
          </g>
          <g class="lsc-cloud lsc-cloud--b">
            <ellipse cx="230" cy="100" rx="34" ry="5" />
            <ellipse cx="246" cy="96" rx="15" ry="6" />
          </g>
        </g>

        {/* montanhas distantes */}
        <path d="M0 196 L38 158 L62 172 L112 116 L150 160 L186 140 L226 178 L286 112 L326 150 L356 134 L390 152 L390 240 L0 240Z" fill={p.far} />
        <path d="M100 129 L112 116 L125 131 L118 128 L112 134 L106 128Z M274 126 L286 112 L299 128 L292 125 L286 131 L280 125Z" fill={p.farSnow} />
        <rect y="150" width="390" height="90" fill="url(#lsc-haze)" />

        {/* colinas do meio com a vila */}
        <path d="M0 212 C60 190 112 194 162 208 C214 222 262 184 322 188 C352 190 374 197 390 202 L390 300 L0 300Z" fill={p.mid} />
        {house(250, 189, 1, p, 'h1')}
        {house(270, 185, 0.85, p, 'h2')}
        {house(232, 196, 0.75, p, 'h3')}
        {[300, 307, 313].map((x, i) => pine(x, 190 + i, 14 - i * 2, p.pine, p.pineLight, `mp${i}`))}

        {/* colina próxima com pinheiros */}
        <path d="M0 246 C70 226 140 230 200 242 C262 256 322 236 390 240 L390 300 L0 300Z" fill={p.near} />
        {[22, 34, 44, 58].map((x, i) => pine(x, 240 - (i % 2) * 3, 26 - (i % 3) * 4, p.pine, p.pineLight, `np${i}`))}
        {[340, 352, 366].map((x, i) => pine(x, 240 - (i % 2) * 2, 30 - i * 4, p.pine, p.pineLight, `rp${i}`))}

        {/* chão onde o companheiro fica */}
        <path d="M0 274 C90 266 290 266 390 272 L390 300 L0 300Z" fill={p.front} />
      </svg>
      <div class="landscape__ground" />
      {children}
    </div>
  );
}

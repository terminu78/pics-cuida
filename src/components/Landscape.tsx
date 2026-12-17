import type { ComponentChildren } from 'preact';
import { hourOf, isDarkSky, orbAt, skyAt, type Sky } from './sky';
import './landscape.css';

/**
 * Paisagem contemplativa em SVG vetorial: poucos KB, nítida em qualquer tela.
 * As cores e a posição do sol/lua seguem a hora do celular (ver sky.ts).
 *
 * O relevo é descrito por dados (curvas de Bézier). Casas e árvores calculam a altura do
 * terreno no ponto exato onde ficam, então sempre "pisam" no chão, nunca flutuam.
 */
type Seg = [number, number, number, number, number, number];
interface Hill {
  start: [number, number];
  segs: Seg[];
}

const MID: Hill = {
  start: [0, 212],
  segs: [
    [60, 190, 112, 194, 162, 208],
    [214, 222, 262, 184, 322, 188],
    [352, 190, 374, 197, 390, 202],
  ],
};
const NEAR: Hill = {
  start: [0, 246],
  segs: [
    [70, 226, 140, 230, 200, 242],
    [262, 256, 322, 236, 390, 240],
  ],
};

const hillPath = (h: Hill) =>
  `M${h.start[0]} ${h.start[1]} ` + h.segs.map((s) => `C${s.join(' ')}`).join(' ') + ' L390 300 L0 300Z';

/** Altura (y) do relevo na posição x. */
function groundY(h: Hill, x: number): number {
  let [x0, y0] = h.start;
  for (const [c1x, c1y, c2x, c2y, x3, y3] of h.segs) {
    if (x <= x3) {
      // x cresce sempre ao longo de cada curva: busca binária pelo t correspondente
      const bez = (t: number, a: number, b: number, c: number, d: number) => {
        const u = 1 - t;
        return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
      };
      let lo = 0;
      let hi = 1;
      for (let i = 0; i < 24; i++) {
        const m = (lo + hi) / 2;
        if (bez(m, x0, c1x, c2x, x3) < x) lo = m;
        else hi = m;
      }
      return bez((lo + hi) / 2, y0, c1y, c2y, y3);
    }
    x0 = x3;
    y0 = y3;
  }
  return y0;
}

/** Base apoiada no ponto mais baixo do terreno sob o objeto, afundada 1 unidade. */
const baseY = (h: Hill, x0: number, x1: number) => Math.max(groundY(h, x0), groundY(h, x1)) + 1;

const pine = (hill: Hill, x: number, h: number, c: string, c2: string, key: string) => {
  const y = baseY(hill, x - 1, x + 1) + 0.5;
  return (
    <g key={key} transform={`translate(${x} ${y.toFixed(2)})`}>
      <rect x={-0.6} y={-h * 0.14} width={1.2} height={h * 0.16} fill={c} />
      <path d={`M0 ${-h} L${h * 0.28} ${-h * 0.42} L${-h * 0.28} ${-h * 0.42}Z`} fill={c2} />
      <path d={`M0 ${-h * 0.72} L${h * 0.36} ${-h * 0.1} L${-h * 0.36} ${-h * 0.1}Z`} fill={c} />
    </g>
  );
};

/** Casa com 12×8 unidades; (x) é o canto esquerdo. Tem um pequeno alicerce que entra no chão. */
const house = (hill: Hill, x: number, s: number, p: Sky, key: string) => {
  const w = 12 * s;
  const y = baseY(hill, x, x + w); // linha do chão sob a casa
  const lit = p.lights > 0.05;
  return (
    <g key={key} transform={`translate(${x} ${(y - 8 * s).toFixed(2)}) scale(${s})`}>
      {/* alicerce: desce abaixo do terreno para não deixar fresta na encosta */}
      <rect x={-0.5} y={6} width={13} height={6} fill={p.mid} />
      <rect x={0} y={0} width={12} height={8} fill={p.wall} />
      <path d="M-1.5 0.5 L6 -6 L13.5 0.5Z" fill={p.roof} />
      <rect x={2} y={2.5} width={3} height={3} fill={p.window} class={lit ? 'lsc-window' : undefined} style={lit ? { opacity: 0.6 + p.lights * 0.4 } : undefined} />
      <rect x={7.5} y={3} width={2.6} height={5} fill={p.roof} opacity={0.7} />
    </g>
  );
};

// estrelas em posições fixas (sem aleatoriedade a cada renderização)
const STARS = Array.from({ length: 34 }, (_, i) => ({
  x: (i * 97.3) % 390,
  y: 8 + ((i * 53.7) % 120),
  r: i % 5 === 0 ? 1.3 : 0.8,
  tw: i % 4 === 0,
}));

export function Landscape({ date, children, class: cls = '' }: { date: Date; children?: ComponentChildren; class?: string }) {
  const hour = hourOf(date);
  const p = skyAt(hour);
  const orb = orbAt(hour);
  const dark = isDarkSky(p);

  return (
    <div class={`landscape ${dark ? 'landscape--dark' : ''} ${cls}`} style={{ '--front': p.front } as Record<string, string>}>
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
          {/* lua crescente recortada por máscara: funciona sobre qualquer cor de céu */}
          <mask id="lsc-moon">
            <circle cx={orb.x} cy={orb.y} r="13" fill="#fff" />
            <circle cx={orb.x + 5} cy={orb.y - 4} r="12" fill="#000" />
          </mask>
        </defs>

        <rect width="390" height="300" fill="url(#lsc-sky)" />

        {p.stars > 0.02 && (
          <g class="lsc-stars" opacity={p.stars}>
            {STARS.map((s, i) => (
              <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#F7F7F3" class={s.tw ? 'lsc-twinkle' : undefined} style={{ animationDelay: `${(i % 7) * 0.6}s` }} opacity={0.75} />
            ))}
          </g>
        )}

        {/* sol ou lua, no arco do céu conforme a hora */}
        <circle cx={orb.x} cy={orb.y} r="60" fill="url(#lsc-glow)" />
        {orb.sun ? <circle cx={orb.x} cy={orb.y} r="20" fill={p.orb} /> : <rect width="390" height="300" fill="#EAE5D9" mask="url(#lsc-moon)" />}

        <g class="lsc-clouds" fill={p.cloud} opacity={p.cloudOp}>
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
        <path d={hillPath(MID)} fill={p.mid} />
        {house(MID, 228, 0.75, p, 'h3')}
        {house(MID, 246, 1, p, 'h1')}
        {house(MID, 266, 0.85, p, 'h2')}
        {[300, 307, 313].map((x, i) => pine(MID, x, 14 - i * 2, p.pine, p.pineLight, `mp${i}`))}

        {/* colina próxima com pinheiros */}
        <path d={hillPath(NEAR)} fill={p.near} />
        {[22, 34, 44, 58].map((x, i) => pine(NEAR, x, 26 - (i % 3) * 4, p.pine, p.pineLight, `np${i}`))}
        {[340, 352, 366].map((x, i) => pine(NEAR, x, 30 - i * 4, p.pine, p.pineLight, `rp${i}`))}

        {/* chão onde o companheiro fica */}
        <path d="M0 274 C90 266 290 266 390 272 L390 300 L0 300Z" fill={p.front} />
      </svg>
      <div class="landscape__ground" />
      {children}
    </div>
  );
}

export { isDarkSky, skyAt, hourOf };

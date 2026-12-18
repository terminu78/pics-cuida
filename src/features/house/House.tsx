import { useEffect, useRef, useState } from 'preact/hooks';
import type { Ref } from 'preact';
import type { CompanionId } from '../../types';
import { useStore } from '../../hooks/useStore';
import { getPeriod, useNow } from '../../hooks/useEnvironment';
import { HOME_SPOTS, HOUSE, ROOM_VIEW, clampPos, hasItem, homeLook, inWindow, onFloor, type Pos } from '../../data/house';
import { COMPANION_IDS, getCompanion } from '../../data/companions';
import { dayIndex } from '../../data/curiosities';
import { buyHomeItem, dropOutWindow, moveHomeItem, placeHomeItem } from '../../services/progress';
import { fallOut } from '../../services/sound';
import { Icon } from '../../components/Icon';
import { Companion } from '../pet/Companion';
import './house.css';

/* ---------- desenhos dos móveis (sala em viewBox 360×300) ---------- */
/** Parede da arte (sem a janela com cortinas), em coordenadas da sala 360×300. */
const WALL_PAINT = 'M-86.5 0 H446.8 V278 L357.9 222 H25.8 L-86.5 278 Z M158 52 V199 H345 V52 Z';
/** Móveis com nome masculino (para as falas: "o sofá", "a planta"). */
const MASC = new Set(['tapete', 'quadro', 'sofa']);
/** Meio da janela: para onde o objeto voa antes de cair lá fora. */
const WIN_MID: Pos = [251, 150];
const WALL: Record<string, string> = { creme: '#EFE6D2', salvia: '#CBD8C4', ceu: '#D3E3EC', listras: '#EFE6D2' };

function Bed({ v }: { v: string }) {
  if (v === 'cesta')
    return (
      <g>
        <path d="M62 236 Q60 262 74 266 L146 266 Q160 262 158 236Z" fill="#C9A66B" />
        <path d="M66 244 H154 M64 252 H156 M68 260 H152" stroke="#A8844A" stroke-width="2" />
        <ellipse cx="110" cy="236" rx="48" ry="8" fill="#B38E52" />
        <ellipse cx="110" cy="235" rx="40" ry="6" fill="#EAE5D9" />
      </g>
    );
  if (v === 'caminha')
    return (
      <g>
        <rect x="56" y="222" width="10" height="44" rx="3" fill="#8E6440" />
        <rect x="56" y="244" width="112" height="16" rx="4" fill="#A97C52" />
        <rect x="64" y="236" width="100" height="12" rx="6" fill="#F7F7F3" />
        <path d="M100 236 H164 V250 Q132 256 100 250Z" fill="#54758D" />
        <path d="M108 240 H160" stroke="#A9C6D5" stroke-width="2" />
        <rect x="70" y="230" width="26" height="10" rx="5" fill="#EAE5D9" />
        <rect x="60" y="260" width="6" height="8" fill="#8E6440" />
        <rect x="160" y="260" width="6" height="8" fill="#8E6440" />
      </g>
    );
  return (
    <g>
      <ellipse cx="110" cy="256" rx="46" ry="13" fill="#5E7D66" />
      <ellipse cx="110" cy="252" rx="42" ry="10" fill="#77917B" />
      <ellipse cx="100" cy="249" rx="22" ry="4" fill="#8FA893" opacity="0.7" />
    </g>
  );
}

function Rug({ v }: { v: string }) {
  if (v === 'redondo')
    return (
      <g>
        <ellipse cx="214" cy="262" rx="80" ry="20" fill="#A9C6D5" />
        <ellipse cx="214" cy="262" rx="62" ry="14" fill="none" stroke="#EAE5D9" stroke-width="3" />
        <ellipse cx="214" cy="262" rx="40" ry="8" fill="none" stroke="#54758D" stroke-width="2" opacity="0.6" />
      </g>
    );
  if (v === 'listrado')
    return (
      <g>
        <path d="M150 244 H282 L300 282 H132Z" fill="#EAE5D9" />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M${144 - i * 1.5} ${256 + i * 7} H${288 + i * 1.5}`} stroke={i % 2 ? '#77917B' : '#54758D'} stroke-width="3" />
        ))}
      </g>
    );
  return null;
}

function Picture({ v }: { v: string }) {
  if (v === 'nenhum') return null;
  return (
    <g>
      <rect x="212" y="50" width="68" height="52" rx="3" fill="#8E6440" />
      <rect x="218" y="56" width="56" height="40" fill={v === 'flor' ? '#F3EBDD' : '#DCE8EE'} />
      {v === 'montanha' ? (
        <>
          <path d="M218 96 L236 72 L246 82 L258 66 L274 96Z" fill="#77917B" />
          <path d="M254 71 L258 66 L262 71Z" fill="#F7F7F3" />
          <circle cx="264" cy="64" r="4" fill="#F3D27A" />
        </>
      ) : (
        <>
          <path d="M246 96 V78" stroke="#5E7D66" stroke-width="2" />
          <ellipse cx="240" cy="86" rx="5" ry="2.5" fill="#77917B" transform="rotate(-30 240 86)" />
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={246 + Math.cos((a * Math.PI) / 180) * 5} cy={72 + Math.sin((a * Math.PI) / 180) * 5} r="4" fill="#F2B8C6" />
          ))}
          <circle cx="246" cy="72" r="3" fill="#F3D27A" />
        </>
      )}
    </g>
  );
}

/** Corpo da luminária (o brilho noturno é desenhado à parte, por cima da sombra da noite). */
function Light({ v, night }: { v: string; night: boolean }) {
  if (v === 'abajur')
    return (
      <g>
        <rect x="34" y="166" width="4" height="40" fill="#8E6440" />
        <ellipse cx="36" cy="207" rx="12" ry="3" fill="#8E6440" />
        <path d="M22 168 L28 146 H44 L50 168Z" fill={night ? '#F6D58E' : '#EAD9A8'} />
      </g>
    );
  if (v === 'pendente')
    return (
      <g>
        <path d="M180 0 V52" stroke="#5F6B74" stroke-width="1.5" />
        <path d="M164 66 Q164 50 180 50 Q196 50 196 66Z" fill="#54758D" />
        <ellipse cx="180" cy="66" rx="6" ry="3" fill={night ? '#FFF1C2' : '#EAE5D9'} />
      </g>
    );
  return null;
}

function Plant({ v }: { v: string }) {
  if (v === 'nenhum') return null;
  const pot = <path d="M318 214 H350 L346 240 H322Z" fill="#C98B6B" />;
  if (v === 'costela')
    return (
      <g>
        <path d="M334 214 V176" stroke="#405E50" stroke-width="2" />
        {[
          [320, 180, -30],
          [348, 172, 30],
          [326, 196, -60],
          [344, 194, 50],
        ].map(([x, y, r], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
            <ellipse rx="14" ry="10" fill="#5E7D66" />
            <path d="M-8 -3 L-2 0 M-6 4 L0 1 M8 -3 L2 0 M6 4 L0 1" stroke="#EFE6D2" stroke-width="1.4" />
          </g>
        ))}
        {pot}
      </g>
    );
  return (
    <g>
      {[-60, -35, -12, 12, 35, 60].map((a, i) => (
        <path key={i} d="M334 214 q0 -26 0 -38" stroke="#77917B" stroke-width="5" stroke-linecap="round" fill="none" transform={`rotate(${a} 334 214)`} />
      ))}
      {pot}
    </g>
  );
}

/** Móveis desenhados pela autora (arte em public/house). x, y = centro da base no chão; w = largura. */
const ART: Record<string, { file: string; size: [number, number]; x: number; y: number; w: number }> = {
  'estante:livros': { file: 'estante', size: [310, 360], x: 316, y: 226, w: 74 },
  'sofa:azul': { file: 'sofa', size: [360, 273], x: 178, y: 226, w: 118 },
  'mesa:redonda': { file: 'mesa', size: [360, 331], x: 292, y: 290, w: 66 },
  'planta:samambaia': { file: 'planta', size: [320, 403], x: 258, y: 240, w: 52 },
};
/**
 * Alguns desenhos têm a base um pouco acima do ponto de apoio atual (que agora fica sempre no chão):
 * este ajuste desce o desenho até o ponto, para o móvel ficar onde o dedo soltou.
 */
const BASE_SHIFT: Record<string, number> = { sofa: 8, estante: 8, luz: 31, planta: 2 };
function Art({ slot, v }: { slot: string; v: string }) {
  const a = ART[`${slot}:${v}`];
  if (!a) return null;
  const h = (a.w * a.size[1]) / a.size[0];
  return <image href={`${import.meta.env.BASE_URL}house/${a.file}.webp`} x={a.x - a.w / 2} y={a.y - h} width={a.w} height={h} />;
}


/** Desenho de cada móvel do chão (coordenadas originais; o deslocamento vem de fora). */
function Piece({ slot, v, night }: { slot: string; v: string; night: boolean }) {
  const dy = slot === 'luz' && v === 'pendente' ? 0 : BASE_SHIFT[slot] ?? 0;
  return dy ? (
    <g transform={`translate(0 ${dy})`}>
      <PieceArt slot={slot} v={v} night={night} />
    </g>
  ) : (
    <PieceArt slot={slot} v={v} night={night} />
  );
}
function PieceArt({ slot, v, night }: { slot: string; v: string; night: boolean }) {
  switch (slot) {
    case 'cama':
      return <Bed v={v} />;
    case 'tapete':
      return <Rug v={v} />;
    case 'quadro':
      // desenhado em (246, 76); o ponto padrão agora fica na parede da esquerda, longe da janela
      return (
        <g transform="translate(-162 16)">
          <Picture v={v} />
        </g>
      );
    case 'luz':
      return <Light v={v} night={night} />;
    case 'planta':
      if (ART[`planta:${v}`]) return <Art slot={slot} v={v} />;
      // a planta foi desenhada no canto; o ponto padrão dela fica entre o sofá e a estante
      return (
        <g transform="translate(-76 0)">
          <Plant v={v} />
        </g>
      );
    default:
      return <Art slot={slot} v={v} />;
  }
}

const isEmpty = (slot: string, v: string) => slot === 'parede' || v === 'nenhum' || (slot === 'tapete' && v === 'nenhum');

interface RoomProps {
  look: Record<string, string>;
  pos: Record<string, Pos>;
  night: boolean;
  period: 'manha' | 'tarde' | 'noite';
  arranging?: boolean;
  selected?: string | null;
  onGrab?: (slot: string, e: PointerEvent) => void;
  svgRef?: Ref<SVGSVGElement>;
  /** Objeto caindo pela janela (só a animação; ele já saiu da casa). */
  falling?: Falling | null;
}
interface Falling {
  slot: string;
  v: string;
  at: Pos;
  key: number;
}

/** Ponto de apoio atual de um móvel (para o companheiro, a seleção e a ordem de desenho). */
function spotOf(slot: string, look: Record<string, string>, pos: Record<string, Pos>): Pos {
  const pendant = slot === 'luz' && look.luz === 'pendente';
  const d = clampPos(slot, pos[slot] ?? [0, 0], pendant);
  const s = HOME_SPOTS[slot];
  return pendant ? [180 + d[0], 66] : [s.x + d[0], s.y + d[1]];
}

function Room({ look, pos, night, period, arranging, selected, onGrab, svgRef, falling }: RoomProps) {
  const offset = (slot: string) => clampPos(slot, pos[slot] ?? [0, 0], slot === 'luz' && look.luz === 'pendente');
  const item = (slot: string) => {
    const v = look[slot];
    if (isEmpty(slot, v)) return null;
    const [dx, dy] = offset(slot);
    return (
      <g
        key={slot}
        transform={`translate(${dx} ${dy})`}
        class={arranging ? 'house__piece is-movable' : 'house__piece'}
        onPointerDown={arranging ? (e) => onGrab?.(slot, e as unknown as PointerEvent) : undefined}
      >
        <Piece slot={slot} v={v} night={night} />
      </g>
    );
  };
  // móveis de chão: quem está mais à frente (base mais baixa) é desenhado por último
  const floorOrder = Object.keys(HOME_SPOTS)
    .filter((k) => !HOME_SPOTS[k].flat && k !== 'quadro' && !(k === 'luz' && look.luz === 'pendente'))
    .sort((a, b) => spotOf(a, look, pos)[1] - spotOf(b, look, pos)[1]);
  const lamp = spotOf('luz', look, pos);
  const sel = selected && !isEmpty(selected, look[selected]) ? spotOf(selected, look, pos) : null;

  return (
    <svg ref={svgRef} class={`house__svg ${arranging ? 'is-arranging' : ''}`} viewBox={`${ROOM_VIEW.x} 0 ${ROOM_VIEW.w} ${ROOM_VIEW.h}`} aria-hidden="true">
      <defs>
        <radialGradient id="house-glow">
          <stop offset="0" stop-color="#FFE7A8" stop-opacity="0.55" />
          <stop offset="1" stop-color="#FFE7A8" stop-opacity="0" />
        </radialGradient>
        <pattern id="house-stripes" width="24" height="10" patternUnits="userSpaceOnUse">
          <rect width="10" height="10" fill="#E2D5B8" />
        </pattern>
      </defs>
      {/* sala desenhada pela autora, inteira (16:9); no celular ela desliza para os lados */}
      <image href={`${import.meta.env.BASE_URL}house/${period === 'manha' ? 'sala' : `sala-${period}`}.webp`} x={ROOM_VIEW.x} width={ROOM_VIEW.w} height={ROOM_VIEW.h} />
      {/* tinta da parede comprada: pinta a parede, mas não a janela nem as cortinas */}
      {(look.parede === 'salvia' || look.parede === 'ceu') && <path d={WALL_PAINT} fill-rule="evenodd" fill={WALL[look.parede]} style="mix-blend-mode:multiply" />}
      {look.parede === 'listras' && <path d={WALL_PAINT} fill-rule="evenodd" fill="url(#house-stripes)" opacity="0.5" />}
      {item('quadro')}
      {item('tapete')}
      {floorOrder.map(item)}
      {night && <rect x={ROOM_VIEW.x} width={ROOM_VIEW.w} height="300" fill="#14202c" opacity="0.22" pointer-events="none" />}
      {/* a luz vem depois da sombra da noite, para o brilho aparecer */}
      {night && look.luz === 'abajur' && <circle cx={lamp[0]} cy={lamp[1] - 47} r="60" fill="url(#house-glow)" pointer-events="none" />}
      {look.luz === 'pendente' && (
        <>
          {night && <circle cx={lamp[0]} cy="70" r="80" fill="url(#house-glow)" pointer-events="none" />}
          {item('luz')}
        </>
      )}
      {falling && (
        <g
          key={falling.key}
          class="house__fall"
          style={{ '--fx': `${WIN_MID[0] - falling.at[0]}px`, '--fy': `${WIN_MID[1] - falling.at[1]}px` }}
          pointer-events="none"
        >
          <g transform={`translate(${falling.at[0] - HOME_SPOTS[falling.slot].x} ${falling.at[1] - HOME_SPOTS[falling.slot].y})`}>
            {falling.slot === 'quadro' ? (
              <g transform="translate(-162 16)">
                <Picture v={falling.v} />
              </g>
            ) : (
              <Piece slot={falling.slot} v={falling.v} night={night} />
            )}
          </g>
        </g>
      )}
      {arranging && sel && (
        <ellipse class="house__sel" cx={sel[0]} cy={sel[1]} rx="30" ry="9" fill="none" stroke="#F2C14E" stroke-width="3" stroke-dasharray="5 4" pointer-events="none" />
      )}
    </svg>
  );
}

/* ---------- tela de Minha casa ---------- */
/** Espaço que cada móvel ocupa no chão (raio, em unidades da sala). */
const BLOCK: Record<string, number> = { cama: 46, sofa: 58, estante: 40, planta: 22, mesa: 34, luz: 16 };
/**
 * Lugar livre no chão para a visita: longe dos móveis e do seu companheiro, mas perto dele,
 * e de preferência na parte da sala que aparece primeiro no celular.
 */
function freeSpot(pet: Pos, look: Record<string, string>, pos: Record<string, Pos>): Pos {
  const blocks: [number, number, number][] = [[pet[0], pet[1], 40]];
  for (const k of Object.keys(BLOCK)) {
    if (isEmpty(k, look[k]) || (k === 'luz' && look.luz === 'pendente')) continue;
    const [x, y] = spotOf(k, look, pos);
    blocks.push([x, y, BLOCK[k]]);
  }
  let best: Pos = [pet[0] + 80, pet[1]];
  let bestScore = -Infinity;
  for (let y = 246; y <= 292; y += 8) {
    for (let x = 120; x <= 330; x += 10) {
      const clear = Math.min(...blocks.map(([bx, by, r]) => Math.hypot(x - bx, (y - by) * 2) - r));
      const score = Math.min(clear, 30) * 4 - Math.hypot(x - pet[0], y - pet[1]) * 0.5;
      if (score > bestScore) (bestScore = score), (best = [x, y]);
    }
  }
  return best;
}

/** Posição de um companheiro na sala: sempre no chão, nunca na parede. */
const pct = (x: number, y: number) => {
  const [fx, fy] = onFloor(x, y, 30);
  return { left: `${((fx - ROOM_VIEW.x) / ROOM_VIEW.w) * 100}%`, bottom: `${((300 - fy) / 300) * 100}%` };
};

export function House({ onClose }: { onClose: () => void }) {
  const s = useStore();
  const now = useNow();
  const period = getPeriod(now, s.nightStart);
  const night = period === 'noite';
  const [panel, setPanel] = useState<'decorar' | 'arrumar'>('decorar');
  const [tab, setTab] = useState(HOUSE[0].id);
  const [preview, setPreview] = useState<string | null>(null);
  const look = { ...homeLook(s.home), ...(preview ? { [tab]: preview } : {}) };

  // arrumar: posição em arraste fica só na tela; ao soltar, é salva
  const [selected, setSelected] = useState<string | null>(null);
  const [drag, setDrag] = useState<{ slot: string; d: Pos } | null>(null);
  const pos = drag ? { ...s.homePos, [drag.slot]: drag.d } : s.homePos;
  const svg = useRef<SVGSVGElement>(null);
  const grab = useRef<{ slot: string; x: number; y: number; d: Pos; last?: Pos } | null>(null);
  const [note, setNote] = useState('');
  const placed = Object.keys(HOME_SPOTS).filter((k) => !isEmpty(k, look[k]));

  const toSvg = (e: PointerEvent): Pos | null => {
    const m = svg.current?.getScreenCTM();
    if (!m) return null;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return [pt.x, pt.y];
  };
  const pendant = (slot: string) => slot === 'luz' && look.luz === 'pendente';
  const onGrab = (slot: string, e: PointerEvent) => {
    const at = toSvg(e);
    if (!at) return;
    e.preventDefault();
    setSelected(slot);
    const d = clampPos(slot, s.homePos[slot] ?? [0, 0], pendant(slot));
    grab.current = { slot, x: at[0], y: at[1], d };
    svg.current?.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    const pn = pan.current;
    if (pn && !grab.current) {
      const dx = e.clientX - pn.x;
      if (!pn.moved && Math.abs(dx) < 8) return;
      if (!pn.moved) box.current?.setPointerCapture?.(e.pointerId);
      pn.moved = true;
      setPan(pn.start - dx);
      return;
    }
    const g = grab.current;
    if (!g) return;
    const at = toSvg(e);
    if (!at) return;
    g.last = [HOME_SPOTS[g.slot].x + g.d[0] + at[0] - g.x, HOME_SPOTS[g.slot].y + g.d[1] + at[1] - g.y];
    setDrag({ slot: g.slot, d: clampPos(g.slot, [g.d[0] + at[0] - g.x, g.d[1] + at[1] - g.y], pendant(g.slot)) });
  };
  /** Solto na janela: cai lá fora e sai da casa (volta com "Usar" em Decorar). */
  const [falling, setFalling] = useState<Falling | null>(null);
  // o companheiro reage quando algo cai pela janela
  const [petSay, setPetSay] = useState<{ text: string; n: number } | undefined>(undefined);
  const sayTimer = useRef(0);
  useEffect(() => () => clearTimeout(sayTimer.current), []);
  const react = (text: string) => {
    setPetSay((x) => ({ text, n: (x?.n ?? 0) + 1 }));
    clearTimeout(sayTimer.current);
    sayTimer.current = window.setTimeout(() => setPetSay(undefined), 3500);
  };
  const fallTimer = useRef(0);
  useEffect(() => () => clearTimeout(fallTimer.current), []);
  const fall = (slot: string, at: Pos) => {
    const name = HOUSE.find((x) => x.id === slot)?.name ?? 'O móvel';
    const v = look[slot];
    const out = dropOutWindow(slot);
    if (out) {
      fallOut();
      const it = `${MASC.has(slot) ? 'o' : 'a'} ${name.toLowerCase()}`;
      const lines = [`Eita! Lá se foi ${it}! 😅`, `Ops! ${it[0].toUpperCase() + it.slice(1)} foi passear lá fora!`, `Pode deixar, depois a gente busca ${it}.`];
      setTimeout(() => react(lines[Math.floor(Math.random() * lines.length)]), 500);
      setFalling({ slot, v, at, key: Date.now() });
      clearTimeout(fallTimer.current);
      fallTimer.current = window.setTimeout(() => setFalling(null), 1300);
    }
    setNote(out ? `Ops! ${name} caiu pela janela. Para trazer de volta, vá em Decorar e toque em Usar.` : `${name} não passa pela janela e voltou para o lugar.`);
    if (out) setSelected(placed.find((k) => k !== slot) ?? null);
  };
  const dropAt = (slot: string, x: number, y: number) => {
    if (!pendant(slot) && inWindow(x, y)) return fall(slot, [x, y]);
    setNote('');
    const spot = HOME_SPOTS[slot];
    moveHomeItem(slot, pendant(slot) ? [x - 180, 0] : [x - spot.x, y - spot.y]);
  };

  // toque fora de um móvel: arrastar para o lado desliza a sala; um toque leva o móvel escolhido até ali
  const tap = useRef<{ x: number; y: number } | null>(null);
  const pan = useRef<{ x: number; start: number; moved: boolean } | null>(null);
  const onDown = (e: PointerEvent) => {
    if (grab.current) return;
    tap.current = panel === 'arrumar' ? { x: e.clientX, y: e.clientY } : null;
    pan.current = { x: e.clientX, start: panX.current, moved: false };
  };
  const onUp = (e: PointerEvent) => {
    const g = grab.current;
    if (g && drag) {
      if (g.last && !pendant(g.slot) && inWindow(g.last[0], g.last[1])) fall(g.slot, g.last);
      else (moveHomeItem(drag.slot, drag.d), setNote(''));
    }
    const t = tap.current;
    const moved = pan.current?.moved;
    tap.current = null;
    pan.current = null;
    if (t && selected && !g && !moved && Math.hypot(e.clientX - t.x, e.clientY - t.y) < 12) {
      const at = toSvg(e);
      if (at) dropAt(selected, at[0], at[1]);
    }
    grab.current = null;
    setDrag(null);
  };
  const onCancel = () => {
    tap.current = null;
    pan.current = null;
    grab.current = null;
    setDrag(null);
  };

  // a sala tem a altura da paisagem do Início e a largura da arte; no celular ela desliza
  const view = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const panX = useRef(0);
  const [w, setW] = useState<number>(ROOM_VIEW.w);
  const [maxPan, setMaxPan] = useState(0);
  const [panAt, setPanAt] = useState(0); // só para ligar e desligar as setas
  const setPan = (x: number) => {
    const max = Math.max(0, (box.current?.offsetWidth ?? 0) - (view.current?.clientWidth ?? 0));
    panX.current = Math.round(Math.min(max, Math.max(0, x)));
    if (box.current) box.current.style.transform = `translateX(${-panX.current}px)`;
    setPanAt(panX.current);
  };
  useEffect(() => {
    const v = view.current;
    const el = box.current;
    if (!v || !el) return;
    let first = true;
    const ro = new ResizeObserver(() => {
      const rw = el.offsetWidth;
      setW(rw);
      setMaxPan(Math.max(0, rw - v.clientWidth));
      // começa olhando para o meio da parede do fundo (sofá e janela)
      if (first && rw) {
        first = false;
        setPan(((200 - ROOM_VIEW.x) / ROOM_VIEW.w) * rw - v.clientWidth / 2);
      } else setPan(panX.current);
    });
    ro.observe(v);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const u = w / ROOM_VIEW.w;
  const step = () => (view.current?.clientWidth ?? 300) * 0.6;

  // visitas: de dia, um amigo diferente por dia (dá para chamar outro);
  // à noite os bichinhos voltam para casa e quem aparece é quem só sai de noite (a Noa)
  const friends = COMPANION_IDS.filter((c) => c !== s.companion && !!getCompanion(c).nightOnly === night);
  const [visit, setVisit] = useState(dayIndex(now));
  const guest: CompanionId | null = friends.length ? friends[visit % friends.length] : null;
  const guestInfo = guest ? getCompanion(guest) : null;
  const [hello, setHello] = useState(1);
  // a fala da visita aparece embaixo da sala (o balão ficaria cortado na borda)
  const hi = guestInfo?.nightOnly ? 'Oi. Passei aqui rapidinho.' : 'Oi! Vim te visitar.';
  const greet = guestInfo ? `${guestInfo.name}: "${hello === 1 ? hi : guestInfo.lines[hello % guestInfo.lines.length]}"` : '';

  const slot = HOUSE.find((x) => x.id === tab)!;
  const rug = spotOf('tapete', look, pos);
  const bed = spotOf('cama', look, pos);
  // acordado fica no tapete (com a visita ao lado); à noite dorme na cama
  const petPt: Pos = night ? [bed[0], bed[1] - 8] : [rug[0] - 34, rug[1] + 4];
  const petAt = pct(petPt[0], petPt[1]);
  const guestAt = (() => {
    const [x, y] = freeSpot(petPt, look, pos);
    return pct(x, y);
  })();

  return (
    <div class="checkin house">
      <header class="mission__top">
        <button type="button" class="icon-btn" onClick={onClose} aria-label="Sair de Minha casa">
          <Icon name="back" />
        </button>
        <span class="small muted">Minha casa</span>
        <span class="coins coins--sm">
          <Icon name="coin" size={18} /> <strong>{s.coins}</strong>
        </span>
      </header>

      <div class="house__view" ref={view}>
        <div
          class={`house__room ${panel === 'arrumar' ? 'is-arranging' : ''}`}
          ref={box}
          onPointerDown={onDown as never}
          onPointerMove={onMove as never}
          onPointerUp={onUp as never}
          onPointerCancel={onCancel}
        >
          <Room svgRef={svg} look={look} pos={pos} night={night} period={period} arranging={panel === 'arrumar'} selected={selected} onGrab={onGrab} falling={falling} />
          <div class={`house__pet ${panel === 'arrumar' && !petSay ? 'is-ghost' : ''}`} style={petAt}>
            <Companion id={s.companion as CompanionId} height={Math.round(84 * u)} flip={!night} mode={night ? 'sleep' : 'idle'} wear={s.wearing} say={petSay} />
          </div>
          {guest && (
            <div key={guest} class={`house__pet house__guest ${panel === 'arrumar' ? 'is-ghost' : ''}`} style={guestAt}>
              <Companion id={guest} height={Math.round(74 * u)} talk={false} onTap={() => setHello((n) => n + 1)} />
            </div>
          )}
        </div>
        {maxPan > 0 && (
          <>
            <button type="button" class="house__pan house__pan--l" aria-label="Ver o lado esquerdo da sala" disabled={panAt <= 0} onClick={() => setPan(panX.current - step())}>
              <Icon name="back" />
            </button>
            <button type="button" class="house__pan house__pan--r" aria-label="Ver o lado direito da sala" disabled={panAt >= maxPan} onClick={() => setPan(panX.current + step())}>
              <span class="rot-180">
                <Icon name="back" />
              </span>
            </button>
          </>
        )}
      </div>

      <p class="small muted center" aria-live="polite">
        {guestInfo ? greet : night ? 'Os amigos já voltaram para casa. Amanhã tem mais visita!' : 'Hoje ninguém veio visitar. Amanhã tem mais!'}{' '}
        {friends.length > 1 && (
          <button type="button" class="link-btn" onClick={() => (setVisit((v) => v + 1), setHello(1))}>
            Chamar outro amigo
          </button>
        )}
      </p>

      <section class="house__panel">
        <div class="segmented" role="radiogroup" aria-label="O que fazer na casa">
          {(
            [
              ['decorar', 'Decorar'],
              ['arrumar', 'Arrumar móveis'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={panel === id}
              class={panel === id ? 'is-on' : ''}
              onClick={() => (setPanel(id), setPreview(null), id === 'arrumar' && setSelected((x) => (x && placed.includes(x) ? x : placed[0] ?? null)))}
            >
              {label}
            </button>
          ))}
        </div>

        {panel === 'arrumar' && note && (
          <p class="house__note" role="status">
            {note}
          </p>
        )}
        {panel === 'arrumar' ? (
          placed.length === 0 ? (
            <p class="small muted">Ainda não há móveis para mudar de lugar. Compre algum em "Decorar".</p>
          ) : (
            <>
              <p class="house__how" aria-live="polite">
                {selected ? (
                  <>
                    <strong>1.</strong> Escolhido: <strong>{HOUSE.find((x) => x.id === selected)?.name}</strong>. <strong>2.</strong> Toque na casa onde ele deve ficar, ou arraste.
                  </>
                ) : (
                  <>Toque num móvel para escolher.</>
                )}
              </p>
              <div class="house__picks" role="radiogroup" aria-label="Móvel para mudar de lugar">
                {placed.map((k) => (
                  <button key={k} type="button" role="radio" aria-checked={selected === k} class={`filter ${selected === k ? 'is-on' : ''}`} onClick={() => setSelected(k)}>
                    {HOUSE.find((x) => x.id === k)?.name}
                  </button>
                ))}
              </div>
              {selected && (
                <button type="button" class="btn btn--sm btn--ghost" onClick={() => moveHomeItem(selected, [0, 0])}>
                  Voltar {HOUSE.find((x) => x.id === selected)?.name} ao lugar original
                </button>
              )}
            </>
          )
        ) : (
          <>
            <div class="chips-scroll" role="tablist" aria-label="Lugares da casa">
              {HOUSE.map((x) => (
                <button
                  key={x.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === x.id}
                  class={`filter ${tab === x.id ? 'is-on' : ''}`}
                  onClick={() => (setTab(x.id), setPreview(null))}
                >
                  {x.name}
                </button>
              ))}
            </div>
            <div class="house__opts">
              {slot.options.map((o) => {
                const mine = hasItem(s.homeOwned, slot.id, o.id);
                const using = homeLook(s.home)[slot.id] === o.id;
                const looking = preview === o.id;
                return (
                  <div key={o.id} class={`card house__opt ${using ? 'is-on' : ''} ${looking ? 'is-preview' : ''}`}>
                    <strong>{o.name}</strong>
                    {using ? (
                      <span class="small muted">
                        <Icon name="check" size={16} /> Na casa
                      </span>
                    ) : mine ? (
                      <button type="button" class="btn btn--sm" onClick={() => (placeHomeItem(slot.id, o.id), setPreview(null))}>
                        Usar
                      </button>
                    ) : looking ? (
                      s.coins >= o.price ? (
                        <button type="button" class="btn btn--sm" onClick={() => buyHomeItem(slot.id, o.id) && setPreview(null)}>
                          Comprar por {o.price}
                        </button>
                      ) : (
                        <span class="small muted">
                          <Icon name="coin" size={16} /> {o.price} · faltam {o.price - s.coins}
                        </span>
                      )
                    ) : (
                      <button type="button" class="btn btn--sm btn--ghost" onClick={() => setPreview(o.id)}>
                        Ver na casa · {o.price}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            <p class="small muted">Toque em "Ver na casa" para experimentar antes de comprar. O que você compra fica para sempre.</p>
          </>
        )}
        <p class="small muted house__soon">Em breve: amigos e família também vão poder visitar a sua casa.</p>
      </section>
    </div>
  );
}

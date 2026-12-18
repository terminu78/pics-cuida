/**
 * Casinha do companheiro: cada lugar da sala tem opções de móveis (desenhadas em SVG no app).
 * Preço 0 = já vem com a casa. Comprado uma vez, fica para sempre.
 */
export interface HouseOption {
  id: string;
  name: string;
  price: number;
}
export interface HouseSlot {
  id: string;
  name: string;
  /** Opção usada quando nada foi escolhido. */
  base: string;
  options: HouseOption[];
}

export const HOUSE: HouseSlot[] = [
  {
    id: 'parede',
    name: 'Parede',
    base: 'creme',
    options: [
      { id: 'creme', name: 'Creme', price: 0 },
      { id: 'salvia', name: 'Verde-sálvia', price: 20 },
      { id: 'ceu', name: 'Azul-céu', price: 20 },
      { id: 'listras', name: 'Papel listrado', price: 35 },
    ],
  },
  {
    id: 'cama',
    name: 'Cama',
    base: 'almofada',
    options: [
      { id: 'almofada', name: 'Almofada', price: 0 },
      { id: 'cesta', name: 'Cestinha', price: 30 },
      { id: 'caminha', name: 'Caminha com manta', price: 50 },
    ],
  },
  {
    id: 'tapete',
    name: 'Tapete',
    base: 'nenhum',
    options: [
      { id: 'nenhum', name: 'Sem tapete', price: 0 },
      { id: 'redondo', name: 'Tapete redondo', price: 25 },
      { id: 'listrado', name: 'Tapete listrado', price: 30 },
    ],
  },
  {
    id: 'quadro',
    name: 'Quadro',
    base: 'nenhum',
    options: [
      { id: 'nenhum', name: 'Sem quadro', price: 0 },
      { id: 'montanha', name: 'Quadro de montanha', price: 25 },
      { id: 'flor', name: 'Quadro de flor', price: 25 },
    ],
  },
  {
    id: 'luz',
    name: 'Luminária',
    base: 'nenhum',
    options: [
      { id: 'nenhum', name: 'Sem luminária', price: 0 },
      { id: 'abajur', name: 'Abajur', price: 30 },
      { id: 'pendente', name: 'Luminária pendente', price: 35 },
    ],
  },
  {
    id: 'planta',
    name: 'Planta',
    base: 'nenhum',
    options: [
      { id: 'nenhum', name: 'Sem planta', price: 0 },
      { id: 'samambaia', name: 'Planta no vaso', price: 20 },
      { id: 'costela', name: 'Costela-de-adão', price: 30 },
    ],
  },
  {
    id: 'estante',
    name: 'Estante',
    base: 'nenhum',
    options: [
      { id: 'nenhum', name: 'Sem estante', price: 0 },
      { id: 'livros', name: 'Estante de livros', price: 45 },
    ],
  },
  {
    id: 'sofa',
    name: 'Sofá',
    base: 'nenhum',
    options: [
      { id: 'nenhum', name: 'Sem sofá', price: 0 },
      { id: 'azul', name: 'Sofá azul com almofadas', price: 60 },
    ],
  },
  {
    id: 'mesa',
    name: 'Mesinha',
    base: 'nenhum',
    options: [
      { id: 'nenhum', name: 'Sem mesinha', price: 0 },
      { id: 'redonda', name: 'Mesinha com chá e suculenta', price: 35 },
    ],
  },
];

export const houseKey = (slot: string, opt: string) => `${slot}:${opt}`;
/** Itens que podem ser comprados (os de preço 0 já vêm com a casa). */
export const HOUSE_IDS = HOUSE.flatMap((s) => s.options.filter((o) => o.price > 0).map((o) => houseKey(s.id, o.id)));

export const houseOption = (slot: string, opt: string) => HOUSE.find((s) => s.id === slot)?.options.find((o) => o.id === opt);
export const hasItem = (owned: string[], slot: string, opt: string) => (houseOption(slot, opt)?.price ?? 1) === 0 || owned.includes(houseKey(slot, opt));

/** Valida a decoração salva: só lugares conhecidos e opções grátis ou compradas. */
export function cleanHome(raw: unknown, owned: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const slot of HOUSE) {
    const v = (raw as Record<string, unknown>)[slot.id];
    if (typeof v === 'string' && houseOption(slot.id, v) && hasItem(owned, slot.id, v)) out[slot.id] = v;
  }
  return out;
}

/** Decoração atual (com as opções padrão nos lugares vazios). */
export const homeLook = (home: Record<string, string>) => Object.fromEntries(HOUSE.map((s) => [s.id, home[s.id] ?? s.base]));

/**
 * Minha casa: onde cada móvel fica. `x, y` = ponto de apoio padrão (base no chão ou centro na parede);
 * a pessoa move o móvel e guardamos só o deslocamento, sempre num lugar que faz sentido:
 * móveis de chão só no chão, quadro só na parede (fora da janela) e luminária pendente só no teto.
 *
 * Coordenadas: a arte da sala (1344×756) na escala 300/756. O trecho 0–360 é o mesmo de antes,
 * então posições antigas continuam valendo; a sala inteira vai de -86.5 a 446.8 (desliza no celular).
 */
export interface HomeSpot {
  x: number;
  y: number;
  /** Fica rente ao chão (desenhado antes de tudo, como o tapete). */
  flat?: boolean;
  /** Vai na parede (quadro). */
  wall?: boolean;
}
export const HOME_SPOTS: Record<string, HomeSpot> = {
  tapete: { x: 214, y: 262, flat: true },
  cama: { x: 110, y: 266 },
  sofa: { x: 178, y: 234 },
  estante: { x: 316, y: 234 },
  planta: { x: 258, y: 242 },
  mesa: { x: 292, y: 290 },
  luz: { x: 36, y: 238 },
  quadro: { x: 84, y: 92, wall: true },
};

/** Sala inteira (viewBox) e partes da arte, nas coordenadas acima. */
export const ROOM_VIEW = { x: -86.5, w: 533.3, h: 300 } as const;
/** Janela com cortinas: nada fica ali (o que for solto nela cai para fora). */
export const WINDOW: [x0: number, x1: number, y0: number, y1: number] = [158, 345, 52, 199];
const FLOOR_TOP = 232;
const FLOOR_BOTTOM = 298;
const PIC = { w: 34, h: 26 }; // metade do quadro

/** Limites do chão numa altura `y` (as paredes laterais entram em diagonal até y 278). */
export function floorX(y: number): [number, number] {
  const t = Math.min(1, Math.max(0, (y - 222) / 56));
  return [25.8 - t * 112.3, 357.9 + t * 88.9];
}
/** Ponto dentro do chão, com uma margem para não encostar nas paredes. */
export function onFloor(x: number, y: number, margin = 14): Pos {
  const yy = clamp(y, FLOOR_TOP, FLOOR_BOTTOM);
  const [l, r] = floorX(yy);
  return [clamp(x, l + margin, r - margin), yy];
}
/** O ponto caiu na janela? */
export const inWindow = (x: number, y: number) => x > WINDOW[0] + 6 && x < WINDOW[1] - 6 && y > WINDOW[2] + 4 && y < WINDOW[3] - 3;

export type Pos = [number, number];
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Ponto absoluto permitido para um móvel. */
export function placeAt(slot: string, x: number, y: number, pendant = false): Pos {
  const s = HOME_SPOTS[slot];
  if (pendant) return [clamp(x, -60, 420), 0];
  if (s?.wall) {
    let px = clamp(x, -64, 404);
    const py = clamp(y, 44, 190);
    // o quadro não cobre a janela: vai para o lado livre mais perto
    if (px + PIC.w > WINDOW[0] && px - PIC.w < WINDOW[1] && py + PIC.h > WINDOW[2] && py - PIC.h < WINDOW[3]) {
      px = px < (WINDOW[0] + WINDOW[1]) / 2 ? WINDOW[0] - PIC.w : WINDOW[1] + PIC.w;
    }
    return [Math.round(px), Math.round(py)];
  }
  const [fx, fy] = onFloor(x, y);
  return [Math.round(fx), Math.round(fy)];
}

export function clampPos(slot: string, d: Pos, pendant = false): Pos {
  const s = HOME_SPOTS[slot];
  if (!s) return [0, 0];
  const bx = pendant ? 180 : s.x;
  const by = pendant ? 0 : s.y;
  const [x, y] = placeAt(slot, bx + d[0], by + d[1], pendant);
  return [x - bx, pendant ? 0 : y - by];
}

/** Valida posições salvas: só móveis conhecidos, números finitos e dentro da área. */
export function cleanHomePos(raw: unknown): Record<string, Pos> {
  const out: Record<string, Pos> = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const slot of Object.keys(HOME_SPOTS)) {
    const v = (raw as Record<string, unknown>)[slot];
    if (Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === 'number' && Number.isFinite(n))) {
      out[slot] = clampPos(slot, v as Pos, false);
    }
  }
  return out;
}

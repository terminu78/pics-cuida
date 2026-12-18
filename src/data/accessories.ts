import type { AppState, CompanionId, Pose } from '../types';
import anchors from './accessoryAnchors.json';

/**
 * Acessórios (arte autoral, peça solta). Cada um tem um lugar no corpo; a posição em cada
 * companheiro e pose vem de accessoryAnchors.json: [x, y, largura, giro], em frações da pose.
 */
export type Slot = 'head' | 'neck';
type AnchorKey = 'head' | 'flower' | 'neck';

export interface Accessory {
  id: string;
  name: string;
  slot: Slot;
  anchor: AnchorKey;
  price: number;
  /** Tamanho natural do arquivo (px) e o ponto do desenho que vai na âncora (frações). */
  size: [number, number];
  origin: [number, number];
  /** Desenho próprio para vestir (o da loja vira só ícone). */
  worn?: { file: string; size: [number, number]; origin: [number, number] };
}

export const ACCESSORIES: Accessory[] = [
  { id: 'flor', name: 'Flor no cabelo', slot: 'head', anchor: 'flower', price: 30, size: [320, 264], origin: [0.55, 0.45] },
  {
    id: 'cachecol',
    name: 'Cachecol listrado',
    slot: 'neck',
    anchor: 'neck',
    price: 50,
    size: [320, 311],
    origin: [0.6, 0.22],
    // só a frente do cachecol, centrada no pescoço
    worn: { file: 'cachecol-vestir', size: [320, 292], origin: [0.55, 0.3] },
  },
  { id: 'chapeu', name: 'Chapéu de palha', slot: 'head', anchor: 'head', price: 80, size: [320, 169], origin: [0.5, 0.75] },
];
export const ACCESSORY_IDS = ACCESSORIES.map((a) => a.id);
export const getAccessory = (id: string) => ACCESSORIES.find((a) => a.id === id);
export const accessoryUrl = (file: string) => `${import.meta.env.BASE_URL}accessories/${file}.webp`;
/** Arquivo, tamanho e ponto de ancoragem usados quando o companheiro veste o item. */
export const wornArt = (a: Accessory) => a.worn ?? { file: a.id, size: a.size, origin: a.origin };

type Anchor = [number, number, number, number];
const A = anchors as unknown as Record<string, Record<string, Partial<Record<AnchorKey, Anchor>>>>;
/** Âncora do acessório nesta pose; undefined = não aparece (ex.: cachecol deitado). */
export function anchorFor(c: CompanionId, pose: Pose, a: Accessory): Anchor | undefined {
  return A[c]?.[pose === 'piscar' ? 'parado' : pose]?.[a.anchor];
}

/** Só acessórios comprados, no máximo um por lugar do corpo. */
export function cleanWearing(list: string[], owned: string[]): string[] {
  const out: string[] = [];
  for (const id of list) {
    const a = getAccessory(id);
    if (!a || !owned.includes(id) || out.some((o) => getAccessory(o)!.slot === a.slot)) continue;
    out.push(id);
  }
  return out;
}

/** Moedas: ganhas com cuidado, nunca perdidas por ausência. */
export const COINS = { task: 3, mission: 5, water: 2, level: 20, game: 3 } as const;
/** Partidas de minijogo que dão moedas por dia (depois, joga-se pela diversão). */
export const GAME_REWARDS_PER_DAY = 3;

export const canBuy = (s: AppState, a: Accessory) => !s.owned.includes(a.id) && s.coins >= a.price;

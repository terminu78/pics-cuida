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
      { id: 'samambaia', name: 'Samambaia', price: 20 },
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

import type { Ambience, AppState, FloorId, CompanionId, SceneId, ThemePref } from '../types';
import { SCENES } from '../data/scenes';
import { ACCESSORY_IDS, cleanWearing } from '../data/accessories';
import { HOUSE_IDS, cleanHome, cleanHomePos } from '../data/house';
import { levelOf } from '../data/activities';
import { COMPANION_IDS, isUnlocked } from '../data/companions';
import { FOOD_TIPS } from '../data/vovo';
import { DIARY_KEY } from './diary';

const FOOD_TIP_IDS = FOOD_TIPS.map((t) => t.id);

/**
 * Persistência local. Nada sai do aparelho.
 * Tudo que é lido do armazenamento é validado campo a campo: um dado corrompido
 * ou editado à mão volta para o padrão em vez de quebrar o app.
 */
const KEY = 'pics-cuida:v1';

export const todayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const defaultState = (): AppState => ({
  v: 1,
  companion: null,
  name: '',
  theme: 'auto',
  reduceMotion: false,
  sound: true,
  nightStart: 19,
  xp: 0,
  day: todayKey(),
  doneToday: [],
  badges: [],
  missionsToday: [],
  missionsTotal: 0,
  suggested: null,
  seen: [],
  largeText: false,
  plantWater: 0,
  wateredDay: '',
  vovoDay: '',
  vovoSeen: [],
  scene: 'montanha',
  coins: 0,
  bestLevel: 1,
  owned: [],
  wearing: [],
  soundBell: true,
  soundWin: true,
  soundVoice: true,
  ambience: 'passaros',
  reminders: false,
  remindEvery: 45,
  cfgV: 2,
  floor: 'grama',
  tour: 0,
  homeOwned: [],
  home: {},
  homePos: {},
  gamesToday: 0,
});

const isInt = (n: unknown, min: number, max: number): n is number =>
  typeof n === 'number' && Number.isInteger(n) && n >= min && n <= max;

/** Lista de textos curtos, com limite de itens (dados inválidos são descartados). */
const strList = (v: unknown, max: number): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && x.length < 40).slice(0, max) : [];

export function sanitize(raw: unknown): AppState {
  const d = defaultState();
  if (!raw || typeof raw !== 'object') return d;
  const r = raw as Record<string, unknown>;
  const owned = strList(r.owned, 50).filter((x) => ACCESSORY_IDS.includes(x));
  const xp = isInt(r.xp, 0, 10_000_000) ? r.xp : 0;
  const newCfg = isInt(r.cfgV, 2, 100);
  return {
    v: 1,
    // quem ainda está bloqueado (ex.: a Noa antes das 10 missões) não pode ser o companheiro
    companion:
      COMPANION_IDS.includes(r.companion as CompanionId) && isUnlocked(r.companion as CompanionId, isInt(r.missionsTotal, 0, 10_000_000) ? r.missionsTotal : 0)
        ? (r.companion as CompanionId)
        : null,
    name: typeof r.name === 'string' ? r.name.slice(0, 30) : d.name,
    theme: (['auto', 'light', 'dark'] as ThemePref[]).includes(r.theme as ThemePref) ? (r.theme as ThemePref) : d.theme,
    reduceMotion: typeof r.reduceMotion === 'boolean' ? r.reduceMotion : d.reduceMotion,
    // até a versão 2 os sons vinham desligados: liga uma vez (som, voz e natureza)
    sound: typeof r.sound === 'boolean' && newCfg ? r.sound : d.sound,
    nightStart: isInt(r.nightStart, 16, 23) ? r.nightStart : d.nightStart,
    xp,
    day: typeof r.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.day) ? r.day : d.day,
    doneToday: Array.isArray(r.doneToday)
      ? r.doneToday.filter((x): x is string => typeof x === 'string' && x.length < 40).slice(0, 50)
      : [],
    badges: strList(r.badges, 200),
    missionsToday: strList(r.missionsToday, 100),
    missionsTotal: isInt(r.missionsTotal, 0, 10_000_000) ? r.missionsTotal : 0,
    suggested: typeof r.suggested === 'string' && r.suggested.length < 40 ? r.suggested : null,
    seen: strList(r.seen, 100),
    largeText: typeof r.largeText === 'boolean' ? r.largeText : false,
    plantWater: isInt(r.plantWater, 0, 100_000) ? r.plantWater : 0,
    coins: isInt(r.coins, 0, 10_000_000) ? r.coins : 0,
    // quem já tinha XP antes das moedas não recebe bônus retroativo de uma vez
    bestLevel: isInt(r.bestLevel, 1, 1_000_000) ? Math.max(r.bestLevel, 1) : levelOf(xp),
    owned,
    wearing: cleanWearing(strList(r.wearing, 10), owned),
    soundBell: typeof r.soundBell === 'boolean' ? r.soundBell : d.soundBell,
    soundWin: typeof r.soundWin === 'boolean' ? r.soundWin : d.soundWin,
    soundVoice: typeof r.soundVoice === 'boolean' && newCfg ? r.soundVoice : d.soundVoice,
    ambience: newCfg && (['off', 'vento', 'chuva', 'passaros'] as Ambience[]).includes(r.ambience as Ambience) ? (r.ambience as Ambience) : d.ambience,
    cfgV: 2,
    tour: isInt(r.tour, -1, 6) ? r.tour : 0,
    gamesToday: isInt(r.gamesToday, 0, 100) ? r.gamesToday : 0,
    homeOwned: strList(r.homeOwned, 100).filter((x) => HOUSE_IDS.includes(x)),
    home: cleanHome(r.home, strList(r.homeOwned, 100)),
    homePos: cleanHomePos(r.homePos),
    floor: (['grama', 'calcada', 'madeira'] as FloorId[]).includes(r.floor as FloorId) ? (r.floor as FloorId) : 'grama',
    reminders: typeof r.reminders === 'boolean' ? r.reminders : d.reminders,
    remindEvery: [20, 30, 45, 60, 90].includes(r.remindEvery as number) ? (r.remindEvery as number) : d.remindEvery,
    scene: SCENES.some((x) => x.id === r.scene) ? (r.scene as SceneId) : 'montanha',
    wateredDay: typeof r.wateredDay === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.wateredDay) ? r.wateredDay : '',
    vovoDay: typeof r.vovoDay === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.vovoDay) ? r.vovoDay : '',
    vovoSeen: strList(r.vovoSeen, 100).filter((x) => FOOD_TIP_IDS.includes(x)),
  };
}

export function load(): AppState {
  try {
    const txt = localStorage.getItem(KEY);
    return txt ? sanitize(JSON.parse(txt)) : defaultState();
  } catch {
    return defaultState();
  }
}

export function save(s: AppState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* armazenamento cheio ou bloqueado (modo privado): o app segue funcionando em memória */
  }
}

/** Apaga tudo que o app guardou neste aparelho, inclusive o cache offline. */
export async function wipeAll() {
  try {
    localStorage.removeItem(KEY);
    localStorage.removeItem(DIARY_KEY);
  } catch {
    /* ignora */
  }
  try {
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    }
  } catch {
    /* ignora */
  }
}

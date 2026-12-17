import type { AppState, IconName } from '../types';
import { DAILY_TASKS, levelOf } from './activities';

export interface Badge {
  id: string;
  name: string;
  icon: IconName;
  earned: (s: AppState) => boolean;
}

export const BADGES: Badge[] = [
  { id: 'respiro', name: 'Primeiro respiro', icon: 'wind', earned: (s) => s.doneToday.includes('respirar') },
  { id: 'olhar', name: 'Olhar distante', icon: 'eye', earned: (s) => s.doneToday.includes('olhos') },
  { id: 'agua', name: 'Gota a gota', icon: 'drop', earned: (s) => s.doneToday.includes('agua') },
  { id: 'nivel2', name: 'Novo horizonte', icon: 'path', earned: (s) => levelOf(s.xp) >= 2 },
  { id: 'dia', name: 'Dia completo', icon: 'sparkle', earned: (s) => s.doneToday.length >= DAILY_TASKS.length },
  { id: 'missao1', name: 'Primeira missão', icon: 'check', earned: (s) => s.missionsTotal >= 1 },
  { id: 'missao10', name: 'Dez cuidados', icon: 'heart', earned: (s) => s.missionsTotal >= 10 },
  { id: 'jardim', name: 'Jardim florido', icon: 'leaf', earned: (s) => s.plantWater >= 10 },
  { id: 'nivel5', name: 'Explorador', icon: 'leaf', earned: (s) => levelOf(s.xp) >= 5 },
];

/** Novas conquistas a partir do estado atual (as antigas continuam guardadas). */
export const newBadges = (s: AppState) => BADGES.filter((b) => !s.badges.includes(b.id) && b.earned(s)).map((b) => b.id);

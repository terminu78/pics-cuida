import type { IconName } from '../types';

export interface Activity {
  id: string;
  title: string;
  desc: string;
  minutes: string;
  icon: IconName;
  group: 'Respirar' | 'Mover' | 'Pausar' | 'Refletir';
  ready: boolean;
}

export const ACTIVITIES: Activity[] = [
  { id: 'respirar-4-4', title: 'Respiração 4-4', desc: 'Inspire em 4, expire em 4, sem prender o ar.', minutes: '1 min', icon: 'wind', group: 'Respirar', ready: true },
  { id: 'pausa-visual', title: 'Pausa visual', desc: 'Olhe para longe por 20 segundos.', minutes: '20 s', icon: 'eye', group: 'Pausar', ready: true },
  { id: 'alongar', title: 'Alongamento suave', desc: 'Pescoço, ombros e costas.', minutes: '3 min', icon: 'stretch', group: 'Mover', ready: false },
  { id: 'caminhar', title: 'Caminhada leve', desc: 'Um passeio curto, no seu ritmo.', minutes: '10 min', icon: 'walk', group: 'Mover', ready: false },
  { id: 'relaxar', title: 'Relaxamento', desc: 'Solte o corpo, parte por parte.', minutes: '5 min', icon: 'moon', group: 'Pausar', ready: false },
  { id: 'atencao', title: 'Atenção plena', desc: 'Perceba sons, cheiros e sensações.', minutes: '2 min', icon: 'sparkle', group: 'Refletir', ready: false },
  { id: 'diario', title: 'Diário', desc: 'Uma linha sobre o seu dia.', minutes: '2 min', icon: 'pen', group: 'Refletir', ready: false },
];

/** Tarefas do dia: todas opcionais. Ausência nunca tira XP. */
export interface DailyTask {
  id: string;
  title: string;
  xp: number;
  icon: IconName;
}

export const DAILY_TASKS: DailyTask[] = [
  { id: 'agua', title: 'Beber um copo de água', xp: 10, icon: 'drop' },
  { id: 'respirar', title: 'Respirar por 1 minuto', xp: 15, icon: 'wind' },
  { id: 'olhos', title: 'Fazer uma pausa visual', xp: 10, icon: 'eye' },
  { id: 'mover', title: 'Caminhar ou alongar', xp: 20, icon: 'walk' },
  { id: 'gratidao', title: 'Lembrar de algo bom do dia', xp: 10, icon: 'heart' },
];

export const XP_PER_LEVEL = 100;
export const levelOf = (xp: number) => Math.floor(xp / XP_PER_LEVEL) + 1;

export const REGIONS = [
  { id: 'colinas', name: 'Colinas', level: 1 },
  { id: 'vila', name: 'Vila', level: 2 },
  { id: 'floresta', name: 'Floresta', level: 4 },
  { id: 'lago', name: 'Lago', level: 6 },
  { id: 'montanhas', name: 'Montanhas', level: 9 },
  { id: 'praia', name: 'Praia', level: 12 },
  { id: 'jardim', name: 'Jardim', level: 15 },
];

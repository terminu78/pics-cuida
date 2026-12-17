export type CompanionId = 'tatu' | 'preguica' | 'gato' | 'cachorro' | 'andorinha';
export type Pose = 'parado' | 'piscar' | 'feliz' | 'dormindo';
export type PetMode = 'idle' | 'happy' | 'play' | 'sleep';
export type ThemePref = 'auto' | 'light' | 'dark';
export type Period = 'manha' | 'tarde' | 'noite';
export type Tab = 'inicio' | 'autocuidado' | 'jornada' | 'companheiro' | 'aprender';
export type IconName =
  | 'home'
  | 'leaf'
  | 'path'
  | 'paw'
  | 'book'
  | 'gear'
  | 'wind'
  | 'eye'
  | 'stretch'
  | 'walk'
  | 'moon'
  | 'pen'
  | 'drop'
  | 'check'
  | 'back'
  | 'sparkle'
  | 'lock'
  | 'heart'
  | 'play'
  | 'swap'
  | 'external';

export interface AppState {
  v: 1;
  companion: CompanionId | null;
  name: string;
  theme: ThemePref;
  reduceMotion: boolean;
  sound: boolean;
  /** Hora (0-23) a partir da qual o cenário fica noturno */
  nightStart: number;
  xp: number;
  /** Data local (AAAA-MM-DD) a que doneToday se refere */
  day: string;
  doneToday: string[];
  /** Conquistas obtidas: permanentes, nunca são retiradas. */
  badges: string[];
}

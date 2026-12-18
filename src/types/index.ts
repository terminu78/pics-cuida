export type CompanionId = 'tatu' | 'preguica' | 'gato' | 'cachorro' | 'andorinha' | 'noa';
export type Pose = 'parado' | 'piscar' | 'feliz' | 'dormindo';
export type PetMode = 'idle' | 'happy' | 'play' | 'sleep' | 'rest';
export type Ambience = 'off' | 'vento' | 'chuva' | 'passaros';
export type FloorId = 'grama' | 'calcada' | 'madeira';
export type SceneId = 'montanha' | 'floresta' | 'campo';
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
  | 'external'
  | 'ball'
  | 'coin';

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
  /** Missões concluídas hoje (dão XP uma vez por dia cada). */
  missionsToday: string[];
  /** Total de missões já concluídas (só cresce). */
  missionsTotal: number;
  /** Missão sugerida pelo companheiro hoje (some ao virar o dia). */
  suggested: string | null;
  /** Novidades já vistas (as estrelinhas somem depois). */
  seen: string[];
  /** Letras maiores, para leitura mais confortável. */
  largeText: boolean;
  /** Dias em que a plantinha foi regada (só cresce; ela nunca murcha). */
  plantWater: number;
  /** Último dia (AAAA-MM-DD) em que a plantinha foi regada. */
  wateredDay: string;
  /** Último dia (AAAA-MM-DD) em que a Vó Dita passou e a pessoa agradeceu. */
  vovoDay: string;
  /** Dicas da Vó Dita já recebidas (para reler em Aprender). */
  vovoSeen: string[];
  /** Cenário (região) escolhido para o Início. */
  scene: SceneId;
  /** Moedas para acessórios (só diminuem ao comprar). */
  coins: number;
  /** Maior nível já alcançado: o bônus de nível vem uma vez só. */
  bestLevel: number;
  owned: string[];
  wearing: string[];
  /** Sons (o interruptor geral é `sound`). */
  soundBell: boolean;
  soundWin: boolean;
  soundVoice: boolean;
  ambience: Ambience;
  /** Lembretes gentis com o app aberto. */
  reminders: boolean;
  /** Intervalo dos lembretes, em minutos de app aberto. */
  remindEvery: number;
  /** Versão das preferências (para migrar padrões novos uma vez só). */
  cfgV: number;
  /** Chão sob os pés do companheiro. */
  floor: FloorId;
  /** Passeio guiado: 0 = ainda não feito, 1..5 = parada atual, 6 = concluído, -1 = recusado. */
  tour: number;
  /** Casinha: itens comprados ("lugar:opção") e o que está em cada lugar. */
  homeOwned: string[];
  home: Record<string, string>;
  /** Minha casa: deslocamento de cada móvel arrastado pela pessoa. */
  homePos: Record<string, [number, number]>;
  /** Partidas de minijogo premiadas hoje (as moedas têm limite diário). */
  gamesToday: number;
}

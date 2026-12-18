import type { CompanionId, Pose } from '../types';
import dims from './poseDims.json';

export interface Companion {
  id: CompanionId;
  name: string;
  traits: string;
  about: string;
  /** Falas curtas ao toque: acolhedoras, sem cobrança. */
  lines: string[];
  sleepLines: string[];
  /** Só vira companheiro depois de tantas missões feitas (no total). */
  unlockAt?: number;
  /** Só sai de casa à noite (visita a Minha casa só de noite). */
  nightOnly?: boolean;
  /** Tem estilo próprio: não usa acessórios. */
  noWear?: boolean;
  /** Nome próprio de menina ("a Noa"), não nome de bicho ("o gato"). */
  person?: boolean;
}

export const COMPANIONS: Companion[] = [
  {
    id: 'tatu',
    name: 'Tatu-bola',
    traits: 'Reservado, curioso e protetor',
    about: 'Observa tudo com calma antes de agir. Gosta de explorar trilhas e de guardar boas descobertas.',
    lines: ['Achei um cantinho tranquilo aqui.', 'Vamos no seu ritmo.', 'Estou por perto.', 'Que descoberta boa hoje!'],
    sleepLines: ['Hum... só mais um pouquinho de descanso.', 'Enroladinho e tranquilo.'],
  },
  {
    id: 'preguica',
    name: 'Preguiça',
    traits: 'Tranquila, paciente e contemplativa',
    about: 'Lembra que devagar também se chega. Adora observar o céu e respirar fundo entre uma folha e outra.',
    lines: ['Respira... sem pressa.', 'Olha que céu bonito.', 'Um passo de cada vez.', 'Pausar também é cuidar.'],
    sleepLines: ['Zzz... sonhando com folhas.', 'Descansar faz parte.'],
  },
  {
    id: 'gato',
    name: 'Gato',
    traits: 'Independente, brincalhão e carinhoso',
    about: 'Faz as coisas do seu jeito, mas sempre aparece para um carinho e uma brincadeira.',
    lines: ['Prrr... que bom te ver.', 'Hora de se espreguiçar?', 'Um carinho cai bem.', 'Vamos brincar um pouco?'],
    sleepLines: ['Prrr... cochilo merecido.', 'Shh, gato descansando.'],
  },
  {
    id: 'cachorro',
    name: 'Cachorro',
    traits: 'Alegre, companheiro e leal',
    about: 'Comemora cada pequena conquista e adora uma caminhada ao ar livre.',
    lines: ['Oba, você chegou!', 'Bora dar uma volta?', 'Estou feliz de estar com você.', 'Cada passo conta!'],
    sleepLines: ['Zzz... sonhando com passeios.', 'Recarregando a energia.'],
  },
  {
    id: 'andorinha',
    name: 'Andorinha',
    traits: 'Livre, delicada e exploradora',
    about: 'Conhece os ventos e os caminhos. Convida a olhar longe e a respirar ar fresco.',
    lines: ['Olha lá longe, que vista!', 'Vamos sentir o vento?', 'Leve como uma pena.', 'Tem um caminho novo por ali.'],
    sleepLines: ['Zzz... asas descansando.', 'Ninho quentinho.'],
  },
  {
    id: 'noa',
    name: 'Noa',
    traits: 'Noturna, sincera e de poucas palavras',
    about: 'A vizinha que só sai de noite. Parece séria, mas tem um coração enorme e adora olhar as estrelas.',
    lines: ['Oi. Tudo certo por aí?', 'A noite é mais calma, né?', 'Não falo muito, mas tô aqui.', 'Olha as estrelas. Bonito, vai.'],
    sleepLines: ['Zzz... cinco minutinhos.', 'Shh. Dormindo.'],
    unlockAt: 10,
    nightOnly: true,
    noWear: true,
    person: true,
  },
];

export const COMPANION_IDS = COMPANIONS.map((c) => c.id);
export const getCompanion = (id: CompanionId) => COMPANIONS.find((c) => c.id === id)!;
/** Pode ser escolhido como companheiro? (alguns desbloqueiam com missões) */
export const isUnlocked = (id: CompanionId, missionsTotal: number) => missionsTotal >= (getCompanion(id).unlockAt ?? 0);

/** Tamanho de cada pose no desenho original (px), para manter a mesma escala entre poses. */
const POSE_DIMS = dims as Record<CompanionId, Record<'parado' | 'feliz' | 'dormindo', [number, number]>>;
export const poseSize = (id: CompanionId, pose: Pose): [number, number] =>
  POSE_DIMS[id][pose === 'piscar' ? 'parado' : pose];

export const poseUrl = (id: CompanionId, pose: Pose) => `${import.meta.env.BASE_URL}companions/${id}/${pose}.webp`;

/** Como chamar no meio da frase: "gato", mas "Noa". */
export const callName = (c: Companion) => (c.person ? c.name : c.name.toLowerCase());

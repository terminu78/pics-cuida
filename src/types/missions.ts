/** Categorias de missões de autocuidado. */
export type MissionCategory =
  | 'neck'
  | 'shoulders'
  | 'seated_stretch'
  | 'sciatic_mobility'
  | 'light_activity'
  | 'anxiety'
  | 'stress';

export interface Mission {
  /** Identificador único e estável (usado no progresso salvo). */
  id: string;
  /** Título curto e acolhedor. */
  title: string;
  category: MissionCategory;
  /** Estimativa curta, em minutos. */
  durationMinutes: number;
  /** Recompensa leve. Nada é retirado se a missão não for feita. */
  xpReward: number;
  /** Descrição simples e direta. */
  summary: string;
  /** Passos curtos e claros, com contagens quando fizer sentido. */
  steps: string[];
  /** Comentário acolhedor do companheiro ao concluir. */
  companionNote: string;
  /** Aviso breve e gentil de segurança. */
  safetyNote: string;
  /**
   * Opcional: passos que têm cronômetro. Chave = índice do passo (começando em 0),
   * valor = segundos. A tela mostra um botão para contar o tempo.
   */
  timedSteps?: Record<number, number>;
}

export interface MissionCategoryInfo {
  id: MissionCategory;
  label: string;
  description: string;
}

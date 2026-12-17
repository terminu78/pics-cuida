/**
 * Conversa do companheiro: perguntas em árvore que levam a missões sugeridas.
 * Cada resposta leva a uma nova pergunta (next), a missões (missions) ou a um aviso de cuidado (support).
 * As frases evitam diagnóstico: o app sugere práticas leves e orienta a buscar ajuda quando preciso.
 */
export interface CheckinOption {
  label: string;
  next?: string;
  /** Missões sugeridas, da mais indicada para as alternativas. */
  missions?: string[];
  support?: 'pain' | 'crisis';
  /** Resposta curta do companheiro antes de sugerir. */
  reply?: string;
}

export interface CheckinNode {
  id: string;
  question: string;
  topic: 'inicio' | 'dores' | 'ansiedade' | 'estresse' | 'movimento' | 'bem';
  options: CheckinOption[];
}

export const CHECKIN: Record<string, CheckinNode> = {
  start: {
    id: 'start',
    topic: 'inicio',
    question: 'Como você está se sentindo agora?',
    options: [
      { label: 'Sinto dor ou tensão no corpo', next: 'pain-where' },
      { label: 'Estou com ansiedade', next: 'anx-what' },
      { label: 'Estou estressado ou sobrecarregado', next: 'stress-from' },
      { label: 'Quero só me mexer um pouco', next: 'move-how' },
      { label: 'Estou bem, obrigado', next: 'good' },
    ],
  },

  // ---------- dores ----------
  'pain-where': {
    id: 'pain-where',
    topic: 'dores',
    question: 'Onde você sente mais?',
    options: [
      { label: 'Pescoço', next: 'pain-neck' },
      { label: 'Ombros', next: 'pain-intensity-shoulders' },
      { label: 'Lombar, quadril ou perna (ciático)', next: 'pain-intensity-sciatic' },
      { label: 'Olhos cansados ou cabeça pesada de tela', missions: ['light-20-20-20', 'light-water-window', 'neck-tuck'], reply: 'Telas cansam mesmo. Vamos dar um descanso para os olhos.' },
      { label: 'Corpo todo duro, de ficar parado', missions: ['seated-reach', 'seated-twist', 'light-walk-3'], reply: 'Ficar muito tempo na mesma posição deixa o corpo rígido. Vamos acordar ele com calma.' },
    ],
  },
  'pain-neck': {
    id: 'pain-neck',
    topic: 'dores',
    question: 'Como está o pescoço?',
    options: [
      { label: 'Duro, com dificuldade para virar', missions: ['neck-horizon', 'neck-ear', 'shoulders-waves'], reply: 'Vamos com movimentos bem lentos, só até onde for confortável.' },
      { label: 'Pesado de tanto olhar para baixo (celular, leitura)', missions: ['neck-tuck', 'neck-nod', 'shoulders-open'], reply: 'Olhar muito para baixo cansa a nuca. Tenho a missão certa.' },
      { label: 'Dor forte, formigamento nos braços ou depois de uma queda', support: 'pain' },
    ],
  },
  'pain-intensity-shoulders': {
    id: 'pain-intensity-shoulders',
    topic: 'dores',
    question: 'E como está essa tensão nos ombros?',
    options: [
      { label: 'Tensos, parece que carrego um peso', missions: ['shoulders-weight', 'shoulders-waves', 'stress-release'], reply: 'Vamos soltar esse peso juntos.' },
      { label: 'Curvados, de tanto tempo sentado', missions: ['shoulders-open', 'shoulders-hug', 'seated-reach'], reply: 'Vamos abrir o peito e endireitar com suavidade.' },
      { label: 'Dor forte ou que não melhora há dias', support: 'pain' },
    ],
  },
  'pain-intensity-sciatic': {
    id: 'pain-intensity-sciatic',
    topic: 'dores',
    question: 'Como está essa região?',
    options: [
      { label: 'Rígida, de ficar muito tempo sentado', missions: ['sciatic-march', 'sciatic-knee-hug', 'light-walk-3'], reply: 'Vamos movimentar com cuidado, sempre sentado.' },
      { label: 'Incômodo leve que desce pela perna', missions: ['sciatic-knee-hug', 'sciatic-figure-four', 'seated-ankles'], reply: 'Vamos bem devagar. Se a dor aumentar, pare na hora.' },
      { label: 'Dor forte, perda de força ou dormência', support: 'pain' },
    ],
  },

  // ---------- ansiedade ----------
  'anx-what': {
    id: 'anx-what',
    topic: 'ansiedade',
    question: 'O que está mais presente agora?',
    options: [
      { label: 'Pensamentos acelerados', missions: ['anx-54321', 'anx-feet-ground', 'stress-sky'], reply: 'Vamos trazer a atenção para o aqui e agora, com calma.' },
      { label: 'Coração acelerado ou respiração curta', missions: ['anx-long-exhale', 'anx-hand-heart', 'anx-feet-ground'], reply: 'Vamos desacelerar a respiração, sem pressa.' },
      { label: 'Inquietação, não consigo ficar parado', missions: ['stress-shake', 'light-walk-3', 'anx-feet-ground'], reply: 'Às vezes o corpo precisa se mexer para acalmar.' },
      { label: 'Está muito forte, preciso de ajuda', support: 'crisis' },
    ],
  },

  // ---------- estresse ----------
  'stress-from': {
    id: 'stress-from',
    topic: 'estresse',
    question: 'O que mais está pesando?',
    options: [
      { label: 'Muitas tarefas ao mesmo tempo', missions: ['stress-one-thing', 'anx-long-exhale', 'stress-three-good'], reply: 'Uma coisa de cada vez. Vamos começar pelo mais simples.' },
      { label: 'Trabalho ou muito tempo de tela', missions: ['light-20-20-20', 'shoulders-weight', 'seated-hands', 'light-water-window'], reply: 'Uma pausa curta longe da tela já ajuda.' },
      { label: 'O corpo está todo tenso', missions: ['stress-release', 'shoulders-waves', 'seated-reach'], reply: 'Vamos perceber onde está a tensão e soltar.' },
      { label: 'Cansaço e preocupações', missions: ['stress-sky', 'stress-three-good', 'anx-hand-heart'], reply: 'Você merece um momento de respiro.' },
    ],
  },

  // ---------- movimento ----------
  'move-how': {
    id: 'move-how',
    topic: 'movimento',
    question: 'Como você prefere se mexer?',
    options: [
      { label: 'Sentado, na cadeira', missions: ['seated-reach', 'seated-twist', 'seated-ankles'], reply: 'Ótimo, dá para fazer muita coisa sentado.' },
      { label: 'Em pé, com apoio', missions: ['light-sit-stand', 'light-tiptoe', 'light-walk-3'], reply: 'Vamos com um apoio firme por perto.' },
      { label: 'Uma volta pela casa', missions: ['light-walk-3', 'light-water-window'], reply: 'Adoro passear! Vamos juntos.' },
    ],
  },

  // ---------- bem ----------
  good: {
    id: 'good',
    topic: 'bem',
    question: 'Que bom! Quer cultivar esse momento?',
    options: [
      { label: 'Sim, algo para manter o bem-estar', missions: ['stress-three-good', 'light-water-window', 'shoulders-waves'], reply: 'Vamos guardar esse dia bom.' },
      { label: 'Agora não, obrigado', reply: 'Tudo bem! Estou por aqui quando precisar.' },
    ],
  },
};

export const SUPPORT_TEXT: Record<'pain' | 'crisis', { title: string; body: string[] }> = {
  pain: {
    title: 'Neste caso, o melhor é cuidar com ajuda',
    body: [
      'Dor forte, formigamento, perda de força, dormência ou dor depois de uma queda merecem a avaliação de um profissional de saúde.',
      'Procure uma Unidade Básica de Saúde ou um serviço de saúde. Em emergência, ligue para o SAMU no 192.',
      'Por agora, evite alongar a região. Descanse em uma posição confortável.',
    ],
  },
  crisis: {
    title: 'Você não está sozinho',
    body: [
      'Se a angústia estiver muito forte, conversar com alguém pode ajudar. O CVV atende de graça, 24 horas, pelo telefone 188 ou pelo site cvv.org.br.',
      'Em emergência, ligue para o SAMU no 192.',
      'Se quiser, podemos respirar juntos agora, bem devagar.',
    ],
  },
};

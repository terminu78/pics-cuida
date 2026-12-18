/**
 * Curiosidades que o companheiro conta: fatos com grande efeito no cuidado e na atividade física,
 * sempre com a fonte. Linguagem simples, sem promessas de cura e sem cobrança.
 */
export interface Curiosity {
  text: string;
  source: string;
}

export const CURIOSITIES: Curiosity[] = [
  {
    text: 'Para quem tem 60 anos ou mais, algo entre 6 e 8 mil passos por dia já está ligado a viver mais e com mais saúde.',
    source: 'Paluch e colaboradores, The Lancet Public Health, 2022',
  },
  {
    text: 'Todo movimento conta! A OMS deixou de exigir blocos de 10 minutos: subir escadas ou varrer a casa também somam.',
    source: 'Diretrizes da OMS sobre atividade física, 2020',
  },
  {
    text: 'A OMS recomenda de 150 a 300 minutos de atividade moderada por semana. Dá uns 25 a 40 minutos por dia.',
    source: 'Diretrizes da OMS sobre atividade física, 2020',
  },
  {
    text: 'Exercícios de força, como levantar da cadeira várias vezes, fazem bem aos músculos e ossos. A OMS sugere 2 vezes por semana.',
    source: 'Diretrizes da OMS sobre atividade física, 2020',
  },
  {
    text: 'Treinar equilíbrio e força reduz em cerca de 23% as quedas em pessoas idosas que vivem em casa.',
    source: 'Revisão Cochrane, Sherrington e colaboradores, 2019',
  },
  {
    text: 'O tai chi, uma prática chinesa de movimentos lentos, ajuda a prevenir quedas e melhora o equilíbrio.',
    source: 'Revisão Cochrane, Sherrington e colaboradores, 2019',
  },
  {
    text: 'Uma caminhada leve de poucos minutos depois das refeições já ajuda a controlar o açúcar no sangue.',
    source: 'Buffey e colaboradores, Sports Medicine, 2022',
  },
  {
    text: 'Levantar e se mexer por 2 minutos a cada 20 minutos sentado ajuda o corpo a controlar melhor o açúcar no sangue.',
    source: 'Dunstan e colaboradores, Diabetes Care, 2012',
  },
  {
    text: 'Em pessoas idosas, caminhar 40 minutos, 3 vezes por semana, durante um ano, aumentou a área do cérebro ligada à memória.',
    source: 'Erickson e colaboradores, PNAS, 2011',
  },
  {
    text: 'Caminhar, dançar, fazer ioga ou exercícios de força ajudam a reduzir sintomas de depressão.',
    source: 'Noetel e colaboradores, BMJ, 2024',
  },
  {
    text: 'Passar cerca de 2 horas por semana em contato com a natureza está ligado a mais saúde e bem-estar.',
    source: 'White e colaboradores, Scientific Reports, 2019',
  },
  {
    text: 'Ter boas relações com outras pessoas está ligado a viver mais. Uma ligação para alguém querido também é cuidado.',
    source: 'Holt-Lunstad e colaboradores, PLOS Medicine, 2010',
  },
  {
    text: 'Dormir 7 horas ou mais por noite está ligado a melhor saúde em adultos. Descansar também é cuidar.',
    source: 'American Academy of Sleep Medicine e Sleep Research Society, 2015',
  },
  {
    text: 'Com a idade, a sensação de sede diminui. Vale beber água aos pouquinhos ao longo do dia, mesmo sem sede.',
    source: 'Kenney e Chiu, Medicine & Science in Sports & Exercise, 2001',
  },
  {
    text: 'Pegar luz do dia pela manhã ajuda o relógio do corpo e pode melhorar o sono à noite.',
    source: 'Sleep Foundation (EUA)',
  },
  {
    text: 'Respirar devagar, soltando o ar por mais tempo do que puxa, ajuda o corpo a desacelerar e acalmar.',
    source: 'Zaccaro e colaboradores, Frontiers in Human Neuroscience, 2018',
  },
  {
    text: 'Pessoas mais ativas têm menor risco de várias doenças crônicas, como diabetes tipo 2 e doenças do coração.',
    source: 'Organização Mundial da Saúde',
  },
  {
    text: 'Começar pequeno funciona: 5 minutos hoje, um pouco mais amanhã. O importante é manter o hábito.',
    source: 'Diretrizes da OMS sobre atividade física, 2020',
  },
];

/** Curiosidade do dia (a mesma o dia todo) ou a seguinte, ao pedir outra. */
export const curiosityAt = (n: number) => CURIOSITIES[((n % CURIOSITIES.length) + CURIOSITIES.length) % CURIOSITIES.length];
export const dayIndex = (d = new Date()) => Math.floor(d.getTime() / 86_400_000);

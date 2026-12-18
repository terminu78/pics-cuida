import type { CompanionId } from '../types';

/**
 * Vó Dita: vizinha que cuida dos bichinhos. Uma vez por dia passa no Início trazendo
 * uma comidinha e uma dica de alimentação. Não é companheira (não entra em COMPANION_IDS).
 * Regra das dicas: informação + ação prática + fonte oficial (OMS, Guia Alimentar do
 * Ministério da Saúde, EFSA). Sem dietas, sem cobrança, sem promessa de cura.
 */
export const VOVO = {
  name: 'Vó Dita',
  motto: 'Lembre: o que a gente bota pra dentro compõe o que a gente é.',
  /** Arte da autora: 295×760 (parado) e 385×760 (feliz). */
  pose: { parado: [295, 760], feliz: [385, 760] } as Record<'parado' | 'feliz', [number, number]>,
};
export const vovoUrl = (p: 'parado' | 'feliz') => `${import.meta.env.BASE_URL}vovo/${p}.webp`;

/** O mimo que ela traz para cada companheiro (ela cuida de animais). */
export const PET_TREAT: Record<CompanionId, string> = {
  gato: 'um peixinho 🐟',
  cachorro: 'um ossinho 🦴',
  tatu: 'umas frutinhas 🫐',
  preguica: 'folhinhas fresquinhas 🍃',
  andorinha: 'sementinhas 🌾',
  noa: 'um chá de camomila 🍵',
};

const GUIA = 'Guia Alimentar para a População Brasileira, Ministério da Saúde (2014)';
const OMS = 'Organização Mundial da Saúde (OMS), Alimentação saudável';
const EFSA = 'EFSA, Autoridade Europeia para a Segurança dos Alimentos (2010)';

export interface FoodTip {
  id: string;
  /** Hora em que combina mais (café, almoço ou lanche e jantar). */
  when: 'manha' | 'tarde' | 'noite' | 'qualquer';
  food: string;
  foodName: string;
  title: string;
  info: string;
  action: string;
  source: string;
  recipe?: boolean;
}

export const FOOD_TIPS: FoodTip[] = [
  {
    id: 'agua',
    when: 'qualquer',
    food: '💧',
    foodName: 'um copo de água fresquinha',
    title: 'Água é a melhor bebida',
    info: 'A referência europeia é de cerca de 2 litros de água por dia para mulheres e 2,5 litros para homens, somando bebidas e a água dos alimentos. Em dias quentes ou de muito movimento, precisa de mais.',
    action: 'Deixe uma garrafinha à vista e beba alguns goles agora.',
    source: EFSA,
  },
  {
    id: 'frutas-verduras',
    when: 'manha',
    food: '🍎',
    foodName: 'uma maçã',
    title: 'Frutas e verduras todos os dias',
    info: 'A OMS recomenda pelo menos 400 gramas de frutas, legumes e verduras por dia (mais ou menos 5 porções) para quem tem mais de 10 anos.',
    action: 'Coloque uma fruta no café da manhã e uma verdura no almoço.',
    source: OMS,
  },
  {
    id: 'comida-de-verdade',
    when: 'qualquer',
    food: '🥕',
    foodName: 'cenourinhas',
    title: 'Comida de verdade na base',
    info: 'O primeiro passo do Guia Alimentar é fazer de alimentos in natura ou minimamente processados a base da alimentação: frutas, legumes, verduras, arroz, feijão, ovos, leite, carnes.',
    action: 'Na próxima refeição, monte o prato começando pelos alimentos frescos.',
    source: GUIA,
  },
  {
    id: 'arroz-feijao',
    when: 'tarde',
    food: '🍛',
    foodName: 'um pratinho de arroz com feijão',
    title: 'Arroz com feijão: dupla brasileira',
    info: 'O Guia Alimentar valoriza a comida tradicional do Brasil. Arroz com feijão, com legumes e verduras do lado, é uma refeição completa e acessível.',
    action: 'No almoço, capriche na salada ao lado do arroz com feijão.',
    source: GUIA,
  },
  {
    id: 'sal',
    when: 'tarde',
    food: '🧄',
    foodName: 'alho e cheiro-verde',
    title: 'Menos sal, mais tempero',
    info: 'A OMS recomenda menos de 5 gramas de sal por dia, mais ou menos uma colher de chá, contando o sal que já vem nos alimentos prontos.',
    action: 'Tempere com alho, cebola, cheiro-verde, limão ou ervas e prove antes de pôr mais sal.',
    source: OMS,
  },
  {
    id: 'acucar',
    when: 'qualquer',
    food: '🍊',
    foodName: 'uma laranja inteirinha',
    title: 'Fruta inteira é melhor que suco',
    info: 'A OMS recomenda que os açúcares livres fiquem abaixo de 10% das calorias do dia (cerca de 12 colherinhas de chá). Isso inclui o açúcar adicionado, o mel e os sucos de fruta.',
    action: 'Troque o suco ou o refrigerante por uma fruta inteira e um copo de água.',
    source: OMS,
  },
  {
    id: 'ultraprocessados',
    when: 'tarde',
    food: '🍌',
    foodName: 'uma banana para o lanche',
    title: 'Ultraprocessados: melhor evitar',
    info: 'O Guia Alimentar recomenda evitar ultraprocessados, como biscoitos recheados, salgadinhos de pacote, refrigerantes e macarrão instantâneo. Eles são nutricionalmente desbalanceados.',
    action: 'No lanche de hoje, troque o pacotinho por uma fruta ou um punhado de amendoim sem sal.',
    source: GUIA,
  },
  {
    id: 'oleo-sal-acucar',
    when: 'noite',
    food: '🫒',
    foodName: 'um fio de azeite',
    title: 'Óleo, sal e açúcar: só um pouquinho',
    info: 'O Guia Alimentar orienta usar óleos, gorduras, sal e açúcar em pequenas quantidades ao temperar e cozinhar.',
    action: 'Meça o óleo com uma colher em vez de despejar direto da garrafa.',
    source: GUIA,
  },
  {
    id: 'atencao',
    when: 'tarde',
    food: '🍽️',
    foodName: 'um prato bonito',
    title: 'Comer com calma e atenção',
    info: 'O Guia Alimentar recomenda comer com regularidade e atenção, em lugares tranquilos e, sempre que possível, com companhia.',
    action: 'Na próxima refeição, deixe o celular de lado e coma devagar.',
    source: GUIA,
  },
  {
    id: 'processados',
    when: 'qualquer',
    food: '🧀',
    foodName: 'um pedacinho de queijo',
    title: 'Processados com moderação',
    info: 'Queijos, pães, conservas e frutas em calda são alimentos processados. O Guia Alimentar recomenda limitar o consumo e usá-los como parte de refeições feitas com alimentos frescos.',
    action: 'Use o queijo ou o pão como acompanhamento, não como prato principal.',
    source: GUIA,
  },
  {
    id: 'cozinhar',
    when: 'noite',
    food: '🍳',
    foodName: 'uma omelete de legumes',
    title: 'Receita da vó: omelete de legumes',
    info: 'Bata 2 ovos, junte tomate, cebola e espinafre picadinhos e uma pitada de sal. Doure numa frigideira com um fio de óleo. Cozinhar em casa é um dos passos do Guia Alimentar.',
    action: 'Que tal fazer hoje ou chamar alguém para cozinhar junto?',
    source: GUIA,
    recipe: true,
  },
  {
    id: 'salada-colorida',
    when: 'tarde',
    food: '🥗',
    foodName: 'uma salada colorida',
    title: 'Receita da vó: salada colorida',
    info: 'Alface, tomate, cenoura ralada e beterraba ralada, com limão, azeite e uma pitadinha de sal. Quanto mais cores, mais variedade de frutas e verduras no dia.',
    action: 'Monte metade do prato com verduras e legumes.',
    source: OMS,
    recipe: true,
  },
  {
    id: 'vitamina',
    when: 'manha',
    food: '🍌',
    foodName: 'uma vitamina de banana',
    title: 'Receita da vó: vitamina sem açúcar',
    info: 'Bata 1 banana madura com 1 copo de leite (ou bebida vegetal) e 1 colher de aveia. A banana já adoça, não precisa de açúcar.',
    action: 'Experimente no café da manhã de amanhã.',
    source: OMS,
    recipe: true,
  },
  {
    id: 'pipoca',
    when: 'noite',
    food: '🍿',
    foodName: 'pipoca de panela',
    title: 'Receita da vó: pipoca de panela',
    info: 'Milho de pipoca, 1 colher de óleo e uma pitada de sal, feita na panela. É bem diferente da pipoca de micro-ondas de pacote, que é ultraprocessada.',
    action: 'Num lanche de fim de semana, faça a pipoca em casa.',
    source: GUIA,
    recipe: true,
  },
  {
    id: 'publicidade',
    when: 'qualquer',
    food: '🛒',
    foodName: 'uma sacola da feira',
    title: 'Olho vivo na propaganda',
    info: 'O Guia Alimentar sugere comprar em feiras e mercados com muita comida fresca e desconfiar das propagandas de alimentos, que querem vender, não cuidar de você.',
    action: 'Na próxima compra, leia a lista de ingredientes: quanto mais curta e conhecida, melhor.',
    source: GUIA,
  },
];

export const getFoodTip = (id: string) => FOOD_TIPS.find((t) => t.id === id);

/** Dica de hoje: uma que combine com a hora e que a pessoa ainda não viu (se todas já foram vistas, recomeça). */
export function vovoTipFor(period: 'manha' | 'tarde' | 'noite', seen: string[], day: number): FoodTip {
  const fits = FOOD_TIPS.filter((t) => t.when === period || t.when === 'qualquer');
  const fresh = fits.filter((t) => !seen.includes(t.id));
  const pool = fresh.length ? fresh : fits;
  return pool[day % pool.length];
}

/**
 * Dicas de educação em saúde.
 * Regra: informação + explicação simples + ação prática + fonte confiável.
 * Sem diagnósticos, tratamentos ou promessas de cura.
 */
export interface Tip {
  id: string;
  category: 'Corpo' | 'Mente' | 'Sono' | 'Respiração' | 'Alimentação' | 'Natureza' | 'Movimento' | 'PICS';
  title: string;
  info: string;
  action: string;
  source: string;
}

export const TIPS: Tip[] = [
  {
    id: 'tela',
    category: 'Corpo',
    title: 'Um momento longe da tela pode fazer bem',
    info: 'Olhar para telas por muito tempo pode contribuir para cansaço visual e desconforto nos olhos, porque piscamos menos e focamos sempre na mesma distância.',
    action: 'A cada 20 minutos, olhe para um ponto distante (cerca de 6 metros) por 20 segundos.',
    source: 'American Academy of Ophthalmology',
  },
  {
    id: 'sono',
    category: 'Sono',
    title: 'O sono também é cuidado',
    info: 'Para a maioria dos adultos, dormir 7 horas ou mais por noite está associado a melhor saúde e bem-estar.',
    action: 'Hoje, tente deixar o celular de lado uns 30 minutos antes de deitar.',
    source: 'American Academy of Sleep Medicine e Sleep Research Society',
  },
  {
    id: 'movimento',
    category: 'Movimento',
    title: 'Todo movimento conta',
    info: 'Para adultos, a recomendação é acumular pelo menos 150 minutos de atividade física moderada por semana. Isso pode ser dividido em pequenos períodos ao longo dos dias.',
    action: 'Que tal uma caminhada leve de 10 minutos hoje?',
    source: 'Guia de Atividade Física para a População Brasileira (Ministério da Saúde, 2021)',
  },
  {
    id: 'sentado',
    category: 'Movimento',
    title: 'Levante-se de vez em quando',
    info: 'Passar muitas horas seguidas sentado é um comportamento que vale reduzir. Interromper esse tempo com pausas ativas já é um bom começo.',
    action: 'Na próxima hora, levante-se, alongue os braços e dê alguns passos.',
    source: 'Diretrizes da OMS sobre atividade física e comportamento sedentário (2020)',
  },
  {
    id: 'agua',
    category: 'Alimentação',
    title: 'Água ao longo do dia',
    info: 'A água é a bebida recomendada para o dia a dia. A necessidade varia com o clima, a atividade e cada pessoa.',
    action: 'Deixe um copo ou garrafinha de água à vista enquanto faz suas atividades.',
    source: 'Guia Alimentar para a População Brasileira (Ministério da Saúde, 2014)',
  },
  {
    id: 'alimentos',
    category: 'Alimentação',
    title: 'Comida de verdade',
    info: 'Basear a alimentação em alimentos in natura ou minimamente processados, como frutas, legumes, arroz e feijão, é a principal orientação do guia brasileiro.',
    action: 'Inclua uma fruta em um dos lanches de hoje.',
    source: 'Guia Alimentar para a População Brasileira (Ministério da Saúde, 2014)',
  },
  {
    id: 'respirar',
    category: 'Respiração',
    title: 'Respirar devagar',
    info: 'Estudos indicam que respirar de forma lenta e confortável pode ajudar algumas pessoas a se sentirem mais calmas. O efeito varia de pessoa para pessoa.',
    action: 'Inspire contando até 4 e expire contando até 4, sem prender o ar, por 1 minuto.',
    source: 'Zaccaro et al., Frontiers in Human Neuroscience (2018), revisão sistemática',
  },
  {
    id: 'natureza',
    category: 'Natureza',
    title: 'Um pouco de verde',
    info: 'O acesso a áreas verdes está associado a benefícios para o bem-estar físico e mental.',
    action: 'Procure uma janela, praça ou planta e observe com calma por um minuto.',
    source: 'OMS Europa: Urban green spaces and health (2016)',
  },
  {
    id: 'pics',
    category: 'PICS',
    title: 'O que são as PICS?',
    info: 'As Práticas Integrativas e Complementares em Saúde fazem parte do SUS desde 2006, pela Política Nacional (PNPIC). Elas complementam o cuidado e não substituem o acompanhamento profissional. O nível de evidência científica varia de prática para prática.',
    action: 'Pergunte na sua Unidade Básica de Saúde quais práticas são oferecidas perto de você.',
    source: 'Ministério da Saúde: Política Nacional de Práticas Integrativas e Complementares no SUS',
  },
];

/** Dica do dia: muda uma vez por dia, igual para o dia inteiro. */
export function tipOfDay(d = new Date()): Tip {
  const start = new Date(d.getFullYear(), 0, 0);
  const day = Math.floor((d.getTime() - start.getTime()) / 86_400_000);
  return TIPS[day % TIPS.length];
}

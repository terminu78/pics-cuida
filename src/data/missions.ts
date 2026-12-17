import type { Mission, MissionCategory, MissionCategoryInfo } from '../types/missions';

/**
 * Missões leves de autocuidado.
 * Princípios: movimentos lentos, sem dor, no ritmo de cada pessoa; nada de cobrança
 * ou penalidade. Conteúdo educativo: não substitui orientação médica ou fisioterapêutica.
 */

const SAFE_NECK =
  'Movimente-se devagar e só até onde não houver dor. Evite girar a cabeça em círculos completos. Se sentir tontura, formigamento nos braços ou dor forte, pare e procure um profissional de saúde. Não substitui orientação médica ou fisioterapêutica.';

const SAFE_SHOULDERS =
  'Use uma amplitude confortável, sem forçar. Se surgir dor aguda, pare. Não substitui orientação médica ou fisioterapêutica.';

const SAFE_SEATED =
  'Use uma cadeira firme, sem rodinhas. Respire solto e não force o alongamento. Se sentir tontura, pare e descanse. Não substitui orientação profissional.';

const SAFE_SCIATIC =
  'Faça sempre sentado e com calma. Pare se a dor aumentar, descer mais pela perna ou causar formigamento. Procure atendimento com urgência se houver perda de força nas pernas, dormência na região íntima ou dificuldade para urinar ou evacuar. Não substitui avaliação médica ou fisioterapêutica.';

const SAFE_LIGHT =
  'Vá no seu ritmo, com calçado firme e um apoio por perto. Se sentir falta de ar, dor no peito ou tontura, pare e procure ajuda.';

const SAFE_ANXIETY =
  'Estas práticas podem ajudar a acalmar, mas não tratam a ansiedade. Se ela for frequente ou intensa, procure um profissional de saúde. Se você estiver em sofrimento ou pensar em se machucar, ligue para o CVV no 188 (gratuito, 24 horas).';

const SAFE_STRESS =
  'Se o estresse estiver constante, atrapalhando o sono ou o dia a dia, converse com um profissional de saúde. Você não precisa lidar com tudo sozinho.';

export const MISSION_CATEGORIES: MissionCategoryInfo[] = [
  { id: 'neck', label: 'Pescoço', description: 'Rotações e inclinações suaves.' },
  { id: 'shoulders', label: 'Ombros', description: 'Soltar a tensão do dia.' },
  { id: 'seated_stretch', label: 'Alongar sentado', description: 'Para fazer na cadeira.' },
  { id: 'sciatic_mobility', label: 'Lombar e ciático', description: 'Mobilidade suave, sempre sentado.' },
  { id: 'light_activity', label: 'Movimento leve', description: 'Pequenas pausas do cotidiano.' },
  { id: 'anxiety', label: 'Ansiedade', description: 'Voltar para o presente.' },
  { id: 'stress', label: 'Estresse', description: 'Aliviar o peso, um passo de cada vez.' },
];

export const MISSIONS: Mission[] = [
  // ---------------- Pescoço ----------------
  {
    id: 'neck-horizon',
    title: 'Olhar de horizonte',
    category: 'neck',
    durationMinutes: 2,
    xpReward: 15,
    summary: 'Girar a cabeça devagar de um lado para o outro, como quem observa a paisagem.',
    steps: [
      'Sente-se com as costas apoiadas e os pés no chão.',
      'Olhe para a frente, como quem observa o horizonte.',
      'Gire a cabeça devagar para a direita, até onde for confortável. Fique 5 segundos.',
      'Volte ao centro com calma.',
      'Agora gire para a esquerda, até onde for confortável. Fique 5 segundos.',
      'Volte ao centro. Repita 3 vezes de cada lado, respirando tranquilo.',
    ],
    timedSteps: { 2: 5, 4: 5 },
    companionNote: 'Que vista bonita dos dois lados! Seu pescoço agradece esse cuidado.',
    safetyNote: SAFE_NECK,
  },
  {
    id: 'neck-nod',
    title: 'Aceno de gentileza',
    category: 'neck',
    durationMinutes: 1,
    xpReward: 10,
    summary: 'Um aceno lento com a cabeça para soltar a nuca.',
    steps: [
      'Sente-se com a coluna alta e os ombros soltos.',
      'Leve o queixo devagar em direção ao peito, como um aceno gentil. Fique 5 segundos.',
      'Volte ao centro, olhando para a frente.',
      'Eleve o olhar só um pouco, sem jogar a cabeça para trás.',
      'Volte ao centro. Repita 5 vezes, bem devagar.',
    ],
    timedSteps: { 1: 5 },
    companionNote: 'Um aceno de gentileza para você mesmo. Gostei!',
    safetyNote: SAFE_NECK,
  },
  {
    id: 'neck-ear',
    title: 'Orelha em direção ao ombro',
    category: 'neck',
    durationMinutes: 2,
    xpReward: 15,
    summary: 'Inclinar a cabeça para os lados e alongar a lateral do pescoço.',
    steps: [
      'Sente-se com os ombros relaxados, longe das orelhas.',
      'Incline a cabeça para a direita, levando a orelha em direção ao ombro. O ombro fica parado. Fique 10 segundos.',
      'Volte ao centro devagar.',
      'Incline para a esquerda. Fique 10 segundos.',
      'Volte ao centro. Repita 2 vezes de cada lado.',
    ],
    timedSteps: { 1: 10, 3: 10 },
    companionNote: 'Leveza dos dois lados. Bem devagar, do jeito certo.',
    safetyNote: SAFE_NECK,
  },
  {
    id: 'neck-tuck',
    title: 'Queixo recolhido',
    category: 'neck',
    durationMinutes: 1,
    xpReward: 10,
    summary: 'Recolher o queixo para alinhar a cabeça, ótimo depois de muito tempo no celular.',
    steps: [
      'Sente-se com a coluna alta e olhe para a frente.',
      'Leve o queixo para trás, em linha reta, como se fizesse um "queixo duplo". Não incline a cabeça.',
      'Segure 3 segundos e solte.',
      'Repita 8 vezes, com calma.',
    ],
    timedSteps: { 2: 3 },
    companionNote: 'Cabeça alinhada, olhar no horizonte. Muito bem!',
    safetyNote: SAFE_NECK,
  },

  // ---------------- Ombros ----------------
  {
    id: 'shoulders-waves',
    title: 'Círculos das ondas',
    category: 'shoulders',
    durationMinutes: 1,
    xpReward: 10,
    summary: 'Círculos lentos com os ombros, no ritmo de uma onda.',
    steps: [
      'Deixe os braços soltos ao lado do corpo.',
      'Faça círculos lentos com os ombros para trás, como uma onda. Faça 8 vezes.',
      'Agora faça os círculos para a frente. Mais 8 vezes.',
      'Solte os braços e respire fundo uma vez.',
    ],
    companionNote: 'Ondas tranquilas indo e voltando. Seus ombros ficaram mais leves?',
    safetyNote: SAFE_SHOULDERS,
  },
  {
    id: 'shoulders-weight',
    title: 'Soltar o peso invisível',
    category: 'shoulders',
    durationMinutes: 1,
    xpReward: 10,
    summary: 'Subir os ombros e soltar de uma vez, deixando a tensão ir embora.',
    steps: [
      'Inspire e suba os ombros em direção às orelhas.',
      'Segure por 3 segundos.',
      'Expire e solte os ombros de uma vez, como quem larga um peso.',
      'Repita 5 vezes.',
    ],
    timedSteps: { 1: 3 },
    companionNote: 'Lá se foi o peso! Pode deixar ele aí no chão.',
    safetyNote: SAFE_SHOULDERS,
  },
  {
    id: 'shoulders-open',
    title: 'Abrir o peito',
    category: 'shoulders',
    durationMinutes: 1,
    xpReward: 10,
    summary: 'Abrir o peito e aproximar as escápulas, o contrário da postura curvada.',
    steps: [
      'Sente-se na ponta da cadeira e segure o assento atrás de você (ou entrelace as mãos nas costas).',
      'Aproxime as escápulas com suavidade e abra o peito. Fique 15 segundos.',
      'Solte e relaxe.',
      'Repita 3 vezes.',
    ],
    timedSteps: { 1: 15 },
    companionNote: 'Peito aberto, respiração mais ampla. Que bom!',
    safetyNote: SAFE_SHOULDERS,
  },
  {
    id: 'shoulders-hug',
    title: 'Abraço cruzado',
    category: 'shoulders',
    durationMinutes: 1,
    xpReward: 10,
    summary: 'Alongar a parte de trás do ombro levando o braço à frente do peito.',
    steps: [
      'Leve o braço direito à frente do peito.',
      'Com a mão esquerda, apoie acima do cotovelo e traga o braço suavemente. Fique 15 segundos.',
      'Solte e troque de braço. Mais 15 segundos.',
    ],
    timedSteps: { 1: 15, 2: 15 },
    companionNote: 'Um abraço em você mesmo. Merecido!',
    safetyNote: SAFE_SHOULDERS,
  },

  // ---------------- Alongar sentado ----------------
  {
    id: 'seated-reach',
    title: 'Espreguiçar na clareira',
    category: 'seated_stretch',
    durationMinutes: 1,
    xpReward: 10,
    summary: 'Um espreguiçar longo, crescendo como uma árvore.',
    steps: [
      'Sentado, entrelace os dedos e estique os braços para cima.',
      'Cresça como uma árvore buscando o sol. Fique 10 segundos, respirando.',
      'Incline o corpo um pouco para a direita. Fique 5 segundos.',
      'Agora para a esquerda. Mais 5 segundos.',
      'Desça os braços devagar.',
    ],
    timedSteps: { 1: 10, 2: 5, 3: 5 },
    companionNote: 'Que espreguiçada boa! Até eu fiquei com vontade.',
    safetyNote: SAFE_SEATED,
  },
  {
    id: 'seated-twist',
    title: 'Giro suave da coluna',
    category: 'seated_stretch',
    durationMinutes: 2,
    xpReward: 15,
    summary: 'Girar o tronco devagar para dar mobilidade às costas.',
    steps: [
      'Sente-se com os pés firmes no chão e a coluna alta.',
      'Coloque a mão direita no joelho esquerdo e a mão esquerda no assento, atrás de você.',
      'Ao soltar o ar, gire o tronco devagar para a esquerda. Fique 10 segundos.',
      'Volte ao centro.',
      'Troque as mãos e gire para a direita. Mais 10 segundos.',
      'Volte ao centro. Repita 2 vezes de cada lado.',
    ],
    timedSteps: { 2: 10, 4: 10 },
    companionNote: 'Coluna em movimento, sem pressa. Excelente!',
    safetyNote: SAFE_SEATED,
  },
  {
    id: 'seated-ankles',
    title: 'Tornozelos em movimento',
    category: 'seated_stretch',
    durationMinutes: 2,
    xpReward: 10,
    summary: 'Mexer os pés ajuda a circulação depois de muito tempo sentado.',
    steps: [
      'Estique um pouco a perna direita, com o calcanhar no chão.',
      'Faça 10 círculos com o pé para um lado e 10 para o outro.',
      'Aponte os dedos para a frente e depois puxe-os em sua direção. Faça 10 vezes.',
      'Troque de perna e repita.',
    ],
    companionNote: 'Pés acordados, circulação agradecida!',
    safetyNote: SAFE_SEATED,
  },
  {
    id: 'seated-hands',
    title: 'Mãos e punhos livres',
    category: 'seated_stretch',
    durationMinutes: 1,
    xpReward: 10,
    summary: 'Uma pausa para as mãos depois de digitar ou usar o celular.',
    steps: [
      'Abra bem as mãos e feche devagar. Faça 10 vezes.',
      'Faça 10 círculos lentos com os punhos para cada lado.',
      'Sacuda as mãos levemente por alguns segundos.',
    ],
    companionNote: 'Mãos descansadas. Bem-vindas de volta!',
    safetyNote: SAFE_SEATED,
  },

  // ---------------- Lombar e ciático (sempre sentado) ----------------
  {
    id: 'sciatic-knee-hug',
    title: 'Abraço suave do joelho',
    category: 'sciatic_mobility',
    durationMinutes: 2,
    xpReward: 15,
    summary: 'Aproximar o joelho do peito com delicadeza, sentado.',
    steps: [
      'Sente-se com as costas bem apoiadas no encosto.',
      'Segure um joelho com as duas mãos e aproxime-o devagar do peito, só até onde for confortável.',
      'Fique 10 segundos, respirando com calma.',
      'Solte devagar e troque de perna.',
      'Faça 2 vezes de cada lado.',
    ],
    timedSteps: { 2: 10 },
    companionNote: 'Um abraço gentil para a lombar. Sem pressa, sempre.',
    safetyNote: SAFE_SCIATIC,
  },
  {
    id: 'sciatic-figure-four',
    title: 'Quatro suave na cadeira',
    category: 'sciatic_mobility',
    durationMinutes: 2,
    xpReward: 15,
    summary: 'Alongamento leve do quadril, formando um "4" com as pernas.',
    steps: [
      'Sente-se com a coluna alta e os dois pés no chão.',
      'Apoie o tornozelo direito sobre o joelho esquerdo, formando um "4". Se for difícil, apoie o tornozelo mais abaixo, na canela.',
      'Mantenha a coluna alta. Se estiver confortável, incline o tronco só um pouco à frente. Fique 15 segundos.',
      'Volte devagar e troque de perna. Mais 15 segundos.',
    ],
    timedSteps: { 2: 15, 3: 15 },
    companionNote: 'Quadril mais solto. Você respeitou seu limite, isso é o mais importante.',
    safetyNote: SAFE_SCIATIC,
  },
  {
    id: 'sciatic-march',
    title: 'Marcha na cadeira',
    category: 'sciatic_mobility',
    durationMinutes: 1,
    xpReward: 10,
    summary: 'Levantar os joelhos alternadamente, sentado, para mover o quadril.',
    steps: [
      'Sente-se com as costas apoiadas e segure nas laterais do assento.',
      'Levante um pouco o joelho direito e desça. Depois o esquerdo.',
      'Continue alternando, devagar, 10 vezes de cada lado.',
    ],
    companionNote: 'Marchando sem sair do lugar. Que bonito!',
    safetyNote: SAFE_SCIATIC,
  },

  // ---------------- Movimento leve e cotidiano ----------------
  {
    id: 'light-walk-3',
    title: 'Pausa de 3 minutos na sala ou varanda',
    category: 'light_activity',
    durationMinutes: 3,
    xpReward: 20,
    summary: 'Uma caminhada curta dentro de casa, olhando ao redor.',
    steps: [
      'Levante-se com calma, usando um apoio se precisar.',
      'Caminhe até a sala, a varanda ou perto de uma janela.',
      'Ande devagar por 3 minutos, reparando no que você vê.',
      'Volte e sente-se com calma.',
    ],
    timedSteps: { 2: 180 },
    companionNote: 'Três minutos de passeio! Adoro quando a gente se mexe junto.',
    safetyNote: SAFE_LIGHT,
  },
  {
    id: 'light-water-window',
    title: 'Copo d’água e janela',
    category: 'light_activity',
    durationMinutes: 2,
    xpReward: 10,
    summary: 'Beber água devagar enquanto olha para fora.',
    steps: [
      'Pegue um copo de água.',
      'Vá até uma janela ou porta com vista para fora.',
      'Beba devagar, olhando o céu, as plantas ou a rua.',
      'Repare em uma coisa bonita antes de voltar.',
    ],
    companionNote: 'Água e paisagem: dupla perfeita. O que você viu de bonito?',
    safetyNote: SAFE_LIGHT,
  },
  {
    id: 'light-20-20-20',
    title: 'Regra 20-20-20 do descanso visual',
    category: 'light_activity',
    durationMinutes: 1,
    xpReward: 10,
    summary: 'A cada 20 minutos de tela, olhar para longe por 20 segundos.',
    steps: [
      'Tire os olhos da tela.',
      'Olhe para algo distante, a cerca de 6 metros, por 20 segundos.',
      'Pisque devagar algumas vezes.',
    ],
    timedSteps: { 1: 20 },
    companionNote: 'Olhos descansados! Lembre de repetir a cada 20 minutos de tela.',
    safetyNote: 'Se o cansaço nos olhos for frequente, vale consultar um oftalmologista.',
  },
  {
    id: 'light-sit-stand',
    title: 'Sentar e levantar com apoio',
    category: 'light_activity',
    durationMinutes: 2,
    xpReward: 15,
    summary: 'Um movimento do dia a dia que fortalece as pernas.',
    steps: [
      'Use uma cadeira firme, encostada na parede.',
      'Sente-se na ponta, com os pés afastados na largura do quadril.',
      'Levante-se devagar, usando as mãos nos joelhos ou nos braços da cadeira se precisar.',
      'Sente-se de novo, bem devagar.',
      'Repita 5 vezes, no seu ritmo.',
    ],
    companionNote: 'Pernas fortes para continuar a jornada. Muito bem!',
    safetyNote: SAFE_LIGHT,
  },
  {
    id: 'light-tiptoe',
    title: 'Ponta dos pés',
    category: 'light_activity',
    durationMinutes: 1,
    xpReward: 10,
    summary: 'Subir na ponta dos pés segurando em um apoio firme.',
    steps: [
      'Fique em pé atrás de uma cadeira firme e segure o encosto.',
      'Suba devagar na ponta dos pés e desça com calma.',
      'Repita 10 vezes.',
    ],
    companionNote: 'Panturrilhas trabalhando, equilíbrio ganhando!',
    safetyNote: SAFE_LIGHT,
  },

  // ---------------- Ansiedade ----------------
  {
    id: 'anx-54321',
    title: 'Cinco sentidos no presente',
    category: 'anxiety',
    durationMinutes: 2,
    xpReward: 15,
    summary: 'A técnica 5-4-3-2-1 ajuda a trazer a atenção para o aqui e agora.',
    steps: [
      'Olhe ao redor e diga, em pensamento, 5 coisas que você vê.',
      'Perceba 4 coisas que você pode tocar: a roupa, a cadeira, o chão...',
      'Escute 3 sons ao seu redor.',
      'Note 2 cheiros, ou lembre de 2 cheiros de que você gosta.',
      'Perceba 1 sabor na boca, ou pense em 1 coisa boa sobre você.',
      'Respire fundo uma vez. Você está aqui, agora.',
    ],
    companionNote: 'Você voltou para o presente. Estou aqui com você.',
    safetyNote: SAFE_ANXIETY,
  },
  {
    id: 'anx-long-exhale',
    title: 'Expiração longa',
    category: 'anxiety',
    durationMinutes: 2,
    xpReward: 15,
    summary: 'Soltar o ar mais devagar do que puxou, para o corpo desacelerar.',
    steps: [
      'Sente-se confortável e solte os ombros.',
      'Inspire pelo nariz contando até 4.',
      'Solte o ar pela boca bem devagar, contando até 6, como se apagasse uma vela de longe.',
      'Repita 6 vezes. Se ficar desconfortável, volte a respirar normalmente.',
    ],
    companionNote: 'Cada respiração mais calma que a anterior. Muito bem.',
    safetyNote: SAFE_ANXIETY,
  },
  {
    id: 'anx-hand-heart',
    title: 'Mão no peito',
    category: 'anxiety',
    durationMinutes: 1,
    xpReward: 10,
    summary: 'Um gesto de acolhimento para si mesmo.',
    steps: [
      'Coloque uma mão no peito e a outra na barriga.',
      'Sinta o calor das mãos e o movimento da respiração.',
      'Diga para você, com carinho: "Estou aqui. Isso vai passar."',
      'Fique assim por 30 segundos.',
    ],
    timedSteps: { 3: 30 },
    companionNote: 'Que gesto bonito de cuidado. Você merece esse carinho.',
    safetyNote: SAFE_ANXIETY,
  },
  {
    id: 'anx-feet-ground',
    title: 'Pés no chão',
    category: 'anxiety',
    durationMinutes: 1,
    xpReward: 10,
    summary: 'Sentir o apoio do chão para se sentir mais firme.',
    steps: [
      'Sentado ou em pé, apoie bem os dois pés no chão.',
      'Pressione levemente os pés para baixo e perceba o chão segurando você.',
      'Repare no peso do corpo e no apoio da cadeira.',
      'Fique assim por 30 segundos, respirando devagar.',
    ],
    timedSteps: { 3: 30 },
    companionNote: 'Firme como as montanhas lá no fundo. Você está seguro aqui.',
    safetyNote: SAFE_ANXIETY,
  },

  // ---------------- Estresse ----------------
  {
    id: 'stress-release',
    title: 'Soltar a tensão',
    category: 'stress',
    durationMinutes: 2,
    xpReward: 15,
    summary: 'Contrair e soltar partes do corpo, para perceber e liberar a tensão.',
    steps: [
      'Feche as mãos com força por 5 segundos. Solte e sinta a diferença.',
      'Suba os ombros até as orelhas por 5 segundos. Solte.',
      'Aperte os olhos e o rosto por 5 segundos. Solte e deixe o rosto leve.',
      'Agora sinta o corpo todo mais solto. Respire fundo uma vez.',
    ],
    timedSteps: { 0: 5, 1: 5, 2: 5 },
    companionNote: 'Tensão percebida e liberada. Seu corpo agradece!',
    safetyNote: SAFE_STRESS,
  },
  {
    id: 'stress-one-thing',
    title: 'Uma coisa de cada vez',
    category: 'stress',
    durationMinutes: 2,
    xpReward: 10,
    summary: 'Quando tudo parece urgente, escolher só o próximo passo.',
    steps: [
      'Pense nas coisas que estão pesando agora. Pode anotar, se quiser.',
      'Escolha só uma, a menor e mais simples.',
      'Defina o primeiro passo dela, algo que caiba em 5 minutos.',
      'O resto pode esperar um pouco. Foque só nesse passo.',
    ],
    companionNote: 'Um passo de cada vez. É assim que se atravessa qualquer montanha.',
    safetyNote: SAFE_STRESS,
  },
  {
    id: 'stress-shake',
    title: 'Chacoalhar o cansaço',
    category: 'stress',
    durationMinutes: 1,
    xpReward: 10,
    summary: 'Sacudir as mãos e os braços para descarregar a tensão.',
    steps: [
      'Sentado ou em pé, sacuda as mãos soltinhas por 15 segundos.',
      'Agora sacuda os braços, devagar.',
      'Se estiver sentado, mexa também os pés no chão.',
      'Pare e perceba o corpo formigando de leve. Respire.',
    ],
    timedSteps: { 0: 15 },
    companionNote: 'Sacudiu o estresse para longe! Eu também gosto de me chacoalhar.',
    safetyNote: SAFE_STRESS,
  },
  {
    id: 'stress-three-good',
    title: 'Três coisas boas',
    category: 'stress',
    durationMinutes: 2,
    xpReward: 10,
    summary: 'Lembrar de pequenas coisas boas do dia.',
    steps: [
      'Respire fundo e solte devagar.',
      'Lembre de 3 coisas boas de hoje, mesmo que pequenas: um café, uma conversa, um raio de sol.',
      'Para cada uma, pense por um momento em como ela fez você se sentir.',
    ],
    companionNote: 'Que lista bonita. Guarde essas coisas boas com você.',
    safetyNote: SAFE_STRESS,
  },
  {
    id: 'stress-sky',
    title: 'Olhar de nuvem',
    category: 'stress',
    durationMinutes: 1,
    xpReward: 10,
    summary: 'Um minuto olhando o céu, sem fazer mais nada.',
    steps: [
      'Vá até uma janela ou um lugar aberto.',
      'Olhe para o céu por 1 minuto, deixando os pensamentos passarem como nuvens.',
      'Se um pensamento chamar sua atenção, tudo bem: volte a olhar o céu.',
    ],
    timedSteps: { 1: 60 },
    companionNote: 'O céu estava bonito? Eu adoro olhar as nuvens com você.',
    safetyNote: SAFE_STRESS,
  },
];

export const getMission = (id: string) => MISSIONS.find((m) => m.id === id);
export const missionsByCategory = (c: MissionCategory) => MISSIONS.filter((m) => m.category === c);
export const categoryInfo = (c: MissionCategory) => MISSION_CATEGORIES.find((x) => x.id === c)!;

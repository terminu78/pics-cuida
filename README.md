# PICS Cuida

**Saúde, equilíbrio e bem-estar.** Plataforma de saúde integrativa, autocuidado e educação em saúde, feita como PWA leve para celular.

> Etapa 1: identidade visual e protótipo das telas (concluída).
> Etapa 2: estrutura do aplicativo e navegação (concluída).

## O que já existe
- Boas-vindas, escolha do companheiro e nome opcional (sem cadastro).
- Paisagem vetorial contemplativa que **segue a hora do celular**: madrugada, amanhecer, manhã, meio-dia, tarde, entardecer, crepúsculo e noite, com sol e lua em arco e janelas que acendem.
- **5 companheiros** (tatu-bola, preguiça, gato, cachorro e andorinha), com arte autoral e 4 estados: parado (com piscada), feliz, brincando e dormindo. Reagem ao toque com falas e passeiam pelo cenário.
- Navegação inferior com as cinco áreas: Início, Autocuidado, Jornada, Companheiro e Aprender.
- Respiração 4-4 (1 min) e pausa visual (20 s) funcionando.
- Tarefas diárias opcionais, XP, nível e conquistas permanentes (nada é retirado por ausência).
- Dicas de saúde com ação prática e fonte.
- Temas claro, escuro e automático; animações reduzidas.
- Funciona offline (service worker), com aviso de **nova versão** em vez de recarregar sozinho.
- Navegação por endereço (`#inicio`, `#autocuidado`, `#jornada`, `#companheiro`, `#aprender`, `#configuracoes`). O botão "voltar" do Android fecha atividades e retorna ao Início.
- Acessibilidade: o foco vai para o título a cada troca de tela; as atividades prendem o foco, fecham com Esc e devolvem o foco.
- Botão "Instalar app" (Android) e passo a passo para iPhone; armazenamento persistente solicitado ao navegador.
- Tela de erro amigável, sem perda de progresso.
- **Conversa com o companheiro** ("Como você está agora?"): perguntas por tema (dores, ansiedade, estresse, vontade de se mexer) que levam a uma missão sugerida. Em sinais de alerta mostra apoio (CVV 188, SAMU 192) em vez de exercício.
- **29 missões** guiadas passo a passo (pescoço, ombros, alongar sentado, lombar e ciático, movimento leve, ansiedade e estresse), com cronômetro opcional, nota de segurança e XP sem penalidades. Não substituem orientação médica ou fisioterapêutica.
- **Estrelinhas de novidade** nos menus indicando onde tocar; somem depois de visitadas.
- Opção **Letras maiores** nas configurações.
- **Brincar no cenário**: regar a plantinha uma vez por dia (ela cresce até florir e nunca murcha), jogar a bolinha, descansar na grama (o companheiro também deita depois de uma atividade) e uma borboleta que passeia de dia.
- **Regiões**: cenários do Início para escolher em Minha jornada (Montanha, Floresta no nível 3, Campo florido no nível 5).
- **Diário de humor**: rostinho do humor e uma anotação opcional. Fica só no aparelho e pode ser protegido com senha (AES-GCM 256, chave derivada com PBKDF2-SHA-256, 400 mil iterações). A senha não é guardada nem recuperável; o diário tranca sozinho após 1 minuto em segundo plano.
- **Moedas e acessórios** (arte autoral): flor no cabelo, cachecol listrado e chapéu de palha, posicionados em cada companheiro e pose. Moedas vêm de tarefas (+3), missões (+5, 1ª vez no dia), regar a planta (+2) e cada nível novo (+20); nunca somem por ausência.
- **Sons** (ligados por padrão, com opção de desligar cada um): sino na respiração, um toque por segundo nas contagens, som de conquista, vozes dos companheiros e ambiente da natureza (vento, chuva ou pássaros). Tudo sintetizado com Web Audio no aparelho: nenhum arquivo de áudio.
- **Lembretes gentis** com o app aberto: água, pausa visual, respiração e alongamento, a cada 20–90 min de uso. Nunca na hora de descanso nem por cima de uma atividade. Sem notificações nem servidor.
- **Passeio guiado**: o companheiro leva a pessoa por cada aba, explica o que tem ali e destaca onde tocar (10 moedas no primeiro passeio; pode refazer nas configurações).
- **Minha casa** (no Início): a casa do jogador. Móveis comprados com moedas (parede, cama, tapete, quadro, luminária, planta, estante, sofá e mesinha; estante, sofá e mesinha com arte autoral), com prévia antes de comprar. Em "Arrumar móveis" cada móvel é arrastado ou movido com setas, sempre dentro de uma área segura (posições validadas ao carregar). Todo dia um companheiro diferente vem visitar (dá para chamar outro); à noite a visita volta para casa e o seu companheiro dorme na cama. Visitas de pessoas: em breve.
- **Casa de cada companheiro** (aba Companheiro, fixa, não personalizável, arte autoral em `public/pethome`, WebP de 14–34 KB): cachorro no parque com casinha, tatu na toca da floresta de árvores altas, andorinha na casinha de passarinho da árvore, preguiça na rede com o rio ao fundo, gato na janela do prédio. Detalhes tocáveis com som e animação (botões acessíveis), uma missão de autocuidado ligada a cada lugar e "Visitar com" para levar seu companheiro à casa dos outros. À noite tudo escurece, as lanternas acendem e o dono da casa dorme.
- **Chão do companheiro**: grama, calçada ou madeira.
- **Minijogos calmos** (sem tempo e sem perder): Encontre na paisagem (com dica), Colete folhas e Memória da natureza. As 3 primeiras partidas do dia dão +3 moedas.
- **Curiosidades com fonte**: o companheiro conta fatos sobre atividade física e cuidado com grande efeito (OMS, Cochrane, Lancet, BMJ e outros), no Início e às vezes ao ser tocado.

## Desempenho
- Preact (cerca de 4 KB) no lugar do React; JavaScript total de cerca de 21 KB comprimido.
- Paisagens em SVG gerado no código, sem imagens de fundo.
- Personagens em WebP (de 17 a 31 KB por pose); só o companheiro escolhido é carregado.
- Fontes Manrope e Inter locais, só com o alfabeto latino.
- Animações apenas com `transform` e `opacity`, pausadas quando o app está em segundo plano.

## Segurança e privacidade
- Sem cadastro, sem analytics e sem chamadas a servidores externos.
- Content Security Policy rígida no build: só recursos do próprio app.
- Dados salvos apenas no `localStorage` do aparelho e validados campo a campo ao carregar.
- Nenhum `innerHTML`: todo texto é renderizado escapado.
- Botão "Apagar meus dados" remove o progresso e o cache offline.

## Desenvolvimento
```bash
npm install
npm run dev       # servidor local
npm run build     # verificação de tipos + build de produção em dist/
npm run preview   # testa o build
```

A publicação no GitHub Pages é automática a cada push na `main` (veja `.github/workflows/deploy.yml`). No repositório, ative **Settings › Pages › Source: GitHub Actions**.

## Estrutura
```
public/companions/<animal>/{parado,piscar,feliz,dormindo}.webp
src/components   Paisagem, ícones, logotipo e navegação
src/features     Companheiro e respiração/pausa visual
src/pages        Telas
src/data         Companheiros, dicas, atividades e conquistas
src/hooks        Estado global e ambiente (hora, tema, visibilidade)
src/services     Armazenamento local e progresso
```

## Direitos
Os personagens são de autoria própria. Fontes Manrope e Inter sob a SIL Open Font License (veja `src/assets/fonts`).

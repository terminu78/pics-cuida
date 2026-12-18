# PICS Cuida — memória do projeto

PWA de saúde integrativa e autocuidado. Slogan: "Saúde, equilíbrio e bem-estar".
Publicado em https://terminu78.github.io/pics-cuida/ (GitHub Pages, deploy automático a cada push na `main`).

## Como trabalhar com a autora
- Responder sempre em **português (pt-BR)**.
- **Fazer perguntas em múltipla escolha**; dar dicas.
- **Sempre priorizar desempenho e segurança.**
- A autora desenha todos os personagens, acessórios, móveis e cenários. Usar a arte dela, sem trocar por arte genérica.
- Ao terminar uma entrega: testar, fazer commit, push e acompanhar o deploy, depois resumir o que mudou e fazer as próximas perguntas.

## Pilares (não quebrar)
- Clima visual inspirado em Alto's Adventure, calmo e sem punições: os companheiros **nunca morrem nem ficam tristes**.
- Paleta: #54758D, #A9C6D5, #77917B, #405E50, #EAE5D9, #F7F7F3. Fontes: Manrope para títulos e Inter para textos.
- Privacidade: **tudo fica no aparelho** (localStorage), sem servidor, sem rastreamento, e funciona offline.
- Acessibilidade:
  - alvos de toque ≥ 44 px;
  - `aria-*` corretos;
  - foco preso nos overlays e `inert` no fundo;
  - opções de texto grande e de animações reduzidas.
- Fontes científicas nas dicas e curiosidades.

## Stack
- Preact + Vite + TypeScript + vite-plugin-pwa (Workbox `generateSW`, `registerType: 'prompt'`).
- O build de produção põe uma meta de CSP com `img-src 'self' data: blob:`. A CSP precisa continuar funcionando.
- A base é `/pics-cuida/`. URLs de assets usam `import.meta.env.BASE_URL`.
- Cache de runtime CacheFirst `companions` para `/companions/`, `/accessories/`, `/house/` e `/pethome/` (em `vite.config.ts`).
- Os sons são **sintetizados com Web Audio** (`src/services/sound.ts`), sem arquivos de áudio.

## Estrutura
- `src/hooks/useStore.ts`: estado global com `useStore`, `setState`, `getState`, `markSeen` e `rollDay` (zera o que é diário).
- `src/services/storage.ts`: chave `pics-cuida:v1`.
  - A função `sanitize` valida **campo a campo**.
  - Todo campo novo precisa de padrão em `defaultState` e de validação ali.
- `src/services/progress.ts`: XP, níveis, moedas, tarefas, missões, loja, casa e minijogos.
- `src/services/diary.ts`: diário de humor com senha opcional.
  - Criptografia AES-GCM 256, com a chave derivada por PBKDF2-SHA-256 em 400 mil iterações.
  - Guardado na chave `pics-cuida:diario`.
- `src/data/`:
  - companheiros e poses;
  - acessórios (`accessoryAnchors.json` guarda as âncoras por pose);
  - casa (`house.ts`, com slots, preços e `HOME_SPOTS` e as áreas de arraste);
  - missões, curiosidades, cenários e dicas.
- `src/features/`:
  - `house/`: **Minha casa**, a casa do jogador.
    - Decorar com prévia antes de comprar.
    - Fundo por período: `sala.webp` (manhã), `sala-tarde.webp` e `sala-noite.webp` (janela já desenhada com o céu de cada hora).
    - Planta "Planta no vaso" (id `samambaia`) usa `public/house/planta.webp`. `BASE_SHIFT` desce desenhos antigos até o ponto de apoio no chão.
    - Quando algo cai pela janela: animação `house__fall`, som `fallOut()` e o companheiro comenta.
    - Fundo (manhã): `public/house/sala.webp`, arte da autora (1344×756) inteira, no viewBox "-86.5 0 533.3 300" (o trecho 0–360 é o recorte antigo, então posições salvas continuam valendo); no celular a sala desliza para os lados. Regras de lugar em `placeAt` (chão, parede, teto) e `inWindow` (cai pela janela e sai da casa). Tinta da parede com `mix-blend-mode: multiply`, sem pintar janela e cortinas (`WALL_PAINT`).
    - "Arrumar móveis": toque no móvel e depois no lugar (ou arraste); as posições ficam em `homePos`, sempre presas à área.
    - Visita diária de um companheiro, num lugar livre do chão (`freeSpot`, longe dos móveis e perto do seu companheiro, na parte que aparece primeiro).
    - Companheiros com `nightOnly` (a vizinha **Noa**) só visitam à noite; os outros, só de dia.
  - `pethome/`: **Casa de cada companheiro**, fixa e não personalizável. Tela grande igual à Minha casa (`house__view`), arte inteira 16:9 deslizando com `usePan` (`src/features/house/usePan.ts`); abre no recorte que começa em `ox`.
    - Arte em `public/pethome/{id}-{896,1344}.webp`, original 1344×756, mostrada recortada em 4:3 a partir de `ox`.
    - Coordenadas em pixels da arte.
    - 3 detalhes tocáveis por casa (botões), uma missão do lugar e "Visitar com".
    - À noite: escurece, acende as lanternas e o dono da casa dorme.
  - `tour/`: passeio guiado pelas abas, com bônus de moedas uma única vez.
  - `games/`: memória, colete folhas e encontre na paisagem, com no máximo 3 partidas premiadas por dia.
  - Outros: missões, check-in, respiração, diário, lembretes (só com o app aberto) e cenário (plantinha, bola, borboleta).
- Overlays: `OverlayId` em `src/app.tsx` (`casa`, `toca`, `diario`, `m:<missão>`, `g:<jogo>`…), via hash router.

## Moedas e preços
- Ganhos (`COINS`): tarefa +3, missão +5 (1ª do dia), regar +2, subir de nível +20, minijogo +3 (até 3 por dia).
- Acessórios: flor 30, cachecol 50, chapéu 80.
  - O cachecol usa `cachecol-vestir.webp` no corpo do companheiro e o antigo só como ícone da loja.
- Móveis: os preços estão em `src/data/house.ts`. Estante, sofá e mesinha usam a arte da autora (`public/house/`).

## Arte nova (JPEG com fundo magenta)
- Recortar o fundo magenta, mantendo o maior componente (ou vários, se o desenho tiver peças separadas).
- Salvar como WebP com qualidade ~76 em `public/<pasta>/`.
- Rodar scripts Python com `python3 -I`.
- Cenários 16:9: manter o principal no centro (o app recorta em 4:3).

## Fluxo de trabalho
1. `npm run build` (faz `tsc --noEmit` e depois `vite build`).
2. Testes visuais com Playwright:
   - iniciar `npx vite preview --port 4173` e testar em `http://localhost:4173/pics-cuida/`;
   - usar `page.clock.install` para controlar a hora (dia e noite);
   - sob o relógio falso, as animações CSS ficam congeladas na captura de tela;
   - em elementos que se movem, usar `dispatchEvent('click')`;
   - para preparar o estado, usar `addInitScript` com uma flag em `sessionStorage`; o flush no `pagehide` sobrescreve edições feitas no meio do teste.
3. Commit com o autor `terminu78 <terminu78@users.noreply.github.com>`.
4. Push na `main` e acompanhar o deploy com `gh api repos/terminu78/pics-cuida/actions/runs?per_page=1` até `completed success`.

## Ideias e pendências
- **Noa** (vizinha, `public/companions/noa/`: parado, piscar, feliz, dormindo): visita só à noite e vira companheira com `unlockAt: 10` missões (`isUnlocked`; `sanitize` recusa companheiro bloqueado). Não visita enquanto é a companheira. `noWear`: não usa acessórios (sem âncoras; loja escondida). `person`: nome próprio (`callName` → "Noa", não "noa"). Casa: "O apartamento azul" (`public/pethome/noa-*.webp`, `nightArt` sem tinta por cima); é coruja: dorme no sofá de dia e fica acordada à noite; de dia a porta fica fechada para visitas. Ao completar a 10ª missão toca `unlockSound()` e o fim da missão mostra "Noa foi desbloqueada!" (`unlockedBy`).
- Outros vizinhos e amigos (personagens fixos) podem seguir o mesmo modelo da Noa.
- **Vó Dita** (`src/data/vovo.ts`, arte em `public/vovo/parado.webp` e `feliz.webp`): vizinha que cuida dos bichinhos. Não é companheira. Passa no Início uma vez por dia (7h–21h, fora do tour) com uma comidinha em emoji, um mimo para o companheiro (`PET_TREAT`) e uma dica de alimentação (`FOOD_TIPS`, escolhida pela hora, priorizando as não vistas). "Valeu, vó!" grava `vovoDay` e `vovoSeen`; as dicas vistas ficam em Aprender. Frase dela: "o que a gente bota pra dentro compõe o que a gente é". Toda dica tem fonte oficial (OMS, Guia Alimentar do Ministério da Saúde 2014, EFSA 2010). Comidas em emoji até a autora mandar desenhos.
- Substituir os móveis vetoriais (cama, tapetes, quadros, luminárias, plantas) por desenhos da autora quando ela enviar.
- Outras sugestões já oferecidas:
  - revisão de acessibilidade;
  - relatório semanal da jornada, só no aparelho;
  - mais polimento nas cenas.

import type { CompanionId, Tab } from '../../types';
import { getState, setState, useStore } from '../../hooks/useStore';
import { getCompanion, poseUrl } from '../../data/companions';
import { chime } from '../../services/sound';

/**
 * Passeio guiado: o companheiro leva a pessoa por cada aba, explica o que tem ali
 * e mostra onde tocar. Pode sair a qualquer momento e refazer nas configurações.
 */
interface Stop {
  tab: Tab;
  text: (name: string) => string;
  btn: string;
}
export const TOUR: Stop[] = [
  { tab: 'inicio', text: (n) => `Oi! Eu sou ${n}. Quer conhecer o app comigo? É rapidinho.`, btn: 'Vamos!' },
  { tab: 'autocuidado', text: () => 'Aqui ficam as missões: exercícios curtos e guiados para dores, ansiedade e estresse. Escolha um tema e toque numa missão.', btn: 'Próxima parada' },
  { tab: 'jornada', text: () => 'Na Jornada você vê seu nível, marca as tarefas do dia, escreve no diário e escolhe a região do Início.', btn: 'Próxima parada' },
  { tab: 'companheiro', text: () => 'Este é o meu cantinho! Aqui você escolhe meu chão, compra acessórios e visita a minha casa. A sua casa, para decorar e receber visitas, fica no Início.', btn: 'Próxima parada' },
  { tab: 'aprender', text: () => 'Em Aprender tem dicas de saúde, todas com fonte. Pronto, conhecemos tudo! No primeiro passeio você ganha 10 moedas.', btn: 'Voltar ao início' },
];
const LABEL: Record<Tab, string> = { inicio: 'Início', autocuidado: 'Autocuidado', jornada: 'Jornada', companheiro: 'Companheiro', aprender: 'Aprender' };
export const TOUR_DONE = TOUR.length + 1;
const BONUS = 10;

/** Aba para onde o passeio quer levar (a barra de baixo destaca ela). */
export function tourTarget(step: number, route: string): Tab | null {
  if (step < 1 || step > TOUR.length) return null;
  const here = TOUR[step - 1].tab;
  if (route !== here) return here;
  return TOUR[step]?.tab ?? null;
}

export function Tour({ route, busy, onGo }: { route: string; busy: boolean; onGo: (t: Tab) => void }) {
  const s = useStore();
  const step = s.tour; // 1..5 = parada atual (0 = ainda não ofereceu)
  if (busy || step < 0 || step >= TOUR_DONE) return null;
  if (step === 0 && route !== 'inicio') return null;
  const i = Math.max(1, step) - 1;
  const stop = TOUR[i];
  const name = getCompanion(s.companion as CompanionId).name;
  const away = route !== stop.tab;

  const next = () => {
    if (step === 0) {
      setState({ tour: 2 });
      onGo(TOUR[1].tab);
      return;
    }
    if (i === TOUR.length - 1) {
      // o bônus vem só no primeiro passeio completo
      const st = getState();
      const first = !st.seen.includes('tour-bonus');
      setState({ tour: TOUR_DONE, coins: st.coins + (first ? BONUS : 0), seen: first ? [...st.seen, 'tour-bonus'] : st.seen });
      chime();
      onGo('inicio');
      return;
    }
    setState({ tour: step + 1 });
    onGo(TOUR[i + 1].tab);
  };

  return (
    <div class="reminder tour" role="dialog" aria-label={`Passeio com ${name}`}>
      <img src={poseUrl(s.companion as CompanionId, 'feliz')} alt="" width={52} height={52} />
      <p class="grow">
        <strong class="block small">
          {name}
          {i > 0 && (
            <span class="muted">
              {' '}
              · parada {i} de {TOUR.length - 1}
            </span>
          )}
        </strong>
        {away ? `Vamos continuar o passeio? A próxima parada é ${LABEL[stop.tab]}.` : stop.text(name)}
      </p>
      <div class="reminder__btns">
        <button type="button" class="btn btn--sm btn--ghost" onClick={() => setState({ tour: -1 })}>
          {step === 0 ? 'Agora não' : 'Sair'}
        </button>
        <button type="button" class="btn btn--sm" onClick={away ? () => onGo(stop.tab) : next}>
          {away ? `Ir para ${LABEL[stop.tab]}` : stop.btn}
        </button>
      </div>
    </div>
  );
}

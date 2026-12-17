import { useEffect, useState } from 'preact/hooks';
import type { Tab } from '../types';

/**
 * Navegação por endereço (#inicio, #jornada...), sem bibliotecas.
 * - O botão "voltar" do Android volta para o Início e, de lá, sai do app (comportamento esperado).
 * - Atividades em tela cheia entram no histórico: "voltar" fecha a atividade.
 */
export type Route = Tab | 'configuracoes';
const ROUTES: Route[] = ['inicio', 'autocuidado', 'jornada', 'companheiro', 'aprender', 'configuracoes'];

export const parseRoute = (hash: string): Route => {
  const r = hash.replace(/^#\/?/, '') as Route;
  return ROUTES.includes(r) ? r : 'inicio';
};

export function useRoute(): [Route, (r: Route) => void] {
  const [route, setRoute] = useState<Route>(() => parseRoute(location.hash));

  useEffect(() => {
    const on = () => setRoute(parseRoute(location.hash));
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  const go = (r: Route) => {
    if (r === route) return;
    // entrada criada pelo próprio app? então "voltar" é seguro (não sai do app)
    const pushed = !!history.state?.pushed;
    if (r === 'inicio') {
      if (pushed) history.back(); // o hashchange atualiza a tela
      else {
        history.replaceState(null, '', '#inicio');
        setRoute('inicio');
      }
      return;
    }
    // a partir do Início, empilha (o "voltar" retorna ao Início);
    // entre outras áreas, substitui (o "voltar" não percorre todas as abas)
    if (route === 'inicio' || r === 'configuracoes') history.pushState({ pushed: true }, '', `#${r}`);
    else history.replaceState(history.state, '', `#${r}`);
    setRoute(r);
  };

  return [route, go];
}

/** "Voltar" de uma subtela (configurações). */
export function goBack(fallback: () => void) {
  if (history.state?.pushed) history.back();
  else fallback();
}

/** Abre uma camada (atividade) que o "voltar" do celular fecha. */
export function useOverlay<T extends string>(): [T | null, (v: T) => void, () => void, (v: T) => void] {
  const [open, setOpen] = useState<T | null>(null);

  useEffect(() => {
    const on = () => setOpen(null);
    window.addEventListener('popstate', on);
    return () => window.removeEventListener('popstate', on);
  }, []);

  const show = (v: T) => {
    history.pushState({ overlay: v }, '', location.hash || '#inicio');
    setOpen(v);
  };
  const close = () => {
    if (history.state?.overlay) history.back();
    else setOpen(null);
  };
  /** Troca a camada aberta por outra, sem criar outro passo no "voltar". */
  const swap = (v: T) => {
    if (history.state?.overlay) history.replaceState({ overlay: v }, '', location.hash);
    else history.pushState({ overlay: v }, '', location.hash || '#inicio');
    setOpen(v);
  };
  return [open, show, close, swap];
}

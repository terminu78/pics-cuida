import { useEffect, useState } from 'preact/hooks';
import type { Period } from '../types';

export function getPeriod(d: Date, nightStart: number): Period {
  const h = d.getHours();
  if (h < 5 || h >= nightStart) return 'noite';
  if (h < 12) return 'manha';
  return 'tarde';
}

export const greeting = (p: Period) => (p === 'manha' ? 'Bom dia' : p === 'tarde' ? 'Boa tarde' : 'Boa noite');

/** Hora atual, atualizada a cada minuto (e ao voltar para o app). */
export function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const tick = () => setNow(new Date());
    const id = window.setInterval(tick, 60_000);
    const onVis = () => !document.hidden && tick();
    document.addEventListener('visibilitychange', onVis);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);
  return now;
}

export function useMedia(query: string) {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const on = () => setMatch(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, [query]);
  return match;
}

/** Aba visível? Usado para pausar animações e temporizadores em segundo plano (economia de bateria). */
export function usePageVisible() {
  const [v, setV] = useState(() => !document.hidden);
  useEffect(() => {
    const on = () => setV(!document.hidden);
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, []);
  return v;
}

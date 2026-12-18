import { useEffect, useState } from 'preact/hooks';
import type { AppState } from '../types';
import { load, save, todayKey } from '../services/storage';

/** Estado global mínimo (sem bibliotecas extras): um objeto, ouvintes e gravação com atraso. */
let state: AppState = load();
const listeners = new Set<() => void>();
let saveTimer: number | undefined;
let frozen = false;

/** Usado ao apagar os dados: impede que o estado em memória seja gravado de novo. */
export function freezeSaves() {
  frozen = true;
  clearTimeout(saveTimer);
}
const persist = () => !frozen && save(state);

export const getState = () => state;

export function setState(patch: Partial<AppState> | ((s: AppState) => Partial<AppState>)) {
  const p = typeof patch === 'function' ? patch(state) : patch;
  state = { ...state, ...p };
  listeners.forEach((l) => l());
  clearTimeout(saveTimer);
  saveTimer = window.setTimeout(persist, 250);
}

export function replaceState(s: AppState) {
  state = s;
  persist();
  listeners.forEach((l) => l());
}

/** Virou o dia: tarefas e missões do dia recomeçam. O XP já ganho nunca é retirado. */
export function rollDay() {
  const t = todayKey();
  if (state.day !== t) setState({ day: t, doneToday: [], missionsToday: [], suggested: null, gamesToday: 0 });
}

export function useStore(): AppState {
  const [, force] = useState(0);
  useEffect(() => {
    const l = () => force((n) => n + 1);
    listeners.add(l);
    return () => listeners.delete(l);
  }, []);
  return state;
}

// garante a gravação se o app for fechado logo após uma mudança
if (typeof window !== 'undefined') {
  const flush = () => {
    clearTimeout(saveTimer);
    persist();
  };
  window.addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', () => document.hidden && flush());
}

/** Marca uma novidade como vista (a estrelinha some). */
export function markSeen(id: string) {
  if (!state.seen.includes(id)) setState({ seen: [...state.seen, id] });
}

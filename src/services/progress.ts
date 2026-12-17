import { DAILY_TASKS } from '../data/activities';
import { getState, rollDay, setState } from '../hooks/useStore';
import { newBadges } from '../data/badges';

/** Marca uma tarefa do dia como feita e soma o XP (uma vez por dia). */
export function completeTask(id: string) {
  rollDay();
  const t = DAILY_TASKS.find((x) => x.id === id);
  const s = getState();
  if (!t || s.doneToday.includes(id)) return false;
  setState({ doneToday: [...s.doneToday, id], xp: s.xp + t.xp });
  const nb = newBadges(getState());
  if (nb.length) setState((st) => ({ badges: [...st.badges, ...nb] }));
  return true;
}

/** Desmarcar no mesmo dia desfaz a marcação (correção de engano), nunca é penalidade. */
export function undoTask(id: string) {
  const t = DAILY_TASKS.find((x) => x.id === id);
  const s = getState();
  if (!t || !s.doneToday.includes(id)) return;
  setState({ doneToday: s.doneToday.filter((x) => x !== id), xp: Math.max(0, s.xp - t.xp) });
}

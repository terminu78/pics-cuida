import { DAILY_TASKS } from '../data/activities';
import { getState, rollDay, setState } from '../hooks/useStore';
import { newBadges } from '../data/badges';
import { getMission } from '../data/missions';
import { todayKey } from './storage';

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

/** Conclui uma missão. Dá XP na primeira vez do dia; repetir é livre (sem XP extra). */
export function completeMission(id: string): number {
  rollDay();
  const m = getMission(id);
  const s = getState();
  if (!m) return 0;
  const first = !s.missionsToday.includes(id);
  setState({
    missionsToday: first ? [...s.missionsToday, id] : s.missionsToday,
    missionsTotal: s.missionsTotal + 1,
    xp: s.xp + (first ? m.xpReward : 0),
    suggested: s.suggested === id ? null : s.suggested,
  });
  // movimento conta para a tarefa do dia "Caminhar ou alongar"
  if (!['anxiety', 'stress'].includes(m.category)) completeTask('mover');
  const nb = newBadges(getState());
  if (nb.length) setState((st) => ({ badges: [...st.badges, ...nb] }));
  return first ? m.xpReward : 0;
}

/** Rega a plantinha (uma vez por dia). Não dá XP: o prêmio é ver a planta crescer. */
export function waterPlant() {
  rollDay();
  const s = getState();
  const t = todayKey();
  if (s.wateredDay === t) return false;
  setState({ wateredDay: t, plantWater: s.plantWater + 1 });
  const nb = newBadges(getState());
  if (nb.length) setState((st) => ({ badges: [...st.badges, ...nb] }));
  return true;
}

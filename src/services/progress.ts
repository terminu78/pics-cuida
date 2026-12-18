import { DAILY_TASKS, levelOf } from '../data/activities';
import { COINS, GAME_REWARDS_PER_DAY, getAccessory } from '../data/accessories';
import { getState, rollDay, setState } from '../hooks/useStore';
import { newBadges } from '../data/badges';
import { getMission } from '../data/missions';
import { todayKey } from './storage';
import { HOUSE, clampPos, hasItem, houseKey, houseOption, type Pos } from '../data/house';
import { chime, unlockSound } from './sound';
import { COMPANION_IDS, getCompanion } from '../data/companions';

/** Bônus de moedas ao chegar a um nível novo (só na primeira vez em cada nível). */
function levelBonus() {
  const s = getState();
  const lv = levelOf(s.xp);
  if (lv > s.bestLevel) setState({ bestLevel: lv, coins: s.coins + COINS.level * (lv - s.bestLevel) });
}

/** Marca uma tarefa do dia como feita e soma o XP (uma vez por dia). */
export function completeTask(id: string, quiet = false) {
  rollDay();
  const t = DAILY_TASKS.find((x) => x.id === id);
  const s = getState();
  if (!t || s.doneToday.includes(id)) return false;
  setState({ doneToday: [...s.doneToday, id], xp: s.xp + t.xp, coins: s.coins + COINS.task });
  if (!quiet) chime();
  levelBonus();
  const nb = newBadges(getState());
  if (nb.length) setState((st) => ({ badges: [...st.badges, ...nb] }));
  return true;
}

/** Desmarcar no mesmo dia desfaz a marcação (correção de engano), nunca é penalidade. */
export function undoTask(id: string) {
  const t = DAILY_TASKS.find((x) => x.id === id);
  const s = getState();
  if (!t || !s.doneToday.includes(id)) return;
  // correção de engano: devolve o que a marcação deu (sem ficar negativo)
  setState({ doneToday: s.doneToday.filter((x) => x !== id), xp: Math.max(0, s.xp - t.xp), coins: Math.max(0, s.coins - COINS.task) });
}

/** Companheiro que passa a ficar disponível exatamente com este total de missões. */
export const unlockedBy = (total: number) => COMPANION_IDS.find((c) => getCompanion(c).unlockAt === total);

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
    coins: s.coins + (first ? COINS.mission : 0),
    suggested: s.suggested === id ? null : s.suggested,
  });
  // movimento conta para a tarefa do dia "Caminhar ou alongar"
  if (!['anxiety', 'stress'].includes(m.category)) completeTask('mover', true);
  chime();
  if (unlockedBy(s.missionsTotal + 1)) unlockSound();
  levelBonus();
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
  setState({ wateredDay: t, plantWater: s.plantWater + 1, coins: s.coins + COINS.water });
  const nb = newBadges(getState());
  if (nb.length) setState((st) => ({ badges: [...st.badges, ...nb] }));
  return true;
}

/** Compra um acessório e já veste (troca o que estiver no mesmo lugar do corpo). */
export function buyAccessory(id: string): boolean {
  const a = getAccessory(id);
  const s = getState();
  if (!a || s.owned.includes(id) || s.coins < a.price) return false;
  setState({ coins: s.coins - a.price, owned: [...s.owned, id] });
  chime();
  toggleWear(id);
  return true;
}

/** Veste ou tira. No mesmo lugar do corpo cabe um acessório por vez. */
export function toggleWear(id: string) {
  const a = getAccessory(id);
  const s = getState();
  if (!a || !s.owned.includes(id)) return;
  if (s.wearing.includes(id)) setState({ wearing: s.wearing.filter((x) => x !== id) });
  else setState({ wearing: [...s.wearing.filter((x) => getAccessory(x)?.slot !== a.slot), id] });
}

/** Casinha: compra um móvel e já coloca no lugar. */
export function buyHomeItem(slot: string, opt: string): boolean {
  const o = houseOption(slot, opt);
  const s = getState();
  const key = houseKey(slot, opt);
  if (!o || o.price === 0 || s.homeOwned.includes(key) || s.coins < o.price) return false;
  setState({ coins: s.coins - o.price, homeOwned: [...s.homeOwned, key], home: { ...s.home, [slot]: opt } });
  chime();
  return true;
}

/** Casinha: troca o que está num lugar (só opções grátis ou compradas). */
export function placeHomeItem(slot: string, opt: string) {
  const s = getState();
  if (!hasItem(s.homeOwned, slot, opt)) return;
  setState({ home: { ...s.home, [slot]: opt } });
}

/** Minha casa: guarda onde a pessoa deixou um móvel (sempre dentro da área permitida). */
export function moveHomeItem(slot: string, d: Pos) {
  const s = getState();
  const pendant = slot === 'luz' && (s.home.luz ?? '') === 'pendente';
  setState({ homePos: { ...s.homePos, [slot]: clampPos(slot, d, pendant) } });
}

/**
 * Minha casa: o móvel foi solto na janela e caiu lá fora. Sai da casa (continua comprado:
 * volta com "Usar" em Decorar). Móvel que não pode ficar vazio (a cama) só volta para o lugar.
 * Devolve true se saiu da casa.
 */
export function dropOutWindow(slot: string): boolean {
  const s = getState();
  const { [slot]: _, ...rest } = s.homePos;
  const canEmpty = !!HOUSE.find((x) => x.id === slot)?.options.some((o) => o.id === 'nenhum');
  setState(canEmpty ? { home: { ...s.home, [slot]: 'nenhum' }, homePos: rest } : { homePos: rest });
  return canEmpty;
}

/** Fim de um minijogo: moedas nas primeiras partidas do dia. Devolve quantas moedas deu. */
export function finishGame(): number {
  rollDay();
  const s = getState();
  if (s.gamesToday >= GAME_REWARDS_PER_DAY) return 0;
  setState({ gamesToday: s.gamesToday + 1, coins: s.coins + COINS.game });
  chime();
  return COINS.game;
}

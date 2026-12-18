import { useEffect, useRef, useState } from 'preact/hooks';
import type { CompanionId, Tab } from '../../types';
import type { ActivityId } from '../../app';
import { getState, useStore } from '../../hooks/useStore';
import { usePageVisible } from '../../hooks/useEnvironment';
import { getCompanion, poseUrl } from '../../data/companions';
import { completeTask } from '../../services/progress';
import { softBell } from '../../services/sound';

/**
 * Lembretes gentis, só com o app aberto: o companheiro sugere uma pausa a cada intervalo
 * de uso (o tempo em segundo plano não conta). Nunca à noite, nunca por cima de uma atividade.
 * Não usa notificações nem servidor.
 */
type Kind = 'agua' | 'olhos' | 'respirar' | 'mover';
const TEXT: Record<Kind, { msg: string; action: string }> = {
  agua: { msg: 'Que tal um copo de água agora?', action: 'Bebi!' },
  olhos: { msg: 'Vamos descansar os olhos por 20 segundos?', action: 'Pausa visual' },
  respirar: { msg: 'Um minutinho para respirar com calma?', action: 'Respirar' },
  mover: { msg: 'Que tal se espreguiçar ou alongar um pouco?', action: 'Ver missões' },
};
const ORDER: Kind[] = ['agua', 'olhos', 'respirar', 'agua', 'mover'];
const TICK = 15_000;

export function Reminder({ busy, onActivity, onGo }: { busy: boolean; onActivity: (a: ActivityId) => void; onGo: (t: Tab) => void }) {
  const s = useStore();
  const visible = usePageVisible();
  const [kind, setKind] = useState<Kind | null>(null);
  const used = useRef(0); // ms de app aberto desde o último lembrete
  const turn = useRef(0);

  useEffect(() => {
    if (!s.reminders || !visible || busy || kind) return;
    const id = window.setInterval(() => {
      used.current += TICK;
      if (used.current < s.remindEvery * 60_000) return;
      const h = new Date().getHours();
      if (h >= getState().nightStart || h < 7) return; // hora de descanso: sem lembretes
      used.current = 0;
      setKind(ORDER[turn.current++ % ORDER.length]);
      softBell();
    }, TICK);
    return () => clearInterval(id);
  }, [s.reminders, s.remindEvery, visible, busy, kind]);

  if (!kind || !s.reminders || busy) return null;
  const pet = getCompanion(s.companion as CompanionId);
  const close = () => setKind(null);
  const act = () => {
    close();
    if (kind === 'agua') completeTask('agua');
    else if (kind === 'mover') onGo('autocuidado');
    else onActivity(kind);
  };

  return (
    <div class="reminder" role="status">
      <img src={poseUrl(s.companion as CompanionId, 'feliz')} alt="" width={44} height={44} />
      <p class="grow">
        <strong class="block small">{pet.name}</strong>
        {TEXT[kind].msg}
      </p>
      <div class="reminder__btns">
        <button type="button" class="btn btn--sm" onClick={act}>
          {TEXT[kind].action}
        </button>
        <button type="button" class="btn btn--sm btn--ghost" onClick={close}>
          Agora não
        </button>
      </div>
    </div>
  );
}

import { useState } from 'preact/hooks';
import { getState } from '../../hooks/useStore';
import type { CompanionId } from '../../types';
import { getMission, categoryInfo } from '../../data/missions';
import { completeMission, unlockedBy } from '../../services/progress';
import { getCompanion } from '../../data/companions';
import { Icon } from '../../components/Icon';
import { Companion } from '../pet/Companion';
import { StepTimer } from './StepTimer';
import { usePageVisible } from '../../hooks/useEnvironment';
import { useAmbience } from '../../services/sound';
import './missions.css';

/**
 * Tela de uma missão: apresentação com aviso de segurança, um passo por vez
 * (a pessoa avança no próprio ritmo, com botões grandes) e comemoração no fim.
 */
export function MissionPlayer({ id, companion, onClose, onDone }: { id: string; companion: CompanionId; onClose: () => void; onDone: () => void }) {
  const m = getMission(id);
  const [step, setStep] = useState(-1); // -1 = apresentação
  const [xp, setXp] = useState<number | null>(null);
  const [fresh, setFresh] = useState<CompanionId | null>(null); // companheira desbloqueada agora
  const visible = usePageVisible();
  useAmbience(xp === null, visible);

  if (!m)
    return (
      <div class="mission">
        <p>Esta missão não está mais disponível.</p>
        <button type="button" class="btn" onClick={onClose}>
          Fechar
        </button>
      </div>
    );

  const finish = () => {
    setXp(completeMission(m.id));
    setFresh(unlockedBy(getState().missionsTotal) ?? null);
    onDone();
  };

  const last = step === m.steps.length - 1;

  return (
    <div class="mission">
      <header class="mission__top">
        <button type="button" class="icon-btn" onClick={onClose} aria-label="Fechar missão">
          <Icon name="back" />
        </button>
        <span class="small muted">{categoryInfo(m.category).label}</span>
        <span class="mission__count small muted" aria-hidden="true">
          {step >= 0 && xp === null ? `${step + 1}/${m.steps.length}` : ''}
        </span>
      </header>

      {xp !== null ? (
        <div class="mission__body mission__done">
          <Companion id={companion} height={130} mode="happy" talk={false} wear={getState().wearing} />
          <h2>Missão concluída!</h2>
          <p class="mission__note">{m.companionNote}</p>
          {fresh && (
            <div class="unlock-note unlock-note--big" role="status">
              <Companion id={fresh} height={96} mode="happy" talk={false} />
              <p>
                <strong>🌙 {getCompanion(fresh).name} foi desbloqueada!</strong> Agora ela pode ser sua companheira. Escolha em Companheiro, Trocar.
              </p>
            </div>
          )}
          {xp > 0 ? <p class="chip">+{xp} XP</p> : <p class="small muted">Você já fez esta missão hoje. Repetir também faz bem!</p>}
          <button type="button" class="btn btn--block btn--big" onClick={onClose}>
            Concluir
          </button>
        </div>
      ) : step < 0 ? (
        <div class="mission__body">
          <h2 class="mission__title">{m.title}</h2>
          <p class="muted">{m.summary}</p>
          <div class="row-gap">
            <span class="chip">
              {m.durationMinutes} min
            </span>
            <span class="chip">+{m.xpReward} XP</span>
            <span class="chip">{m.steps.length} passos</span>
          </div>
          <div class="safety" role="note">
            <strong>Antes de começar</strong>
            <p>{m.safetyNote}</p>
          </div>
          <button type="button" class="btn btn--block btn--big" onClick={() => setStep(0)}>
            Começar
          </button>
        </div>
      ) : (
        <div class="mission__body">
          <div class="mission__dots" aria-hidden="true">
            {m.steps.map((_, i) => (
              <i key={i} class={i <= step ? 'is-on' : ''} />
            ))}
          </div>
          <p class="mission__step" aria-live="polite" key={step}>
            {m.steps[step]}
          </p>
          {m.timedSteps?.[step] && <StepTimer key={`t${step}`} seconds={m.timedSteps[step]} />}
          <div class="mission__nav">
            <button type="button" class="btn btn--ghost btn--big" onClick={() => setStep(step - 1)} disabled={step === 0}>
              Voltar
            </button>
            {last ? (
              <button type="button" class="btn btn--big" onClick={finish}>
                Concluí
              </button>
            ) : (
              <button type="button" class="btn btn--big" onClick={() => setStep(step + 1)}>
                Próximo
              </button>
            )}
          </div>
          <p class="small muted center">Sem pressa. Se sentir dor, pare.</p>
        </div>
      )}
    </div>
  );
}

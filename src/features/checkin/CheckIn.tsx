import { useState } from 'preact/hooks';
import type { CompanionId } from '../../types';
import { CHECKIN, SUPPORT_TEXT, type CheckinOption } from '../../data/checkin';
import { getMission } from '../../data/missions';
import { getState, setState } from '../../hooks/useStore';
import { getCompanion } from '../../data/companions';
import { Icon } from '../../components/Icon';
import { Companion } from '../pet/Companion';
import '../missions/missions.css';

/**
 * Conversa com o companheiro: ele pergunta, a pessoa responde tocando em botões grandes.
 * As respostas levam a novas perguntas e, no fim, a uma missão sugerida (que também aparece no Início).
 */
export function CheckIn({ companion, onClose, onStart }: { companion: CompanionId; onClose: () => void; onStart: (missionId: string) => void }) {
  const [path, setPath] = useState<string[]>(['start']);
  const [result, setResult] = useState<CheckinOption | null>(null);
  const node = CHECKIN[path[path.length - 1]];
  const name = getCompanion(companion).name;

  const choose = (o: CheckinOption) => {
    if (o.next) setPath([...path, o.next]);
    else {
      setResult(o);
      if (o.missions?.length) setState({ suggested: o.missions[0] });
    }
  };
  const back = () => (result ? setResult(null) : setPath(path.slice(0, -1)));

  const missions = (result?.missions ?? []).map(getMission).filter((m) => !!m);
  const support = result?.support ? SUPPORT_TEXT[result.support] : null;
  const speech = support ? support.title : result ? (result.reply ?? 'Tenho uma sugestão para você.') : node.question;

  return (
    <div class="checkin">
      <header class="mission__top">
        <button type="button" class="icon-btn" onClick={onClose} aria-label="Fechar conversa">
          <Icon name="back" />
        </button>
        <span class="small muted">Conversa com {name}</span>
        <span />
      </header>

      <div class="checkin__pet">
        <Companion id={companion} height={110} mode={result && !support ? 'happy' : 'idle'} talk={false} wear={getState().wearing} />
      </div>
      <p class="checkin__speech" aria-live="polite">
        {speech}
      </p>

      {!result && (
        <div class="checkin__options">
          {node.options.map((o) => (
            <button key={o.label} type="button" class="checkin__opt" onClick={() => choose(o)}>
              {o.label}
            </button>
          ))}
        </div>
      )}

      {support && (
        <div class="checkin__support card">
          {support.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <div class="checkin__calls">
            {result?.support === 'crisis' && (
              <a class="btn btn--big" href="tel:188">
                Ligar para o CVV (188)
              </a>
            )}
            <a class="btn btn--ghost btn--big" href="tel:192">
              Ligar para o SAMU (192)
            </a>
            {result?.support === 'crisis' && (
              <button type="button" class="btn btn--ghost btn--big" onClick={() => onStart('anx-long-exhale')}>
                Respirar juntos agora
              </button>
            )}
          </div>
        </div>
      )}

      {result && !support && missions.length > 0 && (
        <div class="checkin__result">
          <button type="button" class="mission-card mission-card--main" onClick={() => onStart(missions[0]!.id)}>
            <span class="small">Missão sugerida · {missions[0]!.durationMinutes} min</span>
            <strong>{missions[0]!.title}</strong>
            <span class="small">{missions[0]!.summary}</span>
            <span class="mission-card__go">
              Começar <Icon name="play" size={18} />
            </span>
          </button>
          {missions.length > 1 && <p class="section-title">Outras opções</p>}
          {missions.slice(1).map((m) => (
            <button key={m!.id} type="button" class="mission-card" onClick={() => onStart(m!.id)}>
              <strong>{m!.title}</strong>
              <span class="small muted">
                {m!.durationMinutes} min · +{m!.xpReward} XP
              </span>
            </button>
          ))}
          <button type="button" class="btn btn--ghost btn--block" onClick={onClose}>
            Fazer depois (fica no Início)
          </button>
        </div>
      )}

      {result && !support && missions.length === 0 && (
        <button type="button" class="btn btn--block btn--big" onClick={onClose}>
          Fechar
        </button>
      )}

      {(path.length > 1 || result) && (
        <button type="button" class="btn btn--ghost checkin__back" onClick={back}>
          Voltar à pergunta anterior
        </button>
      )}
    </div>
  );
}

import { useEffect, useState } from 'preact/hooks';
import { Icon } from '../../components/Icon';
import { usePageVisible } from '../../hooks/useEnvironment';
import { bell, tick, useAmbience } from '../../services/sound';
import './breathing.css';

/**
 * Respiração 4-4: inspirar 4 s, expirar 4 s, sem prender o ar.
 * O círculo cresce e diminui no ritmo; o texto também é anunciado para leitores de tela.
 */
const PHASE = 4;

export function Breathing({ seconds = 60, onDone, onClose }: { seconds?: number; onDone: () => void; onClose: () => void }) {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(true);
  const visible = usePageVisible();
  const done = elapsed >= seconds;

  useEffect(() => {
    if (!running || done || !visible) return;
    const id = window.setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(id);
  }, [running, done, visible]);

  useEffect(() => {
    if (done) onDone();
  }, [done]);

  // sino no início de cada fase (inspirar / expirar)
  useEffect(() => {
    if (!running || !visible || done) return;
    // sino ao trocar de fase; um "toc" a cada segundo da contagem
    if (elapsed % PHASE === 0) bell(Math.floor(elapsed / PHASE) % 2 === 0 ? 'in' : 'out');
    else tick(elapsed % PHASE === PHASE - 1);
  }, [elapsed, running]);
  useAmbience(!done, visible);

  const inhale = Math.floor(elapsed / PHASE) % 2 === 0;
  const count = PHASE - (elapsed % PHASE);
  const remaining = Math.max(0, seconds - elapsed);

  return (
    <div class="breath">
      <button type="button" class="icon-btn breath__close" onClick={onClose} aria-label="Fechar">
        <Icon name="back" />
      </button>

      {!done ? (
        <>
          <p class="breath__hint">Respire pelo nariz, no seu ritmo. Sem prender o ar.</p>
          <div class={`breath__orb ${running && visible ? (inhale ? 'is-in' : 'is-out') : 'is-paused'}`}>
            <div class="breath__ring" />
            <div class="breath__core">
              <span class="breath__phase" aria-live="polite">
                {inhale ? 'Inspire' : 'Expire'}
              </span>
              <span class="breath__count" aria-hidden="true">
                {count}
              </span>
            </div>
          </div>
          <p class="breath__time">
            {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}
          </p>
          <button type="button" class="btn btn--ghost" onClick={() => setRunning((r) => !r)}>
            {running ? 'Pausar' : 'Continuar'}
          </button>
        </>
      ) : (
        <div class="breath__done">
          <h2>Muito bem.</h2>
          <p class="muted">Um minuto só seu. Perceba como o corpo está agora.</p>
          <button type="button" class="btn" onClick={onClose}>
            Concluir
          </button>
        </div>
      )}
      <p class="breath__note small muted">Se sentir tontura ou desconforto, pare e respire normalmente.</p>
    </div>
  );
}

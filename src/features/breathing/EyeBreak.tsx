import { useEffect, useState } from 'preact/hooks';
import { Icon } from '../../components/Icon';
import { usePageVisible } from '../../hooks/useEnvironment';
import { tick, useAmbience } from '../../services/sound';
import './breathing.css';

/** Pausa visual de 20 segundos (regra 20-20-20). */
export function EyeBreak({ seconds = 20, onDone, onClose }: { seconds?: number; onDone: () => void; onClose: () => void }) {
  const [left, setLeft] = useState(seconds);
  const visible = usePageVisible();
  useAmbience(true, visible);

  useEffect(() => {
    // conta só enquanto o app está visível
    if (left <= 0 || !visible) return;
    const id = window.setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(id);
  }, [left, visible]);

  useEffect(() => {
    if (left === 0) onDone();
    else if (left < seconds && visible) tick(left <= 3);
  }, [left]);

  return (
    <div class="breath">
      <button type="button" class="icon-btn breath__close" onClick={onClose} aria-label="Fechar">
        <Icon name="back" />
      </button>
      {left > 0 ? (
        <>
          <h2>Olhe para longe</h2>
          <p class="breath__hint">Escolha um ponto distante, como uma janela ou o fim de um corredor, e deixe os olhos descansarem. Pisque devagar.</p>
          <div class="breath__orb is-paused">
            <div class="breath__ring" />
            <div class="breath__core" style={{ transform: 'scale(1)' }}>
              <span class="breath__count" aria-live="polite">
                {left}
              </span>
            </div>
          </div>
        </>
      ) : (
        <div class="breath__done">
          <h2>Olhos descansados.</h2>
          <p class="muted">Repita sempre que lembrar, a cada 20 minutos de tela.</p>
          <button type="button" class="btn" onClick={onClose}>
            Concluir
          </button>
        </div>
      )}
    </div>
  );
}

import { useEffect, useState } from 'preact/hooks';
import { usePageVisible } from '../../hooks/useEnvironment';
import { bell, tick } from '../../services/sound';

/** Cronômetro de um passo: a pessoa toca para começar; ao terminar, vibra de leve (se o aparelho permitir). */
export function StepTimer({ seconds }: { seconds: number }) {
  const [left, setLeft] = useState<number | null>(null);
  const visible = usePageVisible();

  useEffect(() => {
    if (left === null || left <= 0 || !visible) return;
    const t = window.setTimeout(() => setLeft((l) => (l ?? 1) - 1), 1000);
    return () => clearTimeout(t);
  }, [left, visible]);

  useEffect(() => {
    if (left !== null && left > 0) tick(left <= 3);
    if (left === 0) {
      bell('in');
      try {
        navigator.vibrate?.(180);
      } catch {
        /* sem vibração */
      }
    }
  }, [left]);

  const fmt = (n: number) => (n >= 60 ? `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}` : `${n} s`);

  if (left === null)
    return (
      <button type="button" class="btn btn--ghost timer-btn" onClick={() => setLeft(seconds)}>
        Contar {fmt(seconds)}
      </button>
    );

  const pct = ((seconds - left) / seconds) * 100;
  return (
    <div class={`timer ${left === 0 ? 'is-done' : ''}`} role="timer" aria-live="polite">
      <div class="timer__ring" style={{ '--p': `${pct}%` } as Record<string, string>}>
        <span>{left === 0 ? 'Pronto' : fmt(left)}</span>
      </div>
      {left === 0 && (
        <button type="button" class="btn btn--ghost btn--sm" onClick={() => setLeft(seconds)}>
          Contar de novo
        </button>
      )}
    </div>
  );
}

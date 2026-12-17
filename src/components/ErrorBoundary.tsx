import type { ComponentChildren } from 'preact';
import { useErrorBoundary } from 'preact/hooks';
import { LogoMark } from './Logo';

/** Se uma tela falhar, mostra uma mensagem calma em vez de uma página em branco. Nenhum dado é perdido. */
export function ErrorBoundary({ children }: { children: ComponentChildren }) {
  const [error, reset] = useErrorBoundary();
  if (!error) return <>{children}</>;
  return (
    <div class="page error-screen" role="alert">
      <LogoMark size={56} />
      <h1>Algo não saiu como esperado</h1>
      <p class="muted">Seu progresso continua guardado. Tente de novo.</p>
      <div class="row-gap">
        <button type="button" class="btn" onClick={reset}>
          Tentar de novo
        </button>
        <button type="button" class="btn btn--ghost" onClick={() => location.reload()}>
          Recarregar
        </button>
      </div>
    </div>
  );
}

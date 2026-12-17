import { useStore } from '../hooks/useStore';

/**
 * Estrelinha de novidade: indica uma função nova ou onde tocar.
 * Some sozinha depois que a pessoa usa aquela função (markSeen).
 * Pulsa devagar; com "animações reduzidas" fica parada.
 */
export function NewStar({ id, label = 'Novidade', inline = false }: { id: string; label?: string; inline?: boolean }) {
  const s = useStore();
  if (s.seen.includes(id)) return null;
  return (
    <span class={`new-star ${inline ? 'new-star--inline' : ''}`} role="img" aria-label={label}>
      <svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true">
        <path d="M12 2.5l2.7 6.1 6.6.6-5 4.4 1.5 6.5L12 16.7l-5.8 3.4 1.5-6.5-5-4.4 6.6-.6z" />
      </svg>
    </span>
  );
}

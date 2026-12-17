import type { ActivityId } from '../app';
import { ACTIVITIES } from '../data/activities';
import { Icon } from '../components/Icon';

const RUNNABLE: Record<string, ActivityId> = { 'respirar-4-4': 'respirar', 'pausa-visual': 'olhos' };

export function SelfCare({ onActivity }: { onActivity: (a: ActivityId) => void }) {
  const groups = ['Respirar', 'Pausar', 'Mover', 'Refletir'] as const;
  return (
    <div class="page">
      <header class="page-head">
        <div>
          <h1>Autocuidado</h1>
          <p>Pequenas práticas para o dia a dia. Escolha uma e faça no seu tempo.</p>
        </div>
      </header>

      <button type="button" class="hero-card" onClick={() => onActivity('respirar')}>
        <span class="hero-card__orb" aria-hidden="true" />
        <span class="hero-card__text">
          <span class="small">1 minuto</span>
          <strong>Respiração 4-4</strong>
          <span class="small">Inspire em 4, expire em 4, sem prender o ar.</span>
        </span>
        <span class="hero-card__play" aria-hidden="true">
          <Icon name="play" size={20} />
        </span>
      </button>

      {groups.map((g) => (
        <section class="section" key={g}>
          <h2 class="section-title">{g}</h2>
          <div class="card list">
            {ACTIVITIES.filter((a) => a.group === g).map((a) => (
              <button
                key={a.id}
                type="button"
                class="list-row"
                disabled={!a.ready}
                onClick={() => RUNNABLE[a.id] && onActivity(RUNNABLE[a.id])}
              >
                <span class="row-icon">
                  <Icon name={a.icon} />
                </span>
                <span class="grow">
                  <strong>{a.title}</strong>
                  <span class="muted small block">{a.desc}</span>
                </span>
                {a.ready ? <span class="small muted">{a.minutes}</span> : <span class="chip chip--soon">Em breve</span>}
              </button>
            ))}
          </div>
        </section>
      ))}
      <p class="disclaimer">As práticas são sugestões de bem-estar e não substituem orientação profissional.</p>
    </div>
  );
}

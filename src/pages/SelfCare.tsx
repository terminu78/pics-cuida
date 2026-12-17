import type { ActivityId } from '../app';
import { ACTIVITIES } from '../data/activities';
import { useEffect, useState } from 'preact/hooks';
import { Icon } from '../components/Icon';
import { NewStar } from '../components/NewStar';
import { MISSION_CATEGORIES, missionsByCategory } from '../data/missions';
import { markSeen, useStore } from '../hooks/useStore';
import type { MissionCategory } from '../types/missions';
import '../features/missions/missions.css';

const RUNNABLE: Record<string, ActivityId> = { 'respirar-4-4': 'respirar', 'pausa-visual': 'olhos' };

export function SelfCare({ onActivity, onMission }: { onActivity: (a: ActivityId) => void; onMission: (id: string) => void }) {
  const st = useStore();
  const [cat, setCat] = useState<MissionCategory>('neck');
  // o usuário chegou às missões: a estrelinha da navegação some (a da seção fica até tocar numa missão)
  useEffect(() => markSeen('missoes'), []);
  const open = (id: string) => {
    markSeen('missoes-lista');
    onMission(id);
  };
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

      <section class="section">
        <h2 class="section-title">
          Missões
          <NewStar id="missoes-lista" inline label="Novidade: missões" />
        </h2>
        <p class="small muted">Escolha um tema e toque numa missão. Cada uma leva de 1 a 3 minutos.</p>
        <div class="chips-scroll cats" role="tablist" aria-label="Temas das missões">
          {MISSION_CATEGORIES.map((c) => (
            <button key={c.id} type="button" role="tab" aria-selected={cat === c.id} class={`filter ${cat === c.id ? 'is-on' : ''}`} onClick={() => setCat(c.id)}>
              {c.label}
            </button>
          ))}
        </div>
        <p class="small muted mt">{MISSION_CATEGORIES.find((c) => c.id === cat)!.description}</p>
        <div class="card list mt">
          {missionsByCategory(cat).map((m) => {
            const done = st.missionsToday.includes(m.id);
            return (
              <button key={m.id} type="button" class="list-row" onClick={() => open(m.id)}>
                <span class="row-icon">
                  <Icon name={done ? 'check' : 'sparkle'} />
                </span>
                <span class="grow">
                  <strong>{m.title}</strong>
                  <span class="muted small block">{m.summary}</span>
                </span>
                <span class="small muted">{done ? 'Feita hoje' : `${m.durationMinutes} min`}</span>
              </button>
            );
          })}
        </div>
      </section>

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

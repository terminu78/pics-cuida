import { useStore } from '../hooks/useStore';
import { DAILY_TASKS, REGIONS, XP_PER_LEVEL, levelOf } from '../data/activities';
import { completeTask, undoTask } from '../services/progress';
import { Icon } from '../components/Icon';
import { BADGES } from '../data/badges';


export function Journey() {
  const s = useStore();
  const level = levelOf(s.xp);
  const inLevel = s.xp % XP_PER_LEVEL;

  return (
    <div class="page">
      <header class="page-head">
        <div>
          <h1>Minha jornada</h1>
          <p>Tudo aqui é opcional. Seu progresso nunca diminui por ausência.</p>
        </div>
      </header>

      <div class="card level">
        <div class="level__badge">
          <span class="small">Nível</span>
          <strong>{level}</strong>
        </div>
        <div class="grow">
          <div class="level__row">
            <strong>{inLevel} / {XP_PER_LEVEL} XP</strong>
            <span class="small muted">{s.xp} XP no total</span>
          </div>
          <div class="progress" role="progressbar" aria-valuemin={0} aria-valuemax={XP_PER_LEVEL} aria-valuenow={inLevel} aria-label="Progresso do nível">
            <span style={{ width: `${(inLevel / XP_PER_LEVEL) * 100}%` }} />
          </div>
        </div>
      </div>

      <section class="section">
        <h2 class="section-title">Tarefas de hoje</h2>
        <div class="card list">
          {DAILY_TASKS.map((t) => {
            const done = s.doneToday.includes(t.id);
            return (
              <button
                key={t.id}
                type="button"
                class={`list-row task ${done ? 'is-done' : ''}`}
                role="checkbox"
                aria-checked={done}
                onClick={() => (done ? undoTask(t.id) : completeTask(t.id))}
              >
                <span class="task__check" aria-hidden="true">
                  {done && <Icon name="check" size={18} />}
                </span>
                <span class="grow">{t.title}</span>
                <span class="small muted">+{t.xp} XP</span>
              </button>
            );
          })}
        </div>
      </section>

      <section class="section">
        <h2 class="section-title">Conquistas</h2>
        <div class="badges">
          {BADGES.map((b) => {
            const got = s.badges.includes(b.id);
            return (
              <div key={b.id} class={`badge ${got ? 'is-got' : ''}`}>
                <span class="badge__icon">
                  <Icon name={got ? b.icon : 'lock'} />
                </span>
                <span class="small">{b.name}</span>
              </div>
            );
          })}
        </div>
      </section>

      <section class="section">
        <h2 class="section-title">Regiões</h2>
        <div class="regions">
          {REGIONS.map((r) => {
            const open = level >= r.level;
            return (
              <div key={r.id} class={`region region--${r.id} ${open ? 'is-open' : ''}`}>
                <span class="region__art" aria-hidden="true" />
                <strong>{r.name}</strong>
                <span class="small muted">{open ? 'Disponível' : `Nível ${r.level}`}</span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

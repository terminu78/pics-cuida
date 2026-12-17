import { markSeen, setState, useStore } from '../hooks/useStore';
import { DAILY_TASKS, XP_PER_LEVEL, levelOf } from '../data/activities';
import { SCENES } from '../data/scenes';
import { Landscape } from '../components/Landscape';
import { NewStar } from '../components/NewStar';
import { useNow } from '../hooks/useEnvironment';
import { useDiary } from '../services/diary';
import { MoodFace } from '../features/diary/Diary';
import { completeTask, undoTask } from '../services/progress';
import { Icon } from '../components/Icon';
import { BADGES } from '../data/badges';

export function Journey({ onDiary }: { onDiary: () => void }) {
  const s = useStore();
  const now = useNow();
  const diary = useDiary();
  const last = diary.entries[0];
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

      <button type="button" class="card diary-card has-star" onClick={() => (markSeen('diario'), onDiary())}>
        <span class="diary-card__face" aria-hidden="true">
          {last ? <MoodFace mood={last.mood} size={40} /> : <Icon name="pen" />}
        </span>
        <span class="grow">
          <strong>Diário de humor</strong>
          <span class="muted small block">
            {diary.status === 'locked' ? 'Protegido com senha. Toque para abrir.' : last ? 'Toque para registrar como você está.' : 'Registre como você está, só para você.'}
          </span>
        </span>
        <Icon name={diary.status === 'locked' ? 'lock' : 'play'} size={18} />
        <NewStar id="diario" label="Novidade: diário de humor" />
      </button>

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
        <h2 class="section-title">
          Regiões
          <NewStar id="regioes" inline label="Novidade: escolha o cenário do Início" />
        </h2>
        <p class="small muted">Escolha o cenário do Início. Novas regiões abrem conforme você sobe de nível.</p>
        <div class="regions" role="radiogroup" aria-label="Cenário do Início">
          {SCENES.map((r) => {
            const open = level >= r.level;
            const on = s.scene === r.id;
            return (
              <button
                key={r.id}
                type="button"
                role="radio"
                aria-checked={on}
                aria-disabled={!open}
                class={`region ${open ? 'is-open' : ''} ${on ? 'is-on' : ''}`}
                onClick={() => {
                  markSeen('regioes');
                  if (open) setState({ scene: r.id });
                }}
              >
                <Landscape date={now} scene={r.id} class="region__art" />
                <strong>{r.name}</strong>
                <span class="small muted">{on ? 'No Início agora' : open ? r.desc : `Abre no nível ${r.level}`}</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

import type { CompanionId } from '../types';
import { COMPANIONS, isUnlocked, poseUrl } from '../data/companions';
import { useStore } from '../hooks/useStore';

export function CompanionPicker({ value, onChange }: { value: CompanionId; onChange: (id: CompanionId) => void }) {
  const s = useStore();
  const sel = COMPANIONS.find((c) => c.id === value)!;
  return (
    <div class="picker">
      <div class="picker__grid" role="radiogroup" aria-label="Companheiros">
        {COMPANIONS.map((c) => {
          const open = isUnlocked(c.id, s.missionsTotal);
          return (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={c.id === value}
              aria-disabled={!open}
              aria-label={open ? c.name : `${c.name}, bloqueada: ${Math.min(s.missionsTotal, c.unlockAt!)} de ${c.unlockAt} missões`}
              class={`picker__item ${c.id === value ? 'is-selected' : ''} ${open ? '' : 'is-locked'}`}
              onClick={() => open && onChange(c.id)}
            >
              <img src={poseUrl(c.id, c.id === value ? 'feliz' : 'parado')} alt="" width={84} height={84} decoding="async" />
              <span>{c.name}</span>
              {!open && (
                <span class="picker__lock small">
                  🔒 {Math.min(s.missionsTotal, c.unlockAt!)}/{c.unlockAt} missões
                </span>
              )}
            </button>
          );
        })}
      </div>
      <div class="picker__about card" aria-live="polite">
        <h3>{sel.name}</h3>
        <p class="chip">{sel.traits}</p>
        <p class="muted small">{sel.about}</p>
      </div>
      {COMPANIONS.filter((c) => !isUnlocked(c.id, s.missionsTotal)).map((c) => (
        <p key={c.id} class="small muted">
          {c.name} vira companheira quando você completar {c.unlockAt} missões. Enquanto isso, ela visita a Minha casa {c.nightOnly ? 'à noite' : 'de vez em quando'}.
        </p>
      ))}
    </div>
  );
}

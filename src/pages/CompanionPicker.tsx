import type { CompanionId } from '../types';
import { COMPANIONS, poseUrl } from '../data/companions';

export function CompanionPicker({ value, onChange }: { value: CompanionId; onChange: (id: CompanionId) => void }) {
  const sel = COMPANIONS.find((c) => c.id === value)!;
  return (
    <div class="picker">
      <div class="picker__grid" role="radiogroup" aria-label="Companheiros">
        {COMPANIONS.map((c) => (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={c.id === value}
            class={`picker__item ${c.id === value ? 'is-selected' : ''}`}
            onClick={() => onChange(c.id)}
          >
            <img src={poseUrl(c.id, c.id === value ? 'feliz' : 'parado')} alt="" width={84} height={84} decoding="async" />
            <span>{c.name}</span>
          </button>
        ))}
      </div>
      <div class="picker__about card" aria-live="polite">
        <h3>{sel.name}</h3>
        <p class="chip">{sel.traits}</p>
        <p class="muted small">{sel.about}</p>
      </div>
    </div>
  );
}

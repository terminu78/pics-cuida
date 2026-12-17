import { useState } from 'preact/hooks';
import type { CompanionId, PetMode } from '../types';
import { setState, useStore } from '../hooks/useStore';
import { getPeriod, useNow } from '../hooks/useEnvironment';
import { getCompanion } from '../data/companions';
import { Landscape } from '../components/Landscape';
import { Icon } from '../components/Icon';
import { Companion } from '../features/pet/Companion';
import { CompanionPicker } from './CompanionPicker';

const MODES: { id: PetMode; label: string }[] = [
  { id: 'idle', label: 'Parado' },
  { id: 'happy', label: 'Feliz' },
  { id: 'play', label: 'Brincar' },
  { id: 'sleep', label: 'Dormir' },
];

export function MyCompanion({ reduce }: { reduce: boolean }) {
  const s = useStore();
  const period = getPeriod(useNow(), s.nightStart);
  const [mode, setMode] = useState<PetMode>('idle');
  const [swap, setSwap] = useState(false);
  const [pick, setPick] = useState<CompanionId>(s.companion!);
  const info = getCompanion(s.companion!);

  if (swap)
    return (
      <div class="page">
        <header class="page-head">
          <div>
            <h1>Trocar companheiro</h1>
            <p>Seu nível, XP e conquistas continuam iguais.</p>
          </div>
        </header>
        <CompanionPicker value={pick} onChange={setPick} />
        <div class="onb-step__footer">
          <button type="button" class="btn btn--block" onClick={() => (setState({ companion: pick }), setSwap(false))}>
            Escolher {getCompanion(pick).name}
          </button>
          <button type="button" class="btn btn--ghost btn--block" onClick={() => setSwap(false)}>
            Cancelar
          </button>
        </div>
      </div>
    );

  return (
    <div>
      <Landscape period={period} class="pet-stage">
        <div class="pet-stage__pet">
          <Companion id={s.companion!} height={150} mode={mode} />
        </div>
      </Landscape>
      <div class="page">
        <div class="segmented" role="radiogroup" aria-label="Animação">
          {MODES.map((m) => (
            <button key={m.id} type="button" role="radio" aria-checked={mode === m.id} class={mode === m.id ? 'is-on' : ''} onClick={() => setMode(m.id)}>
              {m.label}
            </button>
          ))}
        </div>
        {reduce && <p class="small muted center mt">Animações reduzidas estão ligadas.</p>}

        <section class="section card">
          <div class="row-between">
            <h2>{info.name}</h2>
            <button type="button" class="btn btn--ghost btn--sm" onClick={() => (setPick(s.companion!), setSwap(true))}>
              <Icon name="swap" size={18} /> Trocar
            </button>
          </div>
          <p class="chip mt">{info.traits}</p>
          <p class="muted mt">{info.about}</p>
          <p class="small muted mt">Toque no {info.name.toLowerCase()} para interagir.</p>
        </section>

        <section class="section">
          <h2 class="section-title">Acessórios</h2>
          <div class="badges">
            {['Lenço', 'Chapéu de palha', 'Cachecol', 'Mochila'].map((a) => (
              <div key={a} class="badge">
                <span class="badge__icon">
                  <Icon name="lock" />
                </span>
                <span class="small">{a}</span>
              </div>
            ))}
          </div>
          <p class="small muted mt">Em breve: desbloqueie acessórios com as moedas da jornada.</p>
        </section>

        <section class="section">
          <h2 class="section-title">Minijogos</h2>
          <div class="card list">
            {['Encontre na paisagem', 'Colete folhas', 'Memória da natureza'].map((g) => (
              <div key={g} class="list-row">
                <span class="row-icon">
                  <Icon name="sparkle" />
                </span>
                <span class="grow">{g}</span>
                <span class="chip chip--soon">Em breve</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

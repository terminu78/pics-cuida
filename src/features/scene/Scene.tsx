import { useEffect, useState } from 'preact/hooks';
import { PLANT_STAGES, plantStage } from '../../data/plant';
import './scene.css';

/* Objetos do cenário do Início. Tudo em SVG pequeno, desenhado aqui (sem imagens extras). */

const leaf = (x: number, y: number, ang: number, s: number, key: string, c: string) => (
  <path key={key} transform={`translate(${x} ${y}) rotate(${ang})`} d={`M0 0Q${s * 0.5} ${-s * 0.42} ${s} 0Q${s * 0.5} ${s * 0.42} 0 0Z`} fill={c} />
);

/** Altura do caule e folhas de cada estágio (0 = semente … 4 = florida). */
const STEM = [0, 9, 17, 25, 29];
const LEAVES: [number, number, number, number][][] = [
  [],
  [[0.9, -30, 7, 0], [0.9, 210, 7, 1]],
  [[0.55, -25, 8, 0], [0.75, 205, 8, 1], [1, -40, 7, 0], [1, 220, 7, 1]],
  [[0.35, -20, 10, 0], [0.5, 200, 10, 1], [0.7, -30, 9, 0], [0.82, 210, 9, 1], [1, -45, 8, 0], [1, 225, 8, 1]],
  [[0.35, -20, 10, 0], [0.5, 200, 10, 1], [0.7, -30, 9, 0], [0.82, 210, 9, 1], [0.95, -45, 8, 0], [0.95, 225, 8, 1]],
];

function PlantArt({ stage }: { stage: number }) {
  const h = STEM[stage];
  const top = 44 - h;
  return (
    <svg class="plant__art" key={stage} viewBox="0 0 40 62" width="56" height="87" aria-hidden="true">
      {h > 0 && <path d={`M20 45Q17.5 ${44 - h / 2} 20 ${top}`} stroke="#6E8F5E" stroke-width="1.6" fill="none" stroke-linecap="round" />}
      {LEAVES[stage].map(([f, ang, s, side], i) => leaf(20 - (side ? 0.4 : -0.4), 44 - h * f, ang, s, `l${i}`, i % 2 ? '#A9C79A' : '#8DB487'))}
      {stage === 0 && leaf(19.5, 44, -60, 4, 'seed', '#A9C79A')}
      {stage === 4 && (
        <g transform={`translate(20 ${top - 1})`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 3} cy={Math.sin((a * Math.PI) / 180) * 3} r="2.6" fill="#F2B8C6" />
          ))}
          <circle r="1.9" fill="#F3D27A" />
        </g>
      )}
      {/* vaso de barro */}
      <ellipse cx="20" cy="45" rx="10" ry="1.8" fill="#5B4636" />
      <path d="M10.5 47.5H29.5L27.6 61H12.4Z" fill="#C98B6B" />
      <rect x="8.5" y="44.6" width="23" height="4.4" rx="1.6" fill="#B9775A" />
    </svg>
  );
}

export function Plant({ water, watering, onTap }: { water: number; watering: boolean; onTap: () => void }) {
  const stage = plantStage(water);
  return (
    <button type="button" class="plant" onClick={onTap} aria-label={`Plantinha (${PLANT_STAGES[stage].name}): toque para regar`}>
      <PlantArt stage={stage} />
      {watering && (
        <span class="plant__can" aria-hidden="true">
          <svg viewBox="0 0 36 28" width="36" height="28">
            <path d="M7 9a5 5 0 0 1 10 0" stroke="#5F7E92" stroke-width="2" fill="none" />
            <rect x="4" y="9" width="17" height="15" rx="3" fill="#7E9BAE" />
            <path d="M20 15L31 7" stroke="#7E9BAE" stroke-width="3" stroke-linecap="round" />
            <rect x="29" y="4.5" width="5" height="4" rx="1" transform="rotate(-35 31 6.5)" fill="#5F7E92" />
          </svg>
          <i />
          <i />
          <i />
        </span>
      )}
    </button>
  );
}

export function Ball({ x, rot, ms, onTap }: { x: number; rot: number; ms: number; onTap: () => void }) {
  return (
    <button type="button" class="ball" style={{ left: `${x}%`, transitionDuration: `${ms}ms` }} onClick={onTap} aria-label="Bolinha: toque para jogar">
      <span class="ball__shadow" />
      <svg class="ball__in" viewBox="0 0 22 22" width="22" height="22" style={{ transform: `rotate(${rot}deg)`, transitionDuration: `${ms}ms` }} aria-hidden="true">
        <circle cx="11" cy="11" r="10" fill="#F3D9A8" />
        <path d="M2.2 8.2C6 10 16 10 19.8 8.2M2.2 13.8C6 12 16 12 19.8 13.8" stroke="#54758D" stroke-width="2" fill="none" />
        <circle cx="11" cy="11" r="10" fill="none" stroke="#C9A66B" stroke-width="1" />
      </svg>
    </button>
  );
}

/** Borboleta que passeia de dia. Ao toque, voa para longe e volta depois de um tempo. */
export function Butterfly({ onTap }: { onTap: () => void }) {
  const [phase, setPhase] = useState<'fly' | 'flee' | 'gone'>('fly');
  useEffect(() => {
    if (phase === 'fly') return;
    const t = window.setTimeout(() => setPhase(phase === 'flee' ? 'gone' : 'fly'), phase === 'flee' ? 1300 : 30_000);
    return () => clearTimeout(t);
  }, [phase]);
  if (phase === 'gone') return null;
  return (
    <div class="scene-air" aria-hidden={phase === 'flee'}>
      <button
        type="button"
        class={`bfly ${phase === 'flee' ? 'is-flee' : ''}`}
        aria-label="Borboleta: toque para brincar"
        onClick={() => {
          if (phase !== 'fly') return;
          setPhase('flee');
          onTap();
        }}
      >
        <svg class="bfly__in" viewBox="0 0 24 20" width="24" height="20" aria-hidden="true">
          <g class="bfly__wing">
            <path d="M12 10C8 2 1 2 2 8c.5 3 5 4 10 2zM12 10c-4 1-8 3-6 7 2 2 5-1 6-7z" fill="#F2B8C6" />
          </g>
          <g class="bfly__wing bfly__wing--r">
            <path d="M12 10c4-8 11-8 10-2-.5 3-5 4-10 2zM12 10c4 1 8 3 6 7-2 2-5-1-6-7z" fill="#F2B8C6" />
          </g>
          <rect x="11.2" y="5" width="1.6" height="11" rx="0.8" fill="#405E50" />
        </svg>
      </button>
    </div>
  );
}

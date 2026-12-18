import { useState } from 'preact/hooks';
import type { CompanionId, FloorId, PetMode } from '../types';
import { setState, useStore } from '../hooks/useStore';
import { useNow } from '../hooks/useEnvironment';
import { callName, getCompanion, isUnlocked } from '../data/companions';
import { Landscape } from '../components/Landscape';
import { Icon } from '../components/Icon';
import { Companion } from '../features/pet/Companion';
import { CompanionPicker } from './CompanionPicker';
import { NewStar } from '../components/NewStar';
import { GAMES, type GameId } from '../features/games/Games';
import { NatureIcon } from '../features/games/NatureIcon';
import { markSeen } from '../hooks/useStore';
import { ACCESSORIES, COINS, accessoryUrl } from '../data/accessories';
import { buyAccessory, toggleWear } from '../services/progress';

const FLOORS: { id: FloorId; label: string }[] = [
  { id: 'grama', label: 'Grama' },
  { id: 'calcada', label: 'Calçada' },
  { id: 'madeira', label: 'Madeira' },
];

const PET_HOME: Record<CompanionId, string> = {
  cachorro: 'Um parque com casinha de madeira, bancos e bebedouro.',
  tatu: 'Uma toca no chão da floresta de árvores altas.',
  andorinha: 'Uma casinha de passarinho nos galhos de uma árvore.',
  preguica: 'Uma rede no galho de uma árvore, com o rio ao fundo.',
  gato: 'A janela de um prédio, com manta e plantinha.',
  noa: 'Um apartamento azul com vista para a cidade à noite.',
};

const MODES: { id: PetMode; label: string }[] = [
  { id: 'idle', label: 'Parado' },
  { id: 'happy', label: 'Feliz' },
  { id: 'play', label: 'Brincar' },
  { id: 'sleep', label: 'Dormir' },
];

export function MyCompanion({ reduce, onPetHome, onGame }: { reduce: boolean; onPetHome: () => void; onGame: (g: GameId) => void }) {
  const s = useStore();
  const noaOpen = isUnlocked('noa', s.missionsTotal);
  const now = useNow();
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
      <Landscape date={now} scene={s.scene} floor={s.floor} class="pet-stage">
        <div class="pet-stage__pet">
          <Companion id={s.companion!} height={150} mode={mode} wear={s.wearing} />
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

        <button type="button" class="card house-card mt has-star" onClick={() => (markSeen('toca'), onPetHome())}>
          <span class="diary-card__face" aria-hidden="true">
            <Icon name="home" />
          </span>
          <span class="grow">
            <strong>Casa de {info.name}</strong>
            <span class="muted small block">{PET_HOME[s.companion!]}</span>
          </span>
          <Icon name="play" size={18} />
          <NewStar id="toca" label="Novidade: conheça a casa do companheiro" />
        </button>

        <h2 class="section-title mt">
          Chão do companheiro
          <NewStar id="chao" inline label="Novidade: escolha o chão" />
        </h2>
        <div class="segmented" role="radiogroup" aria-label="Chão do companheiro">
          {FLOORS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="radio"
              aria-checked={s.floor === f.id}
              class={s.floor === f.id ? 'is-on' : ''}
              onClick={() => (markSeen('chao'), setState({ floor: f.id }))}
            >
              {f.label}
            </button>
          ))}
        </div>

        <section class="section card">
          <div class="row-between">
            <h2>{info.name}</h2>
            <button type="button" class="btn btn--ghost btn--sm has-star" onClick={() => (setPick(s.companion!), setSwap(true), noaOpen && markSeen('noa'))}>
              <Icon name="swap" size={18} /> Trocar
              {noaOpen && s.companion !== 'noa' && <NewStar id="noa" label="Novidade: a Noa pode ser sua companheira" />}
            </button>
          </div>
          {noaOpen && s.companion !== 'noa' && !s.seen.includes('noa') && (
            <p class="unlock-note mt" role="status">
              🌙 Você completou {getCompanion('noa').unlockAt} missões! A Noa agora pode ser sua companheira. Toque em Trocar.
            </p>
          )}
          <p class="chip mt">{info.traits}</p>
          <p class="muted mt">{info.about}</p>
          <p class="small muted mt">Toque {info.person ? 'na' : 'no'} {callName(info)} para interagir.</p>
        </section>

        <section class="section" onClick={() => markSeen('acessorios')}>
          <h2 class="section-title">
            Acessórios
            <NewStar id="acessorios" inline label="Novidade: acessórios para o companheiro" />
          </h2>
          {info.noWear ? (
            <p class="muted">
              {info.name} tem o estilo dela e não usa acessórios. Os seus ficam guardados para quando trocar de companheiro.
            </p>
          ) : (
          <>
          <p class="coins" aria-live="polite">
            <Icon name="coin" size={22} /> <strong>{s.coins}</strong> {s.coins === 1 ? 'moeda' : 'moedas'}
          </p>
          <div class="shop">
            {ACCESSORIES.map((a) => {
              const has = s.owned.includes(a.id);
              const on = s.wearing.includes(a.id);
              const missing = a.price - s.coins;
              return (
                <div key={a.id} class={`card shop__item ${on ? 'is-on' : ''}`}>
                  <img src={accessoryUrl(a.id)} alt="" width={96} height={Math.round((96 * a.size[1]) / a.size[0])} loading="lazy" decoding="async" />
                  <strong>{a.name}</strong>
                  {has ? (
                    <button type="button" class={`btn btn--sm ${on ? 'btn--ghost' : ''}`} aria-pressed={on} onClick={() => toggleWear(a.id)}>
                      {on ? 'Tirar' : 'Usar'}
                    </button>
                  ) : missing > 0 ? (
                    <span class="small muted">
                      <Icon name="coin" size={16} /> {a.price} · faltam {missing}
                    </span>
                  ) : (
                    <button type="button" class="btn btn--sm" onClick={() => buyAccessory(a.id)}>
                      Comprar por {a.price}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          </>
          )}
          <p class="small muted mt">
            Ganhe moedas cuidando de você: tarefa do dia +{COINS.task}, missão +{COINS.mission}, regar a planta +{COINS.water} e cada nível novo +{COINS.level}. Moedas nunca somem por ausência.
          </p>
        </section>

        <section class="section">
          <h2 class="section-title">
            Minijogos
            <NewStar id="jogos" inline label="Novidade: minijogos" />
          </h2>
          <p class="small muted">Jogos calmos, sem tempo e sem perder. As 3 primeiras partidas do dia dão moedas.</p>
          <div class="game-list mt">
            {GAMES.map((g, k) => (
              <button key={g.id} type="button" class="card game-row" onClick={() => (markSeen('jogos'), onGame(g.id))}>
                <span class="diary-card__face" aria-hidden="true">
                  <NatureIcon id={(['passaro', 'folha', 'flor'] as const)[k]} size={32} />
                </span>
                <span class="grow">
                  <strong>{g.name}</strong>
                  <span class="muted small block">{g.desc}</span>
                </span>
                <Icon name="play" size={18} />
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

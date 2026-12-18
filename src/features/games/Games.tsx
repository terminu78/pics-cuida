import type { ComponentChildren } from 'preact';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { CompanionId } from '../../types';
import { getState, useStore } from '../../hooks/useStore';
import { useNow, usePageVisible } from '../../hooks/useEnvironment';
import { getCompanion } from '../../data/companions';
import { COINS, GAME_REWARDS_PER_DAY } from '../../data/accessories';
import { finishGame } from '../../services/progress';
import { tick, useAmbience } from '../../services/sound';
import { Landscape } from '../../components/Landscape';
import { Icon } from '../../components/Icon';
import { Companion } from '../pet/Companion';
import { NATURE_NAMES, NatureIcon, type NatureId } from './NatureIcon';
import '../missions/missions.css';
import './games.css';

/**
 * Minijogos calmos: sem cronômetro, sem "perder", alvos grandes.
 * As primeiras partidas do dia dão algumas moedas; depois continuam valendo pela diversão.
 */
export type GameId = 'memoria' | 'folhas' | 'encontre';
export const GAMES: { id: GameId; name: string; desc: string }[] = [
  { id: 'encontre', name: 'Encontre na paisagem', desc: 'Ache 5 coisinhas escondidas no cenário.' },
  { id: 'folhas', name: 'Colete folhas', desc: 'Toque nas folhas que caem devagar.' },
  { id: 'memoria', name: 'Memória da natureza', desc: 'Encontre os pares de cartas.' },
];

const shuffle = <T,>(a: T[]) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

function Shell({ title, onClose, children }: { title: string; onClose: () => void; children: ComponentChildren }) {
  return (
    <div class="checkin game">
      <header class="mission__top">
        <button type="button" class="icon-btn" onClick={onClose} aria-label="Sair do jogo">
          <Icon name="back" />
        </button>
        <span class="small muted">{title}</span>
        <span />
      </header>
      {children}
    </div>
  );
}

function Done({ text, onAgain, onClose }: { text: string; onAgain: () => void; onClose: () => void }) {
  const s = useStore();
  const [coins] = useState(() => finishGame());
  const name = getCompanion(s.companion as CompanionId).name;
  return (
    <div class="mission__done game__done">
      <Companion id={s.companion as CompanionId} height={130} mode="happy" talk={false} wear={s.wearing} />
      <h2>{text}</h2>
      <p class="mission__note">
        {coins > 0 ? (
          <>
            <Icon name="coin" size={20} /> +{coins} moedas! {name} adorou brincar com você.
          </>
        ) : (
          `As moedas dos jogos de hoje já foram ganhas (${GAME_REWARDS_PER_DAY} partidas). Jogar continua valendo pela diversão!`
        )}
      </p>
      <div class="diary__row">
        <button type="button" class="btn btn--ghost btn--big" onClick={onClose}>
          Sair
        </button>
        <button type="button" class="btn btn--big" onClick={onAgain}>
          Jogar de novo
        </button>
      </div>
    </div>
  );
}

/* ---------- Memória da natureza ---------- */
const MEM_ICONS: NatureId[] = ['folha', 'flor', 'sol', 'lua', 'gota', 'passaro'];

function Memory({ onClose }: { onClose: () => void }) {
  const [round, setRound] = useState(0);
  const deck = useMemo(() => shuffle([...MEM_ICONS, ...MEM_ICONS]), [round]);
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<NatureId[]>([]);
  const [moves, setMoves] = useState(0);
  const busy = useRef(false);

  useEffect(() => {
    if (open.length !== 2) return;
    const [a, b] = open;
    setMoves((m) => m + 1);
    if (deck[a] === deck[b]) {
      setFound((f) => [...f, deck[a]]);
      setOpen([]);
      return;
    }
    busy.current = true;
    const t = window.setTimeout(() => {
      setOpen([]);
      busy.current = false;
    }, 1000);
    return () => clearTimeout(t);
  }, [open]);

  const flip = (i: number) => {
    if (busy.current || open.includes(i) || found.includes(deck[i]) || open.length >= 2) return;
    tick();
    setOpen([...open, i]);
  };
  const again = () => (setRound((r) => r + 1), setOpen([]), setFound([]), setMoves(0));

  if (found.length === MEM_ICONS.length) return <Done text={`Você achou todos os pares em ${moves} jogadas!`} onAgain={again} onClose={onClose} />;

  return (
    <>
      <p class="game__hint">Toque em duas cartas para virar. Se forem iguais, ficam abertas. Sem pressa!</p>
      <div class="memory" key={round}>
        {deck.map((id, i) => {
          const up = open.includes(i) || found.includes(id);
          return (
            <button
              key={i}
              type="button"
              class={`memory__card ${up ? 'is-up' : ''} ${found.includes(id) ? 'is-found' : ''}`}
              onClick={() => flip(i)}
              aria-label={up ? `Carta ${i + 1}: ${NATURE_NAMES[id]}` : `Carta ${i + 1}, virada para baixo`}
            >
              <span class="memory__back" aria-hidden="true">
                <Icon name="leaf" size={26} />
              </span>
              <span class="memory__face" aria-hidden="true">
                <NatureIcon id={id} size={46} />
              </span>
            </button>
          );
        })}
      </div>
      <p class="small muted center" aria-live="polite">
        Pares: {found.length} de {MEM_ICONS.length}
      </p>
    </>
  );
}

/* ---------- Colete folhas ---------- */
const LEAF_GOAL = 12;
interface Leaf {
  id: number;
  x: number;
  dur: number;
  sway: number;
  hue: number;
  y: number;
}
const LEAF_COLORS = ['#77917B', '#C98B6B', '#E9B949', '#5E7D66', '#B9775A'];

function Leaves({ onClose }: { onClose: () => void }) {
  const s = useStore();
  const now = useNow();
  const visible = usePageVisible();
  const reduce = document.documentElement.classList.contains('reduce-motion');
  const [round, setRound] = useState(0);
  const [leaves, setLeaves] = useState<Leaf[]>([]);
  const [got, setGot] = useState(0);
  const seq = useRef(0);
  const done = got >= LEAF_GOAL;

  // uma folha nova a cada pouco tempo; no máximo 5 na tela
  useEffect(() => {
    if (!visible || done) return;
    const id = window.setInterval(() => {
      setLeaves((l) =>
        l.length >= 5
          ? l
          : [...l, { id: ++seq.current, x: 8 + Math.random() * 78, dur: 8 + Math.random() * 3, sway: Math.random() < 0.5 ? -1 : 1, hue: Math.floor(Math.random() * LEAF_COLORS.length), y: 15 + Math.random() * 60 }],
      );
    }, 1300);
    return () => clearInterval(id);
  }, [visible, done, round]);

  const catchLeaf = (id: number) => {
    setLeaves((l) => l.filter((x) => x.id !== id));
    setGot((g) => g + 1);
    tick(true);
  };
  const again = () => (setRound((r) => r + 1), setGot(0), setLeaves([]));

  if (done) return <Done text={`Você juntou ${LEAF_GOAL} folhas!`} onAgain={again} onClose={onClose} />;

  return (
    <>
      <p class="game__hint">Toque nas folhas para guardar no cestinho. As que passarem voltam a cair, sem problema.</p>
      <Landscape date={now} scene={s.scene} class="leaves">
        <div class="leaves__air">
          {leaves.map((l) => (
            <button
              key={l.id}
              type="button"
              class={`leaf ${reduce ? 'leaf--still' : ''}`}
              style={
                reduce
                  ? { left: `${l.x}%`, top: `${l.y}%` }
                  : ({ left: `${l.x}%`, animationDuration: `${l.dur}s`, '--sway': `${l.sway * 26}px` } as Record<string, string>)
              }
              onClick={() => catchLeaf(l.id)}
              onAnimationEnd={(e) => e.animationName === 'leaf-fall' && setLeaves((x) => x.filter((y) => y.id !== l.id))}
              aria-label="Folha: toque para pegar"
            >
              <svg viewBox="0 0 40 40" width="42" height="42" aria-hidden="true">
                <path d="M8 32C8 16 18 8 33 7c-1 15-9 25-25 25z" fill={LEAF_COLORS[l.hue]} />
                <path d="M8 32 25 15" stroke="rgba(0,0,0,.25)" stroke-width="2" />
              </svg>
            </button>
          ))}
        </div>
        <div class="leaves__pet">
          <Companion id={s.companion as CompanionId} height={84} mode="idle" talk={false} wear={s.wearing} />
        </div>
      </Landscape>
      <div class="leaves__count" aria-live="polite">
        <Icon name="leaf" size={22} /> <strong>{got}</strong> de {LEAF_GOAL} folhas
        <span class="progress grow" aria-hidden="true">
          <span style={{ width: `${(got / LEAF_GOAL) * 100}%` }} />
        </span>
      </div>
    </>
  );
}

/* ---------- Encontre na paisagem ---------- */
const HIDE: NatureId[] = ['passaro', 'cogumelo', 'borboleta', 'caracol', 'flor', 'pinheiro', 'gota', 'folha'];
const SPOTS: [number, number][] = [
  [18, 52], [34, 64], [52, 56], [70, 66], [84, 54], [26, 80], [46, 84], [64, 80], [80, 86], [12, 70], [58, 70], [38, 48],
];

function Find({ onClose }: { onClose: () => void }) {
  const s = useStore();
  const now = useNow();
  const [round, setRound] = useState(0);
  const items = useMemo(() => {
    const ids = shuffle(HIDE).slice(0, 5);
    const spots = shuffle(SPOTS).slice(0, 5);
    return ids.map((id, i) => ({ id, x: spots[i][0], y: spots[i][1], r: Math.round(Math.random() * 30 - 15) }));
  }, [round]);
  const [found, setFound] = useState<NatureId[]>([]);
  const [hint, setHint] = useState<NatureId | null>(null);
  useEffect(() => {
    if (!hint) return;
    const t = window.setTimeout(() => setHint(null), 3500);
    return () => clearTimeout(t);
  }, [hint]);

  const again = () => (setRound((r) => r + 1), setFound([]), setHint(null));
  if (found.length === items.length) return <Done text="Você encontrou tudo!" onAgain={again} onClose={onClose} />;

  return (
    <>
      <p class="game__hint">Procure as coisinhas da lista no cenário e toque nelas. Se precisar, peça uma dica.</p>
      <Landscape date={now} scene={s.scene} class="find" key={round}>
        {items.map((it) =>
          found.includes(it.id) ? (
            <span key={it.id} class="find__item is-found" style={{ left: `${it.x}%`, top: `${it.y}%` }} aria-hidden="true">
              <Icon name="check" size={22} />
            </span>
          ) : (
            <button
              key={it.id}
              type="button"
              class={`find__item ${hint === it.id ? 'is-hint' : ''}`}
              style={{ left: `${it.x}%`, top: `${it.y}%`, rotate: `${it.r}deg` }}
              onClick={() => (tick(true), setFound((f) => [...f, it.id]))}
              aria-label={NATURE_NAMES[it.id]}
            >
              <NatureIcon id={it.id} size={26} />
            </button>
          ),
        )}
      </Landscape>
      <ul class="find__list" aria-label="O que encontrar">
        {items.map((it) => (
          <li key={it.id} class={found.includes(it.id) ? 'is-found' : ''}>
            <NatureIcon id={it.id} size={30} />
            <span>{NATURE_NAMES[it.id]}</span>
            {found.includes(it.id) && <Icon name="check" size={16} />}
          </li>
        ))}
      </ul>
      <button type="button" class="btn btn--ghost btn--block" onClick={() => setHint(items.find((i) => !found.includes(i.id))?.id ?? null)}>
        <Icon name="sparkle" size={18} /> Pedir uma dica
      </button>
    </>
  );
}

export function Game({ id, onClose }: { id: GameId; onClose: () => void }) {
  const visible = usePageVisible();
  useAmbience(true, visible);
  const g = GAMES.find((x) => x.id === id)!;
  const left = Math.max(0, GAME_REWARDS_PER_DAY - getState().gamesToday);
  return (
    <Shell title={g.name} onClose={onClose}>
      {left > 0 && (
        <p class="small muted center">
          <Icon name="coin" size={16} /> +{COINS.game} moedas ao terminar ({left} {left === 1 ? 'partida premiada' : 'partidas premiadas'} hoje)
        </p>
      )}
      {id === 'memoria' ? <Memory onClose={onClose} /> : id === 'folhas' ? <Leaves onClose={onClose} /> : <Find onClose={onClose} />}
    </Shell>
  );
}

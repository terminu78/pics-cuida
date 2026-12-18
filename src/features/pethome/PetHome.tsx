import { useEffect, useState } from 'preact/hooks';
import type { CompanionId } from '../../types';
import { useStore } from '../../hooks/useStore';
import { getPeriod, useNow } from '../../hooks/useEnvironment';
import { callName, COMPANION_IDS, getCompanion } from '../../data/companions';
import { getMission } from '../../data/missions';
import { poke, type Poke } from '../../services/sound';
import { Icon } from '../../components/Icon';
import { Companion } from '../pet/Companion';
import { usePan } from '../house/usePan';
import '../house/house.css';
import './pethome.css';

/**
 * Casa de cada companheiro: um lugar fixo, com arte autoral (não é personalizável).
 * Coordenadas em pixels da arte original (1344×756). A cena aparece inteira, grande e deslizando, como a Minha casa;
 * abre mostrando o recorte 4:3 que começa em `ox`.
 */
const IMG_W = 1344;
const IMG_H = 756;
const VIEW_W = (IMG_H * 4) / 3; // recorte 4:3 que aparece no meio ao abrir (começa em `ox`)

type Pt = [x: number, y: number];
interface Detail {
  id: string;
  label: string;
  at: Pt;
  sound: Poke;
  /** Símbolo que sobe ao tocar. */
  fx: string;
}
interface Home {
  title: string;
  about: string;
  ox: number;
  /** Ponto onde os pés apoiam e altura do companheiro (px da arte). */
  at: Pt;
  h: number;
  sleepAt?: Pt;
  sleepH?: number;
  /** Onde fica quem vem visitar. */
  guest: Pt;
  guestH: number;
  /** Luzes que acendem à noite. */
  lights?: Pt[];
  /** A arte já é de noite: sem tinta de fim de tarde ou de noite por cima. */
  nightArt?: boolean;
  details: Detail[];
  mission: string;
}

const HOMES: Partial<Record<CompanionId, Home>> = {
  cachorro: {
    title: 'O parque',
    about: 'O Cachorro mora num parque ao ar livre: casinha de madeira, caminho para passear, bancos e um bebedouro.',
    ox: 90,
    at: [462, 668],
    h: 220,
    sleepAt: [452, 660],
    guest: [850, 740],
    guestH: 200,
    lights: [[600, 372]],
    details: [
      { id: 'pote', label: 'Encher o pote de água', at: [296, 628], sound: 'agua', fx: '💧' },
      { id: 'fonte', label: 'Tocar no bebedouro', at: [960, 520], sound: 'agua', fx: '💧' },
      { id: 'arvore', label: 'Balançar a árvore', at: [1030, 330], sound: 'folhas', fx: '🍃' },
    ],
    mission: 'light-walk-3',
  },
  tatu: {
    title: 'A toca na floresta',
    about: 'O Tatu-bola vive numa floresta de árvores altas e cavou uma toca no chão, quentinha e segura.',
    ox: 110,
    at: [590, 672],
    h: 190,
    sleepAt: [392, 640],
    sleepH: 150,
    guest: [800, 720],
    guestH: 190,
    lights: [[524, 410]],
    details: [
      { id: 'toca', label: 'Espiar a toca', at: [378, 570], sound: 'folhas', fx: '✨' },
      { id: 'flores', label: 'Cheirar as flores', at: [616, 636], sound: 'flor', fx: '🌼' },
      { id: 'tronco', label: 'Bater no tronco caído', at: [1060, 600], sound: 'bola', fx: '🍂' },
    ],
    mission: 'anx-feet-ground',
  },
  andorinha: {
    title: 'A casinha na árvore',
    about: 'A Andorinha mora numa casinha de passarinho presa aos galhos de uma árvore grande, de onde vê o vale inteiro.',
    ox: 160,
    at: [492, 496],
    h: 150,
    guest: [790, 478],
    guestH: 170,
    details: [
      { id: 'casinha', label: 'Bater na porta da casinha', at: [420, 346], sound: 'piu', fx: '🎵' },
      { id: 'galho', label: 'Balançar as folhas', at: [1010, 360], sound: 'folhas', fx: '🍃' },
      { id: 'nuvem', label: 'Olhar a nuvem', at: [1090, 178], sound: 'flor', fx: '☁️' },
    ],
    mission: 'stress-sky',
  },
  preguica: {
    title: 'A rede perto do rio',
    about: 'A Preguiça vive numa rede pendurada no galho de uma árvore, sem pressa, olhando o rio que passa ao fundo.',
    ox: 170,
    at: [548, 590],
    h: 220,
    sleepAt: [548, 585],
    guest: [300, 740],
    guestH: 190,
    details: [
      { id: 'rio', label: 'Ouvir o rio', at: [960, 590], sound: 'agua', fx: '💧' },
      { id: 'cipo', label: 'Mexer no cipó', at: [1030, 320], sound: 'folhas', fx: '🍃' },
      { id: 'flor', label: 'Ver o capim', at: [800, 660], sound: 'flor', fx: '🌿' },
    ],
    mission: 'anx-long-exhale',
  },
  gato: {
    title: 'A janela do prédio',
    about: 'O Gato mora num prédio e passa o dia na janela, deitado na manta, olhando a cidade e tomando sol.',
    ox: 200,
    at: [520, 560],
    h: 250,
    sleepAt: [515, 556],
    guest: [740, 594],
    guestH: 190,
    details: [
      { id: 'planta', label: 'Tocar na plantinha', at: [872, 480], sound: 'flor', fx: '🌱' },
      { id: 'pote', label: 'Encher o potinho de água', at: [934, 566], sound: 'agua', fx: '💧' },
      { id: 'cidade', label: 'Olhar a cidade', at: [700, 300], sound: 'piu', fx: '🐦' },
    ],
    mission: 'light-20-20-20',
  },
  noa: {
    title: 'O apartamento azul',
    about: 'A Noa mora num apartamento azul com uma janela enorme para a cidade. Dorme de dia e acorda quando as luzes da cidade acendem.',
    ox: 60,
    at: [560, 724],
    h: 330,
    sleepAt: [212, 606],
    sleepH: 300,
    guest: [840, 730],
    guestH: 190,
    nightArt: true,
    details: [
      { id: 'abajur', label: 'Acender o abajur', at: [1021, 300], sound: 'flor', fx: '💡' },
      { id: 'cidade', label: 'Olhar as luzes da cidade', at: [470, 380], sound: 'piu', fx: '✨' },
      { id: 'lua', label: 'Olhar a lua', at: [786, 141], sound: 'flor', fx: '🌙' },
    ],
    mission: 'stress-three-good',
  },
};

/** Só quem já tem casa desenhada aparece na lista. */
const HOME_IDS = COMPANION_IDS.filter((c) => HOMES[c]);
const url = (id: CompanionId, w: number) => `${import.meta.env.BASE_URL}pethome/${id}-${w}.webp`;

export function PetHome({ onClose, onMission }: { onClose: () => void; onMission: (id: string) => void }) {
  const s = useStore();
  const now = useNow();
  const h24 = now.getHours();
  const night = getPeriod(now, s.nightStart) === 'noite';
  const dusk = !night && h24 >= 17;
  const mine = s.companion as CompanionId;
  // visitar: a casa de qualquer companheiro, levando o seu junto
  const [hostId, setHostId] = useState<CompanionId>(HOMES[mine] ? mine : HOME_IDS[0]);
  const host = getCompanion(hostId);
  const home = HOMES[hostId]!;
  const visiting = hostId !== mine;
  const me = getCompanion(mine);

  // tela grande como a paisagem do Início: a arte inteira, que desliza; abre no recorte de `ox`
  const { view, box, w, maxPan, panAt, left, right, handlers } = usePan((home.ox + VIEW_W / 2) / IMG_W, hostId);
  const px = (h: number) => Math.round((h / IMG_W) * (w || 360));
  const place = ([x, y]: Pt) => ({ left: `${(x / IMG_W) * 100}%`, bottom: `${((IMG_H - y) / IMG_H) * 100}%` });
  const placeC = ([x, y]: Pt) => ({ left: `${(x / IMG_W) * 100}%`, top: `${(y / IMG_H) * 100}%` });

  // detalhes tocados: o número reinicia a animação a cada toque
  const [fx, setFx] = useState<Record<string, number>>({});
  const [said, setSaid] = useState('');
  const touch = (d: Detail) => {
    poke(d.sound);
    setFx((f) => ({ ...f, [d.id]: (f[d.id] ?? 0) + 1 }));
    setSaid(d.label);
  };
  useEffect(() => (setFx({}), setSaid('')), [hostId]);

  // a Noa é coruja: dorme de dia e fica acordada à noite
  const owl = !!host.nightOnly;
  const sleeping = owl ? !night : night;
  // a porta dela fica fechada durante o dia (só quem mora lá entra)
  const closed = owl && visiting && !night;
  const hostAt = sleeping && home.sleepAt ? home.sleepAt : home.at;
  const hostH = sleeping && home.sleepH ? home.sleepH : home.h;
  const mission = getMission(home.mission);

  return (
    <div class="checkin house">
      <header class="mission__top">
        <button type="button" class="icon-btn" onClick={onClose} aria-label={`Sair da casa de ${host.name}`}>
          <Icon name="back" />
        </button>
        <span class="small muted">Casa de {host.name}</span>
        <span />
      </header>

      <div class="house__view pethome__view" ref={view}>
      <div class="house__room pethome" ref={box} {...(handlers as object)}>
        <img
          key={hostId}
          class="pethome__bg"
          src={url(hostId, 896)}
          srcset={`${url(hostId, 896)} 896w, ${url(hostId, 1344)} 1344w`}
          sizes="min(925px, 107vh)"
          alt=""
          decoding="async"
          draggable={false}
        />
        {dusk && !home.nightArt && <div class="pethome__tint pethome__tint--dusk" />}
        {night && !home.nightArt && <div class="pethome__tint pethome__tint--night" />}
        {night && home.lights?.map((l, i) => <span key={i} class="pethome__glow" style={placeC(l)} />)}

        {!closed && home.details.map((d) => (
          <button key={d.id} type="button" class="pethome__hot" style={placeC(d.at)} aria-label={d.label} onClick={() => touch(d)}>
            {fx[d.id] ? (
              <span key={fx[d.id]} class="pethome__fx" aria-hidden="true">
                {d.fx}
              </span>
            ) : null}
          </button>
        ))}

        {!closed && (
        <div class="house__pet pethome__pet" style={place(hostAt)}>
          <Companion id={hostId} height={px(hostH)} mode={sleeping ? 'sleep' : 'idle'} wear={visiting ? undefined : s.wearing} />
        </div>
        )}
        {visiting && !sleeping && (
          <div class="house__pet pethome__pet" style={place(home.guest)}>
            <Companion id={mine} height={px(home.guestH)} flip={home.guest[0] < home.at[0]} wear={s.wearing} />
          </div>
        )}
      </div>
        {closed && (
          <div class="pethome__closed" role="status">
            <span aria-hidden="true">🚪</span>
            <strong>Porta fechada</strong>
            <span>{host.name} dorme durante o dia. Volte à noite!</span>
          </div>
        )}
        {maxPan > 0 && (
          <>
            <button type="button" class="house__pan house__pan--l" aria-label="Ver o lado esquerdo" disabled={panAt <= 0} onClick={left}>
              <Icon name="back" />
            </button>
            <button type="button" class="house__pan house__pan--r" aria-label="Ver o lado direito" disabled={panAt >= maxPan} onClick={right}>
              <span class="rot-180">
                <Icon name="back" />
              </span>
            </button>
          </>
        )}
      </div>

      <p class="small muted center" aria-live="polite">
        {said
          ? `${said}…`
          : closed
            ? `A porta de ${host.name} fica fechada durante o dia.`
          : sleeping
            ? `${host.name} está dormindo. ${visiting ? `${me.name} voltou para casa; ` : ''}${owl ? 'Ela só acorda à noite. Volte mais tarde!' : 'Volte de dia para brincar!'}`
            : visiting
              ? `${me.name} veio com você visitar ${host.name}.`
              : 'Toque nos detalhes da cena e no companheiro.'}
      </p>

      <section class="house__panel">
        <h2 class="section-title">{home.title}</h2>
        <p class="muted">{home.about}</p>

        {mission && (
          <button type="button" class="mission-card mt" onClick={() => onMission(mission.id)}>
            <span class="small">Missão neste lugar · {mission.durationMinutes} min</span>
            <strong>{mission.title}</strong>
            <span class="mission-card__go">
              Começar <Icon name="play" size={18} />
            </span>
          </button>
        )}

        <h3 class="section-title mt">Visitar com {callName(me)}</h3>
        <div class="chips-scroll" role="radiogroup" aria-label="Casa para visitar">
          {[...HOME_IDS.filter((c) => c === mine), ...HOME_IDS.filter((c) => c !== mine)].map((c) => (
            <button key={c} type="button" role="radio" aria-checked={hostId === c} class={`filter ${hostId === c ? 'is-on' : ''}`} onClick={() => setHostId(c)}>
              {c === mine ? 'Casa de ' + callName(getCompanion(c)) : HOMES[c]!.title}
              {c !== mine && getCompanion(c).nightOnly && !night ? ' · fechada' : ''}
            </button>
          ))}
        </div>
        <p class="small muted">As casas dos companheiros são do jeitinho de cada um e não mudam. A casa que você decora é a sua: "Minha casa", na tela Início.</p>
      </section>
    </div>
  );
}

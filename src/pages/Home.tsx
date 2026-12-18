import { useEffect, useRef, useState } from 'preact/hooks';
import type { Tab } from '../types';
import type { ActivityId } from '../app';
import { setState, useStore } from '../hooks/useStore';
import { getPeriod, greeting, useNow, usePageVisible } from '../hooks/useEnvironment';
import { Landscape, hourOf, isDarkSky, skyAt } from '../components/Landscape';
import { Logo } from '../components/Logo';
import { Icon } from '../components/Icon';
import '../features/missions/missions.css';
import { Companion } from '../features/pet/Companion';
import { tipOfDay } from '../data/tips';
import { DAILY_TASKS, XP_PER_LEVEL, levelOf } from '../data/activities';
import { getMission } from '../data/missions';
import { getCompanion, poseUrl } from '../data/companions';
import { NewStar } from '../components/NewStar';
import { curiosityAt, dayIndex } from '../data/curiosities';
import { Ball, Butterfly, Plant } from '../features/scene/Scene';
import { PLANT_STAGES, plantStage } from '../data/plant';
import { markSeen } from '../hooks/useStore';
import { waterPlant } from '../services/progress';
import { todayKey } from '../services/storage';
import { TOUR_DONE } from '../features/tour/Tour';
import { PET_TREAT, VOVO, vovoTipFor, vovoUrl } from '../data/vovo';
import { chime } from '../services/sound';

/** Posição (%) da plantinha no cenário e faixa por onde o companheiro passeia. */
const PLANT_X = 87;
const MIN_X = 12;
const MAX_X = 70;
const clamp = (x: number) => Math.min(MAX_X, Math.max(MIN_X, x));
const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];
type Act = null | 'water' | 'ball' | 'rest';

interface Props {
  reduce: boolean;
  celebrate: number;
  onOpenSettings: () => void;
  onActivity: (a: ActivityId) => void;
  onGo: (t: Tab) => void;
  onTalk: () => void;
  onMission: (id: string) => void;
  onHouse: () => void;
  onPetHome: () => void;
}

export function Home({ reduce, celebrate, onOpenSettings, onActivity, onGo, onTalk, onMission, onHouse, onPetHome }: Props) {
  const s = useStore();
  const now = useNow();
  const visible = usePageVisible();
  const period = getPeriod(now, s.nightStart);
  const darkSky = isDarkSky(skyAt(hourOf(now)));
  const tip = tipOfDay(now);
  const level = levelOf(s.xp);
  const inLevel = s.xp % XP_PER_LEVEL;
  const done = s.doneToday.length;
  const pet = getCompanion(s.companion!);
  const suggested = s.suggested ? getMission(s.suggested) : undefined;
  const [curioN, setCurioN] = useState(() => dayIndex());
  const curio = curiosityAt(curioN);

  // Vó Dita: passa uma vez por dia (das 7h às 21h), traz uma comidinha e uma dica de alimentação
  const today = todayKey();
  const h24 = now.getHours();
  const [thanks, setThanks] = useState(false);
  const vovoHere = (thanks || s.vovoDay !== today) && (s.tour < 0 || s.tour >= TOUR_DONE) && h24 >= 7 && h24 < 21;
  const [vovoTip] = useState(() => vovoTipFor(period, s.vovoSeen, dayIndex()));
  const thankVovo = () => {
    if (thanks) return;
    setThanks(true);
    chime();
    // ela comemora um pouquinho e depois vai embora
    setTimeout(() => {
      setState((st) => ({ vovoDay: todayKey(), vovoSeen: st.vovoSeen.includes(vovoTip.id) ? st.vovoSeen : [...st.vovoSeen, vovoTip.id].slice(-100) }));
      setThanks(false);
    }, 2600);
  };

  // o companheiro passeia devagar pelo chão (desligado com movimento reduzido, à noite ou durante uma brincadeira)
  const [pos, setPos] = useState({ x: 32, flip: false, walking: false, ms: 0 });
  const posRef = useRef(pos);
  posRef.current = pos;
  const sleeping = period === 'noite';
  const [act, setAct] = useState<Act>(null);
  useEffect(() => {
    if (reduce || sleeping || !visible || act) return;
    let t: number;
    const next = () => {
      t = window.setTimeout(() => {
        setPos((p) => {
          const x = MIN_X + 4 + Math.random() * (MAX_X - MIN_X - 4);
          return { x, flip: x > p.x, walking: true, ms: Math.abs(x - p.x) * 90 };
        });
        next();
      }, 7000 + Math.random() * 6000);
    };
    next();
    return () => clearTimeout(t);
  }, [reduce, sleeping, visible, act]);
  // para de "andar" quando chega ao destino
  useEffect(() => {
    if (!pos.walking) return;
    const t = window.setTimeout(() => setPos((q) => ({ ...q, walking: false })), pos.ms);
    return () => clearTimeout(t);
  }, [pos]);

  // ---------- brincadeiras no cenário ----------
  // uma sequência por vez: começar outra cancela os passos pendentes da anterior
  const timers = useRef<number[]>([]);
  const cancel = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  const after = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => cancel, []);

  const [say, setSay] = useState<{ text: string; n: number }>();
  const speak = (text: string) => setSay({ text, n: Date.now() });
  const [cheer, setCheer] = useState(0);
  const hop = () => {
    const n = Date.now();
    setCheer(n);
    after(1700, () => setCheer((c) => (c === n ? 0 : c)));
  };

  /** Anda até x (em %) e devolve quanto tempo leva. k = ms por ponto percentual. */
  const goTo = (x: number, k = 90) => {
    const p = posRef.current;
    const ms = reduce ? 0 : Math.round(Math.abs(x - p.x) * k);
    setPos({ x, flip: Math.abs(x - p.x) < 0.5 ? p.flip : x > p.x, walking: ms > 0, ms });
    return ms;
  };

  const wateredToday = s.wateredDay === todayKey(now);
  const [watering, setWatering] = useState(false);
  const water = () => {
    markSeen('brincar');
    if (act === 'water') return;
    if (wateredToday) {
      speak('A plantinha já bebeu água hoje. Amanhã regamos de novo!');
      return;
    }
    cancel();
    setAct('water');
    const before = plantStage(s.plantWater);
    const ms = goTo(PLANT_X - 15, 55);
    after(ms + 100, () => {
      setPos((p) => ({ ...p, flip: true, walking: false }));
      setWatering(true);
    });
    after(ms + 2300, () => {
      setWatering(false);
      waterPlant();
      hop();
      const grew = plantStage(s.plantWater + 1) > before;
      speak(grew ? 'Olha, a plantinha cresceu!' : pick(['Água fresquinha!', 'Pronto, ela agradece.', 'Cuidar faz bem para todo mundo.']));
    });
    after(ms + 3600, () => setAct(null));
  };

  const [ball, setBall] = useState({ x: 58, rot: 0, ms: 0 });
  const throwBall = () => {
    markSeen('brincar');
    cancel();
    setAct('ball');
    setWatering(false);
    const cur = ball.x;
    let nx = cur;
    while (Math.abs(nx - cur) < 18) nx = 14 + Math.random() * 52;
    const bms = reduce ? 0 : Math.round(Math.abs(nx - cur) * 26);
    setBall({ x: nx, rot: ball.rot + (nx - cur) * 20, ms: bms });
    // o companheiro corre e para ao lado da bola, virado para ela
    const side = nx > posRef.current.x ? -1 : 1;
    const target = clamp(nx + side * 13);
    after(reduce ? 0 : 200, () => {
      const w = goTo(target, 40);
      after(w + 60, () => {
        setPos((p) => ({ ...p, flip: nx > target, walking: false }));
        hop();
        if (Math.random() < 0.6) speak(pick(['Peguei!', 'De novo?', 'Que divertido!', 'Joga outra vez!']));
      });
      after(w + 1800, () => setAct(null));
    });
  };

  const rest = (ms = 9000) => {
    cancel();
    setWatering(false);
    setAct('rest');
    speak('Que gostoso descansar na grama...');
    after(ms, () => setAct(null));
  };

  const butterfly = () => {
    markSeen('brincar');
    if (act === 'rest') cancel(), setAct(null);
    hop();
    speak(pick(['Olha, uma borboleta!', 'Voou! Ela volta já já.']));
  };

  /** Botões da folha: sobe até o cenário para a pessoa ver a brincadeira. */
  const fromSheet = (fn: () => void) => () => {
    document.querySelector('.home__land')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    fn();
  };

  // comemoração depois de concluir uma atividade; depois o companheiro descansa na grama
  const [party, setParty] = useState(false);
  useEffect(() => {
    if (!celebrate) return;
    cancel();
    setAct(null);
    setParty(true);
    const t = window.setTimeout(() => {
      setParty(false);
      rest(7000);
    }, 3200);
    return () => clearTimeout(t);
  }, [celebrate]);

  const petMode = party || cheer ? 'happy' : act === 'rest' ? 'rest' : sleeping && !act ? 'sleep' : 'idle';
  const plantInfo = PLANT_STAGES[plantStage(s.plantWater)];

  const recommended: { id: ActivityId; title: string; desc: string; icon: 'wind' | 'eye' } =
    period === 'tarde'
      ? { id: 'olhos', title: 'Pausa visual', desc: '20 segundos olhando para longe.', icon: 'eye' }
      : { id: 'respirar', title: 'Respiração 4-4', desc: period === 'noite' ? '1 minuto para desacelerar antes de dormir.' : '1 minuto para começar o dia com calma.', icon: 'wind' };

  return (
    <div class="home">
      <Landscape date={now} scene={s.scene} floor={s.floor} class="home__land">
        <header class={`home__top ${darkSky ? 'on-dark' : ''}`}>
          <Logo size={30} />
          <button type="button" class="icon-btn has-star" onClick={onOpenSettings} aria-label="Configurações">
            <Icon name="gear" />
            <NewStar id="sons" label="Novidade: sons e lembretes nas configurações" />
          </button>
        </header>
        <div class={`home__hello ${darkSky ? 'on-dark' : ''}`}>
          <h1>
            {greeting(period)}
            {s.name ? `, ${s.name}` : ''}
          </h1>
          <p>Saúde, equilíbrio e bem-estar.</p>
        </div>
        <div
          class="home__pet"
          style={{ left: `${pos.x}%`, transitionDuration: `${pos.ms}ms` }}
        >
          <Companion
            id={s.companion!}
            height={104}
            flip={pos.flip}
            walking={pos.walking && !party}
            mode={petMode}
            say={say}
            wear={s.wearing}
            onTap={() => act === 'rest' && (cancel(), setAct(null))}
          />
        </div>
        {vovoHere && (
          <button
            type="button"
            class={`home__vovo ${thanks ? 'is-happy' : ''}`}
            onClick={() => document.getElementById('vovo')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' })}
            aria-label={`${VOVO.name} trouxe ${vovoTip.foodName}. Ver a dica`}
          >
            <span class="home__vovo-food" aria-hidden="true">{vovoTip.food}</span>
            <img src={vovoUrl(thanks ? 'feliz' : 'parado')} alt="" height={112} width={Math.round((112 * VOVO.pose[thanks ? 'feliz' : 'parado'][0]) / 760)} decoding="async" draggable={false} />
          </button>
        )}
        <Plant water={s.plantWater} watering={watering} onTap={water} />
        <Ball x={ball.x} rot={ball.rot} ms={ball.ms} onTap={throwBall} />
        {!reduce && !darkSky && visible && <Butterfly onTap={butterfly} />}
      </Landscape>

      <div class="home__sheet page">
        <button type="button" class="home__progress" onClick={() => onGo('jornada')}>
          <span class="home__level">Nível {level}</span>
          <span class="progress grow" aria-hidden="true">
            <span style={{ width: `${(inLevel / XP_PER_LEVEL) * 100}%` }} />
          </span>
          <span class="small muted">
            {done}/{DAILY_TASKS.length} hoje
          </span>
        </button>

        {vovoHere && (
          <section class="section" id="vovo" aria-labelledby="vovo-titulo">
            <h2 class="section-title" id="vovo-titulo">{VOVO.name} passou por aqui</h2>
            <article class="card vovo-card">
              <div class="vovo-card__head">
                <img src={vovoUrl(thanks ? 'feliz' : 'parado')} alt="" width={Math.round((88 * VOVO.pose[thanks ? 'feliz' : 'parado'][0]) / 760)} height={88} decoding="async" />
                <p>
                  {thanks ? (
                    <strong>Bom apetite! Até amanhã. 💜</strong>
                  ) : (
                    <>
                      Trouxe {vovoTip.foodName} {vovoTip.food} pra você e {PET_TREAT[s.companion!]} para {pet.name}.
                    </>
                  )}
                </p>
              </div>
              {vovoTip.recipe && <p class="chip">Receita</p>}
              <h3>{vovoTip.title}</h3>
              <p class="muted small">{vovoTip.info}</p>
              <p class="tip__action">
                <Icon name="sparkle" size={18} /> {vovoTip.action}
              </p>
              <p class="vovo-card__motto">“{VOVO.motto}”</p>
              <p class="tip__source">Fonte: {vovoTip.source}</p>
              <div class="row-gap mt">
                <button type="button" class="btn" onClick={thankVovo} disabled={thanks}>
                  Valeu, vó!
                </button>
                <button type="button" class="btn btn--ghost" onClick={() => onGo('aprender')}>
                  Todas as dicas
                </button>
              </div>
            </article>
          </section>
        )}

        <section class="section">
          <h2 class="section-title">{pet.name}</h2>
          <div class="card talk-card has-star">
            <span class="talk-card__avatar" aria-hidden="true">
              <img src={poseUrl(s.companion!, 'parado')} alt="" width={48} height={48} />
            </span>
            <span class="grow">
              <strong>Como você está agora?</strong>
              <span class="muted small block">Responda algumas perguntas e receba uma missão para o seu momento.</span>
            </span>
            <button type="button" class="btn btn--sm" onClick={onTalk}>
              Conversar
            </button>
            <NewStar id="conversa" label="Novidade: toque em Conversar" />
          </div>
          {suggested && (
            <button type="button" class="mission-card mission-card--main mt" onClick={() => onMission(suggested.id)}>
              <span class="small">Missão sugerida para hoje · {suggested.durationMinutes} min</span>
              <strong>{suggested.title}</strong>
              <span class="small">{suggested.summary}</span>
              <span class="mission-card__go">
                Começar <Icon name="play" size={18} />
              </span>
            </button>
          )}
        </section>

        <section class="section" aria-labelledby="casas-titulo">
          <h2 class="section-title" id="casas-titulo">Casas</h2>
          <div class="houses-row">
            <button type="button" class="card house-tile has-star" onClick={() => (markSeen('minhacasa'), onHouse())}>
              <span class="diary-card__face" aria-hidden="true">
                <Icon name="home" />
              </span>
              <strong>Minha casa</strong>
              <span class="muted small">Arrume os móveis do seu jeito.</span>
              <NewStar id="minhacasa" label="Novidade: sua casa, com visitas" />
            </button>
            <button type="button" class="card house-tile has-star" onClick={() => (markSeen('toca'), onPetHome())}>
              <span class="house-tile__pet" aria-hidden="true">
                <img src={poseUrl(s.companion!, 'feliz')} alt="" width={44} height={44} />
              </span>
              <strong>Casa dos companheiros</strong>
              <span class="muted small">Visite a casa de {pet.name} e dos amigos.</span>
              <NewStar id="toca" label="Novidade: conheça a casa dos companheiros" />
            </button>
          </div>
        </section>

        <section class="section">
          <h2 class="section-title">
            Brincar no cenário
            <NewStar id="brincar" inline label="Novidade: brincar no cenário" />
          </h2>
          <p class="small muted">
            Plantinha: {plantInfo.name} · regada em {s.plantWater} {s.plantWater === 1 ? 'dia' : 'dias'}. Ela nunca murcha.
          </p>
          <div class="play-actions">
            <button type="button" class={wateredToday ? 'is-done' : ''} onClick={fromSheet(water)}>
              <span><Icon name={wateredToday ? 'check' : 'drop'} /></span>
              {wateredToday ? 'Regada hoje' : 'Regar a planta'}
            </button>
            <button type="button" onClick={fromSheet(throwBall)}>
              <span><Icon name="ball" /></span>
              Jogar a bola
            </button>
            <button type="button" onClick={fromSheet(() => rest())}>
              <span><Icon name="leaf" /></span>
              Descansar na grama
            </button>
          </div>
        </section>

        <section class="section">
          <h2 class="section-title">
            {pet.name} conta
            <NewStar id="curiosidades" inline label="Novidade: curiosidades do companheiro" />
          </h2>
          <article class="card curio">
            <img src={poseUrl(s.companion!, 'feliz')} alt="" width={48} height={48} />
            <div>
              <p class="small muted">Você sabia?</p>
              <p class="curio__text" aria-live="polite">
                {curio.text}
              </p>
              <p class="tip__source">Fonte: {curio.source}</p>
              <button type="button" class="btn btn--sm btn--ghost mt" onClick={() => (markSeen('curiosidades'), setCurioN((n) => n + 1))}>
                Outra curiosidade
              </button>
            </div>
          </article>
        </section>

        <section class="section">
          <h2 class="section-title">Dica do dia</h2>
          <article class="card tip">
            <p class="chip">{tip.category}</p>
            <h3>{tip.title}</h3>
            <p class="muted small">{tip.info}</p>
            <p class="tip__action">
              <Icon name="sparkle" size={18} /> {tip.action}
            </p>
            <p class="tip__source">Fonte: {tip.source}</p>
          </article>
        </section>

        <section class="section">
          <h2 class="section-title">Para agora</h2>
          <button type="button" class="card reco" onClick={() => onActivity(recommended.id)}>
            <span class="row-icon reco__icon">
              <Icon name={recommended.icon} />
            </span>
            <span class="grow">
              <strong>{recommended.title}</strong>
              <span class="muted small block">{recommended.desc}</span>
            </span>
            <span class="reco__go" aria-hidden="true">
              <Icon name="play" size={18} />
            </span>
          </button>
        </section>

        <section class="section quick" aria-label="Acesso rápido">
          <button type="button" onClick={() => onActivity('respirar')}>
            <span><Icon name="wind" /></span>Respirar
          </button>
          <button type="button" onClick={() => onActivity('olhos')}>
            <span><Icon name="eye" /></span>Pausa visual
          </button>
          <button type="button" onClick={() => onGo('jornada')}>
            <span><Icon name="check" /></span>Tarefas
          </button>
          <button type="button" onClick={() => onGo('aprender')}>
            <span><Icon name="book" /></span>Aprender
          </button>
        </section>
      </div>
    </div>
  );
}

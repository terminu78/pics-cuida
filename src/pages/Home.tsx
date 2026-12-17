import { useEffect, useState } from 'preact/hooks';
import type { Tab } from '../types';
import type { ActivityId } from '../app';
import { useStore } from '../hooks/useStore';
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

interface Props {
  reduce: boolean;
  celebrate: number;
  onOpenSettings: () => void;
  onActivity: (a: ActivityId) => void;
  onGo: (t: Tab) => void;
  onTalk: () => void;
  onMission: (id: string) => void;
}

export function Home({ reduce, celebrate, onOpenSettings, onActivity, onGo, onTalk, onMission }: Props) {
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

  // o companheiro passeia devagar pelo chão (desligado com movimento reduzido ou à noite)
  const [pos, setPos] = useState({ x: 32, flip: false, walking: false, ms: 0 });
  const sleeping = period === 'noite';
  useEffect(() => {
    if (reduce || sleeping || !visible) return;
    let t: number;
    const next = () => {
      t = window.setTimeout(() => {
        setPos((p) => {
          const x = 18 + Math.random() * 52;
          return { x, flip: x > p.x, walking: true, ms: Math.abs(x - p.x) * 90 };
        });
        next();
      }, 7000 + Math.random() * 6000);
    };
    next();
    return () => clearTimeout(t);
  }, [reduce, sleeping, visible]);
  // para de "andar" quando chega ao destino
  useEffect(() => {
    if (!pos.walking) return;
    const t = window.setTimeout(() => setPos((q) => ({ ...q, walking: false })), pos.ms);
    return () => clearTimeout(t);
  }, [pos]);

  // comemoração depois de concluir uma atividade
  const [party, setParty] = useState(false);
  useEffect(() => {
    if (!celebrate) return;
    setParty(true);
    const t = window.setTimeout(() => setParty(false), 3200);
    return () => clearTimeout(t);
  }, [celebrate]);

  const recommended: { id: ActivityId; title: string; desc: string; icon: 'wind' | 'eye' } =
    period === 'tarde'
      ? { id: 'olhos', title: 'Pausa visual', desc: '20 segundos olhando para longe.', icon: 'eye' }
      : { id: 'respirar', title: 'Respiração 4-4', desc: period === 'noite' ? '1 minuto para desacelerar antes de dormir.' : '1 minuto para começar o dia com calma.', icon: 'wind' };

  return (
    <div class="home">
      <Landscape date={now} class="home__land">
        <header class={`home__top ${darkSky ? 'on-dark' : ''}`}>
          <Logo size={30} />
          <button type="button" class="icon-btn has-star" onClick={onOpenSettings} aria-label="Configurações">
            <Icon name="gear" />
            <NewStar id="config" label="Novidade: letras maiores nas configurações" />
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
            mode={party ? 'happy' : sleeping ? 'sleep' : 'idle'}
          />
        </div>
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

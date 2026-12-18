import { useEffect, useRef, useState } from 'preact/hooks';
import { rollDay, useStore } from './hooks/useStore';
import { useMedia } from './hooks/useEnvironment';
import { completeTask } from './services/progress';
import { goBack, useOverlay, useRoute } from './services/router';
import { requestPersistence, useUpdateAvailable } from './services/pwa';
import { BottomNav } from './components/BottomNav';
import { Overlay } from './components/Overlay';
import { Onboarding } from './pages/Onboarding';
import { Home } from './pages/Home';
import { SelfCare } from './pages/SelfCare';
import { Journey } from './pages/Journey';
import { MyCompanion } from './pages/MyCompanion';
import { Knowledge } from './pages/Knowledge';
import { Settings } from './pages/Settings';
import { Breathing } from './features/breathing/Breathing';
import { EyeBreak } from './features/breathing/EyeBreak';
import { CheckIn } from './features/checkin/CheckIn';
import { MissionPlayer } from './features/missions/MissionPlayer';
import { Diary } from './features/diary/Diary';
import { Reminder } from './features/reminders/Reminder';
import { Tour, TOUR_DONE, tourTarget } from './features/tour/Tour';
import { House } from './features/house/House';
import { PetHome } from './features/pethome/PetHome';
import { GAMES, Game, type GameId } from './features/games/Games';
import { markSeen } from './hooks/useStore';

export type ActivityId = 'respirar' | 'olhos';
/** Camadas de tela cheia: atividades, conversa e missões ("m:<id>"). */
export type OverlayId = ActivityId | 'conversa' | 'diario' | 'casa' | 'toca' | `m:${string}` | `g:${GameId}`;

export function App() {
  const s = useStore();
  const [route, go] = useRoute();
  const [activity, openActivity, closeActivity, swapActivity] = useOverlay<OverlayId>();
  const [celebrate, setCelebrate] = useState(0);
  const update = useUpdateAvailable();
  const systemDark = useMedia('(prefers-color-scheme: dark)');
  const systemReduce = useMedia('(prefers-reduced-motion: reduce)');

  // ao abrir e ao voltar para o app: se virou o dia, as tarefas recomeçam
  useEffect(() => {
    rollDay();
    const on = () => !document.hidden && rollDay();
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, []);

  // quem já escolheu um companheiro está usando o app: pede para o navegador não apagar o progresso
  useEffect(() => {
    if (s.companion) requestPersistence();
  }, [!!s.companion]);

  // tema e movimento reduzido aplicados no <html>
  const dark = s.theme === 'dark' || (s.theme === 'auto' && systemDark);
  const reduce = s.reduceMotion || systemReduce;
  useEffect(() => {
    const el = document.documentElement;
    el.dataset.theme = dark ? 'dark' : 'light';
    el.classList.toggle('reduce-motion', reduce);
    el.classList.toggle('large-text', s.largeText);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#121a20' : '#54758D');
  }, [dark, reduce, s.largeText]);

  // ao trocar de tela: volta ao topo e leva o foco ao título (leitores de tela anunciam a nova tela)
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    window.scrollTo(0, 0);
    const h = document.querySelector<HTMLElement>('main h1');
    if (h) {
      h.tabIndex = -1;
      h.focus({ preventScroll: true });
    }
  }, [route]);

  const openTalk = () => {
    markSeen('conversa');
    openActivity('conversa');
  };
  // da conversa para a missão: troca a camada sem empilhar outro "voltar"
  const startMission = (id: string) => swapActivity(`m:${id}`);
  const missionId = activity?.startsWith('m:') ? activity.slice(2) : null;
  const gameId = activity?.startsWith('g:') && GAMES.some((g) => `g:${g.id}` === activity) ? (activity.slice(2) as GameId) : null;

  const finish = (id: ActivityId) => {
    completeTask(id);
    setCelebrate(Date.now());
  };

  if (!s.companion) return <Onboarding />;

  const tab = route === 'configuracoes' ? 'inicio' : route;
  const touring = s.tour >= 0 && s.tour < TOUR_DONE && (s.tour > 0 || route === 'inicio');

  return (
    <>
      <main class={`screen ${touring ? 'has-tour' : ''}`} key={route} inert={!!activity}>
        {route === 'configuracoes' ? (
          <Settings onBack={() => goBack(() => go('inicio'))} />
        ) : route === 'inicio' ? (
          <Home reduce={reduce} celebrate={celebrate} onOpenSettings={() => go('configuracoes')} onActivity={openActivity} onGo={go} onTalk={openTalk} onMission={(id) => openActivity(`m:${id}`)} onHouse={() => openActivity('casa')} onPetHome={() => openActivity('toca')} />
        ) : route === 'autocuidado' ? (
          <SelfCare onActivity={openActivity} onMission={(id) => openActivity(`m:${id}`)} />
        ) : route === 'jornada' ? (
          <Journey onDiary={() => openActivity('diario')} />
        ) : route === 'companheiro' ? (
          <MyCompanion reduce={reduce} onPetHome={() => openActivity('toca')} onGame={(g) => openActivity(`g:${g}`)} />
        ) : (
          <Knowledge />
        )}
      </main>
      <div inert={!!activity}>
        <BottomNav tab={tab} onChange={go} hint={activity ? null : tourTarget(s.tour, route)} />
      </div>

      {activity === 'respirar' && (
        <Overlay label="Exercício de respiração" onClose={closeActivity}>
          <Breathing onDone={() => finish('respirar')} onClose={closeActivity} />
        </Overlay>
      )}
      {activity === 'olhos' && (
        <Overlay label="Pausa visual" onClose={closeActivity}>
          <EyeBreak onDone={() => finish('olhos')} onClose={closeActivity} />
        </Overlay>
      )}

      {activity === 'conversa' && (
        <Overlay label="Conversa com o companheiro" onClose={closeActivity}>
          <CheckIn companion={s.companion} onClose={closeActivity} onStart={startMission} />
        </Overlay>
      )}
      {gameId && (
        <Overlay label={GAMES.find((g) => g.id === gameId)?.name ?? 'Minijogo'} onClose={closeActivity}>
          <Game key={gameId} id={gameId} onClose={closeActivity} />
        </Overlay>
      )}
      {activity === 'casa' && (
        <Overlay label="Minha casa" onClose={closeActivity}>
          <House onClose={closeActivity} />
        </Overlay>
      )}
      {activity === 'toca' && (
        <Overlay label="Casa do companheiro" onClose={closeActivity}>
          <PetHome onClose={closeActivity} onMission={startMission} />
        </Overlay>
      )}
      {activity === 'diario' && (
        <Overlay label="Diário de humor" onClose={closeActivity}>
          <Diary onClose={closeActivity} />
        </Overlay>
      )}
      {missionId && (
        <Overlay label="Missão" onClose={closeActivity}>
          <MissionPlayer key={missionId} id={missionId} companion={s.companion} onClose={closeActivity} onDone={() => setCelebrate(Date.now())} />
        </Overlay>
      )}

      <Reminder busy={!!activity || touring} onActivity={openActivity} onGo={go} />
      <Tour route={route} busy={!!activity} onGo={go} />

      {update && !activity && (
        <div class="toast" role="status">
          <span>Há uma nova versão do PICS Cuida.</span>
          <button type="button" class="btn btn--sm" onClick={update}>
            Atualizar
          </button>
        </div>
      )}
    </>
  );
}

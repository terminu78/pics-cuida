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

export type ActivityId = 'respirar' | 'olhos';

export function App() {
  const s = useStore();
  const [route, go] = useRoute();
  const [activity, openActivity, closeActivity] = useOverlay<ActivityId>();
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
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#121a20' : '#54758D');
  }, [dark, reduce]);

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

  const finish = (id: ActivityId) => {
    completeTask(id);
    setCelebrate(Date.now());
  };

  if (!s.companion) return <Onboarding />;

  const tab = route === 'configuracoes' ? 'inicio' : route;

  return (
    <>
      <main class="screen" key={route}>
        {route === 'configuracoes' ? (
          <Settings onBack={() => goBack(() => go('inicio'))} />
        ) : route === 'inicio' ? (
          <Home reduce={reduce} celebrate={celebrate} onOpenSettings={() => go('configuracoes')} onActivity={openActivity} onGo={go} />
        ) : route === 'autocuidado' ? (
          <SelfCare onActivity={openActivity} />
        ) : route === 'jornada' ? (
          <Journey />
        ) : route === 'companheiro' ? (
          <MyCompanion reduce={reduce} />
        ) : (
          <Knowledge />
        )}
      </main>
      <BottomNav tab={tab} onChange={go} />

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

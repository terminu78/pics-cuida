import { useEffect, useState } from 'preact/hooks';
import type { Tab } from './types';
import { rollDay, useStore } from './hooks/useStore';
import { useMedia } from './hooks/useEnvironment';
import { completeTask } from './services/progress';
import { BottomNav } from './components/BottomNav';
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
  const [tab, setTab] = useState<Tab>('inicio');
  const [settings, setSettings] = useState(false);
  const [activity, setActivity] = useState<ActivityId | null>(null);
  const [celebrate, setCelebrate] = useState(0);
  const systemDark = useMedia('(prefers-color-scheme: dark)');
  const systemReduce = useMedia('(prefers-reduced-motion: reduce)');

  // ao abrir e ao voltar para o app: se virou o dia, as tarefas recomeçam
  useEffect(() => {
    rollDay();
    const on = () => !document.hidden && rollDay();
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, []);

  // tema e movimento reduzido aplicados no <html>
  const dark = s.theme === 'dark' || (s.theme === 'auto' && systemDark);
  const reduce = s.reduceMotion || systemReduce;
  useEffect(() => {
    const el = document.documentElement;
    el.dataset.theme = dark ? 'dark' : 'light';
    el.classList.toggle('reduce-motion', reduce);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#121a20' : '#54758D');
  }, [dark, reduce]);

  const go = (t: Tab) => {
    setTab(t);
    setSettings(false);
    window.scrollTo(0, 0);
  };

  const finish = (id: ActivityId) => {
    completeTask(id);
    setCelebrate(Date.now());
  };

  if (!s.companion) return <Onboarding />;

  return (
    <>
      <main class="screen" key={settings ? 'settings' : tab}>
        {settings ? (
          <Settings onBack={() => setSettings(false)} />
        ) : tab === 'inicio' ? (
          <Home reduce={reduce} celebrate={celebrate} onOpenSettings={() => setSettings(true)} onActivity={setActivity} onGo={go} />
        ) : tab === 'autocuidado' ? (
          <SelfCare onActivity={setActivity} />
        ) : tab === 'jornada' ? (
          <Journey />
        ) : tab === 'companheiro' ? (
          <MyCompanion reduce={reduce} />
        ) : (
          <Knowledge />
        )}
      </main>
      <BottomNav tab={tab} onChange={go} />
      {activity === 'respirar' && <Breathing onDone={() => finish('respirar')} onClose={() => setActivity(null)} />}
      {activity === 'olhos' && <EyeBreak onDone={() => finish('olhos')} onClose={() => setActivity(null)} />}
    </>
  );
}

import { useEffect, useState } from 'preact/hooks';

/**
 * Recursos de app instalado: atualização, instalação e armazenamento persistente.
 * Tudo é opcional: se o navegador não suportar, o app segue funcionando.
 */

// ---------- atualização ----------
let applyUpdate: (() => void) | null = null;
const updateListeners = new Set<() => void>();

export async function setupServiceWorker() {
  if (__PREVIEW__ || !import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  try {
    const { registerSW } = await import('virtual:pwa-register');
    const update = registerSW({
      immediate: true,
      // nova versão baixada: avisa em vez de recarregar no meio de uma atividade
      onNeedRefresh() {
        applyUpdate = () => update(true);
        updateListeners.forEach((l) => l());
      },
    });
  } catch {
    /* sem service worker: o app só não funciona offline */
  }
}

export function useUpdateAvailable(): (() => void) | null {
  const [, force] = useState(0);
  useEffect(() => {
    const l = () => force((n) => n + 1);
    updateListeners.add(l);
    return () => updateListeners.delete(l);
  }, []);
  return applyUpdate;
}

// ---------- instalação ----------
interface InstallEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}
let deferred: InstallEvent | null = null;
const installListeners = new Set<() => void>();
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault(); // o app mostra o próprio botão, sem pop-up automático
  deferred = e as InstallEvent;
  installListeners.forEach((l) => l());
});
window.addEventListener('appinstalled', () => {
  deferred = null;
  installListeners.forEach((l) => l());
});

export const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

export const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

export function useInstall() {
  const [, force] = useState(0);
  useEffect(() => {
    const l = () => force((n) => n + 1);
    installListeners.add(l);
    return () => installListeners.delete(l);
  }, []);
  return {
    installed: isStandalone(),
    canPrompt: !!deferred,
    ios: isIOS(),
    async prompt() {
      if (!deferred) return;
      await deferred.prompt();
      await deferred.userChoice.catch(() => null);
      deferred = null;
      installListeners.forEach((l) => l());
    },
  };
}

// ---------- armazenamento persistente ----------
/** Pede ao navegador para não apagar os dados do app quando faltar espaço. */
export async function requestPersistence() {
  try {
    if (navigator.storage?.persist && !(await navigator.storage.persisted())) await navigator.storage.persist();
  } catch {
    /* ignora */
  }
}

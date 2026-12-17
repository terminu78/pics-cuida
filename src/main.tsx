import { render } from 'preact';
import { registerSW } from 'virtual:pwa-register';
import { App } from './app';
import './styles/tokens.css';
import './styles/base.css';
import './pages/pages.css';

render(<App />, document.getElementById('app')!);

// Offline: o service worker guarda o app no aparelho e se atualiza sozinho.
if (!__PREVIEW__ && 'serviceWorker' in navigator && import.meta.env.PROD) {
  registerSW({ immediate: true });
}

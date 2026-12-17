import { render } from 'preact';
import { App } from './app';
import { ErrorBoundary } from './components/ErrorBoundary';
import { setupServiceWorker } from './services/pwa';
import './styles/tokens.css';
import './styles/base.css';
import './pages/pages.css';

render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>,
  document.getElementById('app')!,
);

// Offline: o service worker guarda o app no aparelho.
setupServiceWorker();

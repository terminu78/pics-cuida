import type { IconName, Tab } from '../types';
import { Icon } from './Icon';
import { NewStar } from './NewStar';
import './nav.css';

const TABS: { id: Tab; label: string; icon: IconName }[] = [
  { id: 'inicio', label: 'Início', icon: 'home' },
  { id: 'autocuidado', label: 'Autocuidado', icon: 'leaf' },
  { id: 'jornada', label: 'Jornada', icon: 'path' },
  { id: 'companheiro', label: 'Companheiro', icon: 'paw' },
  { id: 'aprender', label: 'Aprender', icon: 'book' },
];

export function BottomNav({ tab, onChange, hint }: { tab: Tab; onChange: (t: Tab) => void; hint?: Tab | null }) {
  return (
    <nav class="bottom-nav" aria-label="Navegação principal">
      {TABS.map((t) => (
        <button
          key={t.id}
          type="button"
          class={`bottom-nav__item ${tab === t.id ? 'is-active' : ''} ${hint === t.id ? 'is-hint' : ''}`}
          aria-current={tab === t.id ? 'page' : undefined}
          onClick={() => onChange(t.id)}
        >
          <span class="bottom-nav__icon has-star">
            <Icon name={t.icon} size={22} />
            {t.id === 'autocuidado' && <NewStar id="missoes" label="Novidade: missões de autocuidado" />}
          </span>
          <span class="bottom-nav__label">{t.label}</span>
        </button>
      ))}
    </nav>
  );
}

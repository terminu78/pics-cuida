import type { IconName } from '../types';

/** Ícones de traço simples (24×24), desenhados para o app. Herdam a cor do texto. */
const PATHS: Record<IconName, string> = {
  home: 'M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1z',
  leaf: 'M5 19c0-8 5-13 14-14-1 9-6 14-14 14zm0 0 7-7',
  path: 'M4 20c3-3 4-6 8-7s5-4 3-6M15 7l2-3 2 3M7 20h0',
  paw: 'M8.5 9.5a1.6 2 0 1 0 0-.01M15.5 9.5a1.6 2 0 1 0 0-.01M5 13a1.4 1.7 0 1 0 0-.01M19 13a1.4 1.7 0 1 0 0-.01M12 13c-2.5 0-4.5 2.6-4.5 4.4 0 1.4 1.2 2.1 2.5 2.1.9 0 1.3-.4 2-.4s1.1.4 2 .4c1.3 0 2.5-.7 2.5-2.1 0-1.8-2-4.4-4.5-4.4z',
  book: 'M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5V19c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5zM12 6v13.5',
  gear: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm7.4 3a7.4 7.4 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7.3 7.3 0 0 0-2-1.2L14.5 3h-5l-.4 2.6a7.3 7.3 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6a7.4 7.4 0 0 0 0 2.4l-2 1.6 2 3.4 2.4-1a7.3 7.3 0 0 0 2 1.2l.4 2.6h5l.4-2.6a7.3 7.3 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z',
  wind: 'M3 9h11a3 3 0 1 0-3-3M3 15h15a3 3 0 1 1-3 3M3 12h8',
  eye: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
  stretch: 'M12 4.5a1.5 1.5 0 1 0 0 .01M5 8l7 2 7-2M12 10v5l-3 5M12 15l3 5',
  walk: 'M13 4.5a1.5 1.5 0 1 0 0 .01M10 21l2-6 3 3v3M8 12l2-4 4 1 2 3M12 15l-1-6',
  moon: 'M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z',
  pen: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
  drop: 'M12 3.5s6 6.4 6 10.5a6 6 0 0 1-12 0c0-4.1 6-10.5 6-10.5z',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  back: 'M15 5l-7 7 7 7',
  sparkle: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM18.5 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z',
  lock: 'M6.5 10.5h11v9h-11zM8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5',
  heart: 'M12 19.5s-7.5-4.4-7.5-9.6A4.1 4.1 0 0 1 12 7.5a4.1 4.1 0 0 1 7.5 2.4c0 5.2-7.5 9.6-7.5 9.6z',
  play: 'M8 5.5v13l10-6.5z',
  swap: 'M7 7h11l-3-3M17 17H6l3 3',
  external: 'M14 5h5v5M19 5l-8 8M17 14v5H5V7h5',
  coin: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM12 6.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM12 9.5v5',
  ball: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM4.6 9.5c3 1.5 11.8 1.5 14.8 0M4.6 14.5c3-1.5 11.8-1.5 14.8 0',
};

export function Icon({ name, size = 24, label }: { name: IconName; size?: number; label?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden={label ? undefined : 'true'}
      role={label ? 'img' : undefined}
      aria-label={label}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

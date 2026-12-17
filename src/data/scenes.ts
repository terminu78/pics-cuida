import type { SceneId } from '../types';

/** Regiões: cenários do Início, liberados pelo nível. Nunca são perdidos depois de liberados. */
export const SCENES: { id: SceneId; name: string; level: number; desc: string }[] = [
  { id: 'montanha', name: 'Montanha', level: 1, desc: 'A vila entre picos nevados.' },
  { id: 'floresta', name: 'Floresta', level: 3, desc: 'Pinheiros, cabana e sombra fresca.' },
  { id: 'campo', name: 'Campo florido', level: 5, desc: 'Colinas com flores e um moinho.' },
];

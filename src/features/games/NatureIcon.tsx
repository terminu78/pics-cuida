/** Ícones coloridos da natureza para os minijogos (SVG 40×40). */
export type NatureId = 'folha' | 'flor' | 'sol' | 'lua' | 'gota' | 'passaro' | 'cogumelo' | 'borboleta' | 'caracol' | 'pinheiro';

export const NATURE_NAMES: Record<NatureId, string> = {
  folha: 'folha',
  flor: 'flor',
  sol: 'sol',
  lua: 'lua',
  gota: 'gota de água',
  passaro: 'passarinho',
  cogumelo: 'cogumelo',
  borboleta: 'borboleta',
  caracol: 'caracol',
  pinheiro: 'pinheiro',
};

export function NatureIcon({ id, size = 40 }: { id: NatureId; size?: number }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true">
      {id === 'folha' && (
        <>
          <path d="M8 32C8 16 18 8 33 7c-1 15-9 25-25 25z" fill="#77917B" />
          <path d="M8 32 25 15" stroke="#405E50" stroke-width="2" stroke-linecap="round" />
        </>
      )}
      {id === 'flor' && (
        <>
          <path d="M20 26v11" stroke="#5E7D66" stroke-width="2.5" />
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={20 + Math.cos((a * Math.PI) / 180) * 7} cy={17 + Math.sin((a * Math.PI) / 180) * 7} r="6" fill="#F2B8C6" />
          ))}
          <circle cx="20" cy="17" r="4.5" fill="#F3D27A" />
        </>
      )}
      {id === 'sol' && (
        <>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <path key={a} d="M20 3v6" stroke="#E9B949" stroke-width="3" stroke-linecap="round" transform={`rotate(${a} 20 20)`} />
          ))}
          <circle cx="20" cy="20" r="9" fill="#F3D27A" />
        </>
      )}
      {id === 'lua' && (
        <>
          <path d="M25 5a15 15 0 1 0 10 25A12 12 0 0 1 25 5z" fill="#E9B949" />
          <circle cx="15" cy="18" r="1.6" fill="#D39E2F" />
          <circle cx="19" cy="27" r="1.2" fill="#D39E2F" />
        </>
      )}
      {id === 'gota' && <path d="M20 5s11 12 11 19a11 11 0 0 1-22 0C9 17 20 5 20 5z" fill="#7FA7BD" />}
      {id === 'passaro' && (
        <>
          <ellipse cx="19" cy="23" rx="12" ry="9" fill="#54758D" />
          <circle cx="27" cy="15" r="7" fill="#54758D" />
          <path d="M33 15l5 2-5 2z" fill="#E9B949" />
          <circle cx="29" cy="14" r="1.6" fill="#fff" />
          <path d="M8 21c-4-3-6-1-6 2 3 1 5 1 6-2z" fill="#405E50" />
          <ellipse cx="19" cy="26" rx="7" ry="4" fill="#F7F7F3" />
        </>
      )}
      {id === 'cogumelo' && (
        <>
          <rect x="15" y="20" width="10" height="14" rx="4" fill="#EAE5D9" />
          <path d="M5 22C5 11 13 6 20 6s15 5 15 16z" fill="#C9675C" />
          <circle cx="14" cy="14" r="2.5" fill="#F7F7F3" />
          <circle cx="25" cy="12" r="2" fill="#F7F7F3" />
          <circle cx="28" cy="18" r="1.6" fill="#F7F7F3" />
        </>
      )}
      {id === 'borboleta' && (
        <>
          <path d="M20 20C14 6 3 7 4 15c1 5 9 6 16 5zM20 20c-6 2-13 6-10 12 3 3 8-1 10-12z" fill="#F2B8C6" />
          <path d="M20 20c6-14 17-13 16-5-1 5-9 6-16 5zM20 20c6 2 13 6 10 12-3 3-8-1-10-12z" fill="#E9A3B5" />
          <rect x="19" y="10" width="2.4" height="20" rx="1.2" fill="#405E50" />
        </>
      )}
      {id === 'caracol' && (
        <>
          <path d="M4 32h26c4 0 5-4 3-6" stroke="#C9A66B" stroke-width="5" stroke-linecap="round" fill="none" />
          <circle cx="18" cy="21" r="10" fill="#B9775A" />
          <path d="M18 21a4 4 0 1 1 4 4 7 7 0 1 1-8-8" stroke="#8E5A3F" stroke-width="2" fill="none" />
          <path d="M31 26l3-7M33 27l5-5" stroke="#C9A66B" stroke-width="1.6" stroke-linecap="round" />
        </>
      )}
      {id === 'pinheiro' && (
        <>
          <rect x="18" y="30" width="4" height="7" fill="#8E6440" />
          <path d="M20 3 32 20H8z" fill="#5E7D66" />
          <path d="M20 12 35 32H5z" fill="#405E50" />
        </>
      )}
    </svg>
  );
}

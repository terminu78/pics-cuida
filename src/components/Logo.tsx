/** Marca PICS Cuida: sol nascendo sobre duas colinas, com uma folha. */
export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="24" fill="#A9C6D5" />
      <circle cx="30" cy="20" r="7" fill="#F7F7F3" />
      <path d="M0 31c8-6 15-7 22-3s14 3 26-3v23H0z" fill="#77917B" />
      <path d="M0 38c9-4 18-4 26-1s15 2 22-1v12H0z" fill="#405E50" />
      <path d="M13 29c0-5 3-8 8-9-.6 5-3.6 8-8 9zm0 0 4-4" fill="none" stroke="#F7F7F3" stroke-width="1.6" stroke-linecap="round" />
    </svg>
  );
}

export function Logo({ size = 36, slogan = false }: { size?: number; slogan?: boolean }) {
  return (
    <div class="logo">
      <LogoMark size={size} />
      <div>
        <div class="logo__name">
          PICS <span>Cuida</span>
        </div>
        {slogan && <div class="logo__slogan">Saúde, equilíbrio e bem-estar.</div>}
      </div>
    </div>
  );
}

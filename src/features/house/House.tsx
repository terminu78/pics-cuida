import { useEffect, useRef, useState } from 'preact/hooks';
import type { CompanionId } from '../../types';
import { useStore } from '../../hooks/useStore';
import { getPeriod, useNow } from '../../hooks/useEnvironment';
import { hourOf, skyAt } from '../../components/sky';
import { HOUSE, hasItem, homeLook } from '../../data/house';
import { buyHomeItem, placeHomeItem } from '../../services/progress';
import { Icon } from '../../components/Icon';
import { Companion } from '../pet/Companion';
import './house.css';

/* ---------- desenhos dos móveis (sala em viewBox 360×300) ---------- */
const WALL: Record<string, string> = { creme: '#EFE6D2', salvia: '#CBD8C4', ceu: '#D3E3EC', listras: '#EFE6D2' };

function Bed({ v }: { v: string }) {
  if (v === 'cesta')
    return (
      <g>
        <path d="M62 236 Q60 262 74 266 L146 266 Q160 262 158 236Z" fill="#C9A66B" />
        <path d="M66 244 H154 M64 252 H156 M68 260 H152" stroke="#A8844A" stroke-width="2" />
        <ellipse cx="110" cy="236" rx="48" ry="8" fill="#B38E52" />
        <ellipse cx="110" cy="235" rx="40" ry="6" fill="#EAE5D9" />
      </g>
    );
  if (v === 'caminha')
    return (
      <g>
        <rect x="56" y="222" width="10" height="44" rx="3" fill="#8E6440" />
        <rect x="56" y="244" width="112" height="16" rx="4" fill="#A97C52" />
        <rect x="64" y="236" width="100" height="12" rx="6" fill="#F7F7F3" />
        <path d="M100 236 H164 V250 Q132 256 100 250Z" fill="#54758D" />
        <path d="M108 240 H160" stroke="#A9C6D5" stroke-width="2" />
        <rect x="70" y="230" width="26" height="10" rx="5" fill="#EAE5D9" />
        <rect x="60" y="260" width="6" height="8" fill="#8E6440" />
        <rect x="160" y="260" width="6" height="8" fill="#8E6440" />
      </g>
    );
  return (
    <g>
      <ellipse cx="110" cy="256" rx="46" ry="13" fill="#5E7D66" />
      <ellipse cx="110" cy="252" rx="42" ry="10" fill="#77917B" />
      <ellipse cx="100" cy="249" rx="22" ry="4" fill="#8FA893" opacity="0.7" />
    </g>
  );
}

function Rug({ v }: { v: string }) {
  if (v === 'redondo')
    return (
      <g>
        <ellipse cx="214" cy="262" rx="80" ry="20" fill="#A9C6D5" />
        <ellipse cx="214" cy="262" rx="62" ry="14" fill="none" stroke="#EAE5D9" stroke-width="3" />
        <ellipse cx="214" cy="262" rx="40" ry="8" fill="none" stroke="#54758D" stroke-width="2" opacity="0.6" />
      </g>
    );
  if (v === 'listrado')
    return (
      <g>
        <path d="M150 244 H282 L300 282 H132Z" fill="#EAE5D9" />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M${144 - i * 1.5} ${256 + i * 7} H${288 + i * 1.5}`} stroke={i % 2 ? '#77917B' : '#54758D'} stroke-width="3" />
        ))}
      </g>
    );
  return null;
}

function Picture({ v }: { v: string }) {
  if (v === 'nenhum') return null;
  return (
    <g>
      <rect x="212" y="50" width="68" height="52" rx="3" fill="#8E6440" />
      <rect x="218" y="56" width="56" height="40" fill={v === 'flor' ? '#F3EBDD' : '#DCE8EE'} />
      {v === 'montanha' ? (
        <>
          <path d="M218 96 L236 72 L246 82 L258 66 L274 96Z" fill="#77917B" />
          <path d="M254 71 L258 66 L262 71Z" fill="#F7F7F3" />
          <circle cx="264" cy="64" r="4" fill="#F3D27A" />
        </>
      ) : (
        <>
          <path d="M246 96 V78" stroke="#5E7D66" stroke-width="2" />
          <ellipse cx="240" cy="86" rx="5" ry="2.5" fill="#77917B" transform="rotate(-30 240 86)" />
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={246 + Math.cos((a * Math.PI) / 180) * 5} cy={72 + Math.sin((a * Math.PI) / 180) * 5} r="4" fill="#F2B8C6" />
          ))}
          <circle cx="246" cy="72" r="3" fill="#F3D27A" />
        </>
      )}
    </g>
  );
}

function Light({ v, night }: { v: string; night: boolean }) {
  if (v === 'abajur')
    return (
      <g>
        {night && <circle cx="36" cy="160" r="60" fill="url(#house-glow)" />}
        <rect x="34" y="166" width="4" height="40" fill="#8E6440" />
        <ellipse cx="36" cy="207" rx="12" ry="3" fill="#8E6440" />
        <path d="M22 168 L28 146 H44 L50 168Z" fill={night ? '#F6D58E' : '#EAD9A8'} />
      </g>
    );
  if (v === 'pendente')
    return (
      <g>
        {night && <circle cx="180" cy="70" r="80" fill="url(#house-glow)" />}
        <path d="M180 0 V52" stroke="#5F6B74" stroke-width="1.5" />
        <path d="M164 66 Q164 50 180 50 Q196 50 196 66Z" fill="#54758D" />
        <ellipse cx="180" cy="66" rx="6" ry="3" fill={night ? '#FFF1C2' : '#EAE5D9'} />
      </g>
    );
  return null;
}

function Plant({ v }: { v: string }) {
  if (v === 'nenhum') return null;
  const pot = <path d="M318 214 H350 L346 240 H322Z" fill="#C98B6B" />;
  if (v === 'costela')
    return (
      <g>
        <path d="M334 214 V176" stroke="#405E50" stroke-width="2" />
        {[
          [320, 180, -30],
          [348, 172, 30],
          [326, 196, -60],
          [344, 194, 50],
        ].map(([x, y, r], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
            <ellipse rx="14" ry="10" fill="#5E7D66" />
            <path d="M-8 -3 L-2 0 M-6 4 L0 1 M8 -3 L2 0 M6 4 L0 1" stroke="#EFE6D2" stroke-width="1.4" />
          </g>
        ))}
        {pot}
      </g>
    );
  return (
    <g>
      {[-60, -35, -12, 12, 35, 60].map((a, i) => (
        <path key={i} d="M334 214 q0 -26 0 -38" stroke="#77917B" stroke-width="5" stroke-linecap="round" fill="none" transform={`rotate(${a} 334 214)`} />
      ))}
      {pot}
    </g>
  );
}

/** Móveis desenhados pela autora (arte em public/house). x, y = centro da base no chão; w = largura. */
const ART: Record<string, { file: string; size: [number, number]; x: number; y: number; w: number }> = {
  'estante:livros': { file: 'estante', size: [310, 360], x: 316, y: 226, w: 74 },
  'sofa:azul': { file: 'sofa', size: [360, 273], x: 178, y: 226, w: 118 },
  'mesa:redonda': { file: 'mesa', size: [360, 331], x: 292, y: 290, w: 66 },
};
function Art({ slot, v }: { slot: string; v: string }) {
  const a = ART[`${slot}:${v}`];
  if (!a) return null;
  const h = (a.w * a.size[1]) / a.size[0];
  return <image href={`${import.meta.env.BASE_URL}house/${a.file}.webp`} x={a.x - a.w / 2} y={a.y - h} width={a.w} height={h} />;
}

function Room({ look, night, sky }: { look: Record<string, string>; night: boolean; sky: { top: string; bottom: string } }) {
  return (
    <svg class="house__svg" viewBox="0 0 360 300" aria-hidden="true">
      <defs>
        <linearGradient id="house-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color={sky.top} />
          <stop offset="1" stop-color={sky.bottom} />
        </linearGradient>
        <radialGradient id="house-glow">
          <stop offset="0" stop-color="#FFE7A8" stop-opacity="0.55" />
          <stop offset="1" stop-color="#FFE7A8" stop-opacity="0" />
        </radialGradient>
        <pattern id="house-stripes" width="24" height="10" patternUnits="userSpaceOnUse">
          <rect width="10" height="10" fill="#E2D5B8" />
        </pattern>
      </defs>
      <rect width="360" height="212" fill={WALL[look.parede] ?? WALL.creme} />
      {look.parede === 'listras' && <rect width="360" height="212" fill="url(#house-stripes)" opacity="0.7" />}
      {/* janela: o céu acompanha a hora do celular */}
      <rect x="34" y="44" width="88" height="84" rx="4" fill="#F7F7F3" />
      <rect x="40" y="50" width="76" height="72" fill="url(#house-sky)" />
      <path d="M78 50 V122 M40 86 H116" stroke="#F7F7F3" stroke-width="4" />
      <rect x="30" y="126" width="96" height="6" rx="2" fill="#E8DFC9" />
      {/* chão de madeira */}
      <rect y="210" width="360" height="90" fill="#C49668" />
      {[232, 256, 280].map((y) => (
        <path key={y} d={`M0 ${y} H360`} stroke="#A97C52" stroke-width="1.2" />
      ))}
      {[60, 150, 250, 330, 20, 110, 210, 300].map((x, i) => (
        <path key={i} d={`M${x} ${i < 4 ? 210 : 232} v22`} stroke="#A97C52" stroke-width="1.2" />
      ))}
      <rect y="204" width="360" height="7" fill="#F7F7F3" opacity="0.75" />
      <Picture v={look.quadro} />
      <Art slot="estante" v={look.estante} />
      <Art slot="sofa" v={look.sofa} />
      <Rug v={look.tapete} />
      {/* planta entre o sofá e a estante */}
      <g transform="translate(-76 0)">
        <Plant v={look.planta} />
      </g>
      <Art slot="mesa" v={look.mesa} />
      <Bed v={look.cama} />
      {night && <rect width="360" height="300" fill="#14202c" opacity="0.32" />}
      {/* a luz vem depois da sombra da noite, para o brilho aparecer */}
      <Light v={look.luz} night={night} />
    </svg>
  );
}

/* ---------- tela da casinha ---------- */
export function House({ onClose }: { onClose: () => void }) {
  const s = useStore();
  const now = useNow();
  const night = getPeriod(now, s.nightStart) === 'noite';
  const p = skyAt(hourOf(now));
  const [tab, setTab] = useState(HOUSE[0].id);
  const [preview, setPreview] = useState<string | null>(null);
  const look = { ...homeLook(s.home), ...(preview ? { [tab]: preview } : {}) };

  // largura da sala para escalar o companheiro junto com o desenho
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(360);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const u = w / 360;

  const slot = HOUSE.find((x) => x.id === tab)!;
  const asleep = night;
  // acordado fica no tapete; à noite dorme na cama
  const petStyle = asleep ? { left: `${(110 / 360) * 100}%`, bottom: `${((300 - 258) / 300) * 100}%` } : { left: `${(214 / 360) * 100}%`, bottom: `${((300 - 266) / 300) * 100}%` };

  return (
    <div class="checkin house">
      <header class="mission__top">
        <button type="button" class="icon-btn" onClick={onClose} aria-label="Sair da casinha">
          <Icon name="back" />
        </button>
        <span class="small muted">Casinha</span>
        <span class="coins coins--sm">
          <Icon name="coin" size={18} /> <strong>{s.coins}</strong>
        </span>
      </header>

      <div class="house__room" ref={box}>
        <Room look={look} night={night} sky={{ top: p.skyTop, bottom: p.skyBottom }} />
        <div class="house__pet" style={petStyle}>
          <Companion id={s.companion as CompanionId} height={Math.round(92 * u)} mode={asleep ? 'sleep' : 'idle'} wear={s.wearing} />
        </div>
      </div>

      <section class="house__panel">
        <h2 class="section-title">Decorar</h2>
        <div class="chips-scroll" role="tablist" aria-label="Lugares da casa">
          {HOUSE.map((x) => (
            <button
              key={x.id}
              type="button"
              role="tab"
              aria-selected={tab === x.id}
              class={`filter ${tab === x.id ? 'is-on' : ''}`}
              onClick={() => (setTab(x.id), setPreview(null))}
            >
              {x.name}
            </button>
          ))}
        </div>
        <div class="house__opts">
          {slot.options.map((o) => {
            const mine = hasItem(s.homeOwned, slot.id, o.id);
            const using = homeLook(s.home)[slot.id] === o.id;
            const looking = preview === o.id;
            return (
              <div key={o.id} class={`card house__opt ${using ? 'is-on' : ''} ${looking ? 'is-preview' : ''}`}>
                <strong>{o.name}</strong>
                {using ? (
                  <span class="small muted">
                    <Icon name="check" size={16} /> Na casa
                  </span>
                ) : mine ? (
                  <button type="button" class="btn btn--sm" onClick={() => (placeHomeItem(slot.id, o.id), setPreview(null))}>
                    Usar
                  </button>
                ) : looking ? (
                  s.coins >= o.price ? (
                    <button type="button" class="btn btn--sm" onClick={() => buyHomeItem(slot.id, o.id) && setPreview(null)}>
                      Comprar por {o.price}
                    </button>
                  ) : (
                    <span class="small muted">
                      <Icon name="coin" size={16} /> {o.price} · faltam {o.price - s.coins}
                    </span>
                  )
                ) : (
                  <button type="button" class="btn btn--sm btn--ghost" onClick={() => setPreview(o.id)}>
                    Ver na casa · {o.price}
                  </button>
                )}
              </div>
            );
          })}
        </div>
        <p class="small muted mt">Toque em "Ver na casa" para experimentar antes de comprar. O que você compra fica para sempre.</p>
      </section>
    </div>
  );
}

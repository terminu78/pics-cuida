import { useEffect, useRef, useState } from 'preact/hooks';
import type { CompanionId } from '../../types';
import { useStore } from '../../hooks/useStore';
import { getPeriod, useNow } from '../../hooks/useEnvironment';
import { hourOf, skyAt } from '../../components/sky';
import { getCompanion } from '../../data/companions';
import { Icon } from '../../components/Icon';
import { Companion } from '../pet/Companion';
import '../house/house.css';

/**
 * Casa de cada companheiro: um lugar fixo que combina com ele (não é personalizável).
 * Desenhos em SVG numa área 360×300; o céu acompanha a hora do celular.
 */
interface Home {
  title: string;
  about: string;
  /** Onde o companheiro fica: x e a linha onde os pés apoiam (coordenadas da cena). */
  at: [number, number];
  /** Altura do companheiro, em unidades da cena. */
  h: number;
  /** À noite dorme em outro ponto (ex.: dentro da toca). */
  sleepAt?: [number, number];
  draw: (night: boolean) => preact.JSX.Element;
}

const Sky = ({ night }: { night: boolean }) => (
  <>
    <rect width="360" height="300" fill="url(#ph-sky)" />
    {night &&
      [
        [40, 30],
        [96, 58],
        [150, 22],
        [214, 44],
        [282, 26],
        [330, 64],
      ].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.6" fill="#F7F7F3" opacity="0.85" />)}
    {night ? <path d="M300 40 a16 16 0 1 0 12 26 a12 12 0 1 1 -12 -26Z" fill="#F3D27A" /> : <circle cx="300" cy="52" r="16" fill="#F7E3A3" opacity="0.9" />}
  </>
);

const Tree = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="-4" y="-40" width="8" height="40" fill="#6E5440" />
    <circle cx="0" cy="-54" r="24" fill="#5E7D66" />
    <circle cx="-14" cy="-44" r="14" fill="#77917B" />
    <circle cx="12" cy="-62" r="12" fill="#77917B" />
  </g>
);

const HOMES: Record<CompanionId, Home> = {
  cachorro: {
    title: 'O parque',
    about: 'O Cachorro mora num parque ao ar livre, com gramado, árvores e um banco para descansar depois do passeio.',
    at: [170, 270],
    h: 96,
    draw: (night) => (
      <>
        <path d="M0 196 Q90 170 180 186 T360 178 V300 H0Z" fill="#8FA893" />
        <path d="M0 214 Q120 196 240 212 T360 206 V300 H0Z" fill="#77917B" />
        <Tree x={44} y={214} s={1.2} />
        <Tree x={316} y={208} s={1.1} />
        <Tree x={250} y={200} s={0.7} />
        {/* caminho */}
        <path d="M120 300 Q170 250 230 232 Q280 220 340 222 L360 228 Q290 232 250 246 Q200 266 190 300Z" fill="#E3D6B8" />
        {/* banco */}
        <g>
          <rect x="262" y="236" width="64" height="6" rx="2" fill="#A97C52" />
          <rect x="262" y="224" width="64" height="5" rx="2" fill="#A97C52" />
          <rect x="268" y="242" width="4" height="14" fill="#5F6B74" />
          <rect x="316" y="242" width="4" height="14" fill="#5F6B74" />
        </g>
        {/* poste */}
        {night && <circle cx="96" cy="150" r="50" fill="url(#ph-glow)" />}
        <rect x="94" y="152" width="4" height="84" fill="#5F6B74" />
        <path d="M86 156 H106 L102 144 H90Z" fill="#405E50" />
        <ellipse cx="96" cy="157" rx="6" ry="2.5" fill={night ? '#FFF1C2' : '#EAE5D9'} />
        {/* flores e bola */}
        {[30, 58, 210, 236].map((x, i) => (
          <circle key={x} cx={x} cy={262 + (i % 2) * 14} r="4" fill={i % 2 ? '#F3D27A' : '#F2B8C6'} />
        ))}
        <circle cx="236" cy="280" r="8" fill="#E86F5C" />
        <path d="M228 280 Q236 274 244 280" stroke="#F7F7F3" stroke-width="2" fill="none" />
      </>
    ),
  },
  tatu: {
    title: 'A toca na floresta',
    about: 'O Tatu-bola vive numa floresta de árvores altas e cavou uma toca no chão, quentinha e segura.',
    at: [140, 272],
    h: 84,
    sleepAt: [252, 280],
    draw: () => (
      <>
        <rect y="0" width="360" height="300" fill="#405E50" opacity="0.18" />
        {/* troncos altos ao fundo e à frente */}
        {[
          [20, 14, '#6E5440'],
          [92, 10, '#7D6249'],
          [176, 12, '#6E5440'],
          [300, 16, '#7D6249'],
          [340, 10, '#6E5440'],
        ].map(([x, w, c]) => (
          <rect key={x as number} x={x as number} y="0" width={w as number} height="236" fill={c as string} />
        ))}
        {/* copas lá em cima */}
        <path d="M0 0 H360 V40 Q330 70 300 48 Q270 80 230 52 Q200 76 170 50 Q130 82 100 52 Q60 78 30 50 Q12 64 0 54Z" fill="#405E50" />
        <path d="M0 0 H360 V22 Q320 46 280 26 Q240 50 200 28 Q160 50 120 28 Q80 48 40 26 Q18 40 0 30Z" fill="#5E7D66" />
        {/* chão da floresta */}
        <path d="M0 226 Q180 210 360 226 V300 H0Z" fill="#6F7F58" />
        <path d="M0 246 Q180 232 360 248 V300 H0Z" fill="#77917B" />
        {/* samambaias */}
        {[
          [30, 250],
          [330, 252],
          [86, 236],
        ].map(([x, y]) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            {[-50, -25, 0, 25, 50].map((a) => (
              <path key={a} d="M0 0 q0 -18 0 -26" stroke="#405E50" stroke-width="4" stroke-linecap="round" transform={`rotate(${a})`} />
            ))}
          </g>
        ))}
        {/* toca: montinho de terra com a entrada escura */}
        <ellipse cx="250" cy="262" rx="62" ry="26" fill="#8E6440" />
        <ellipse cx="250" cy="256" rx="54" ry="20" fill="#A97C52" />
        <ellipse cx="250" cy="266" rx="30" ry="16" fill="#3B2A1E" />
        <path d="M222 266 Q250 246 278 266" stroke="#6E5440" stroke-width="3" fill="none" />
        {/* cogumelos */}
        <path d="M312 274 q6 -10 12 0Z" fill="#E86F5C" />
        <rect x="316" y="274" width="4" height="6" fill="#EAE5D9" />
      </>
    ),
  },
  andorinha: {
    title: 'Os galhos da árvore',
    about: 'A Andorinha mora nos galhos de uma árvore grande, de onde vê o vento passar e o céu mudar de cor.',
    at: [222, 150],
    h: 64,
    draw: () => (
      <>
        <path d="M0 236 Q90 210 180 226 T360 216 V300 H0Z" fill="#A9C6D5" opacity="0.7" />
        <path d="M0 256 Q120 240 240 254 T360 250 V300 H0Z" fill="#8FA893" />
        {/* tronco e galhos */}
        <path d="M30 300 Q46 220 40 140 Q38 90 52 40 L74 40 Q64 100 72 150 Q80 230 76 300Z" fill="#6E5440" />
        <path d="M64 152 Q150 136 290 150 L290 158 Q160 148 70 166Z" fill="#7D6249" />
        <path d="M60 96 Q120 72 200 74 L200 80 Q130 82 66 108Z" fill="#7D6249" />
        <path d="M240 152 Q262 130 280 126" stroke="#7D6249" stroke-width="5" stroke-linecap="round" fill="none" />
        {/* folhas */}
        {[
          [70, 40, 46],
          [150, 64, 30],
          [210, 70, 26],
          [290, 140, 24],
          [120, 140, 20],
          [20, 90, 30],
        ].map(([x, y, r]) => (
          <g key={`${x}-${y}`}>
            <circle cx={x} cy={y} r={r} fill="#5E7D66" opacity="0.95" />
            <circle cx={x - r / 3} cy={y + r / 4} r={r / 1.8} fill="#77917B" />
          </g>
        ))}
        {/* ninho */}
        <ellipse cx="150" cy="146" rx="18" ry="8" fill="#A97C52" />
        <path d="M134 144 Q150 152 166 144" stroke="#8E6440" stroke-width="2" fill="none" />
      </>
    ),
  },
  preguica: {
    title: 'O galho perto do rio',
    about: 'A Preguiça vive num galho de árvore, sem pressa, olhando o rio que passa lá embaixo, ao fundo.',
    at: [196, 178],
    h: 92,
    draw: () => (
      <>
        <path d="M0 150 Q80 120 160 140 T360 130 V300 H0Z" fill="#8FA893" />
        {/* rio ao fundo */}
        <path d="M0 196 Q120 176 220 190 T360 182 V230 Q240 222 140 236 T0 238Z" fill="#A9C6D5" />
        <path d="M30 212 H80 M160 206 H220 M260 214 H320" stroke="#F7F7F3" stroke-width="2" stroke-linecap="round" opacity="0.8" />
        <path d="M0 238 Q140 226 360 232 V300 H0Z" fill="#77917B" />
        <Tree x={300} y={196} s={0.8} />
        <Tree x={40} y={190} s={0.6} />
        {/* árvore e o galho onde ela mora */}
        <path d="M300 300 Q290 230 304 170 Q318 110 312 0 L340 0 Q346 110 332 170 Q320 240 330 300Z" fill="#6E5440" />
        <path d="M310 172 Q220 168 60 186 L62 196 Q220 182 312 186Z" fill="#7D6249" />
        <path d="M110 186 Q96 170 84 162" stroke="#7D6249" stroke-width="4" stroke-linecap="round" fill="none" />
        {[
          [84, 160],
          [70, 176],
          [130, 192],
          [250, 196],
        ].map(([x, y], i) => (
          <ellipse key={i} cx={x} cy={y} rx="9" ry="5" fill="#5E7D66" transform={`rotate(${i * 30 - 30} ${x} ${y})`} />
        ))}
        <path d="M296 0 Q330 40 360 20 V0Z" fill="#5E7D66" />
      </>
    ),
  },
  gato: {
    title: 'A janela do prédio',
    about: 'O Gato mora num prédio da cidade e passa o dia na janela, observando a rua e tomando sol.',
    at: [180, 214],
    h: 92,
    draw: (night) => (
      <>
        {/* fachada */}
        <rect x="24" y="0" width="312" height="300" fill="#E6D4BC" />
        <rect x="24" y="0" width="312" height="300" fill="none" stroke="#CDB797" stroke-width="2" />
        {[60, 140, 220].map((y) => (
          <path key={y} d={`M24 ${y} H336`} stroke="#D6C2A4" stroke-width="1.5" />
        ))}
        {/* janelas vizinhas */}
        {[
          [44, 20],
          [268, 20],
          [44, 240],
          [268, 240],
        ].map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <rect x={x} y={y} width="48" height="52" rx="3" fill={night ? '#F6D58E' : '#A9C6D5'} opacity={night ? 0.9 : 1} />
            <path d={`M${x + 24} ${y} v52 M${x} ${y + 26} h48`} stroke="#F7F7F3" stroke-width="3" />
          </g>
        ))}
        {/* a janela do gato */}
        <rect x="110" y="86" width="140" height="132" rx="6" fill="#F7F7F3" />
        <rect x="118" y="94" width="124" height="120" fill={night ? '#3B4A5A' : '#DCE8EE'} />
        {night && <rect x="118" y="94" width="124" height="120" fill="#F6D58E" opacity="0.35" />}
        {/* cortinas */}
        <path d="M118 94 H146 Q136 150 150 214 H118Z" fill="#54758D" opacity="0.85" />
        <path d="M242 94 H214 Q224 150 210 214 H242Z" fill="#54758D" opacity="0.85" />
        {/* parapeito e floreira */}
        <rect x="100" y="212" width="160" height="10" rx="3" fill="#CDB797" />
        <rect x="112" y="222" width="136" height="20" rx="3" fill="#A97C52" />
        {[124, 148, 212, 236].map((x, i) => (
          <g key={x}>
            <path d={`M${x} 222 v-10`} stroke="#405E50" stroke-width="2" />
            <circle cx={x} cy="210" r="5" fill={i % 2 ? '#F3D27A' : '#F2B8C6'} />
          </g>
        ))}
        {/* calçada lá embaixo */}
        <rect x="0" y="292" width="360" height="8" fill="#B9B4AA" />
      </>
    ),
  },
};

export function PetHome({ onClose }: { onClose: () => void }) {
  const s = useStore();
  const now = useNow();
  const night = getPeriod(now, s.nightStart) === 'noite';
  const p = skyAt(hourOf(now));
  const id = s.companion as CompanionId;
  const info = getCompanion(id);
  const home = HOMES[id];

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
  const [x, y] = night && home.sleepAt ? home.sleepAt : home.at;

  return (
    <div class="checkin house">
      <header class="mission__top">
        <button type="button" class="icon-btn" onClick={onClose} aria-label={`Sair da casa de ${info.name}`}>
          <Icon name="back" />
        </button>
        <span class="small muted">Casa de {info.name}</span>
        <span />
      </header>

      <div class="house__room" ref={box}>
        <svg class="house__svg" viewBox="0 0 360 300" aria-hidden="true">
          <defs>
            <linearGradient id="ph-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color={p.skyTop} />
              <stop offset="1" stop-color={p.skyBottom} />
            </linearGradient>
            <radialGradient id="ph-glow">
              <stop offset="0" stop-color="#FFE7A8" stop-opacity="0.6" />
              <stop offset="1" stop-color="#FFE7A8" stop-opacity="0" />
            </radialGradient>
          </defs>
          <Sky night={night} />
          {home.draw(night)}
          {night && <rect width="360" height="300" fill="#14202c" opacity="0.3" />}
        </svg>
        <div class="house__pet" style={{ left: `${(x / 360) * 100}%`, bottom: `${((300 - y) / 300) * 100}%` }}>
          <Companion id={id} height={Math.round(home.h * u)} mode={night ? 'sleep' : 'idle'} wear={s.wearing} />
        </div>
      </div>

      <section class="house__panel">
        <h2 class="section-title">{home.title}</h2>
        <p class="muted">{home.about}</p>
        <p class="small muted">{night ? `${info.name} está dormindo. Volte de dia para uma visita!` : `Toque em ${info.name.toLowerCase()} para conversar.`}</p>
        <p class="small muted">Esta casa é do jeitinho de {info.name.toLowerCase()} e não muda. A casa que você decora é a sua: "Minha casa", na tela Início.</p>
      </section>
    </div>
  );
}

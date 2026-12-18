import { useEffect, useRef, useState } from 'preact/hooks';
import type { CompanionId, PetMode, Pose } from '../../types';
import { getCompanion, poseSize, poseUrl } from '../../data/companions';
import { accessoryUrl, anchorFor, getAccessory, wornArt } from '../../data/accessories';
import { usePageVisible } from '../../hooks/useEnvironment';
import { voice } from '../../services/sound';
import { CURIOSITIES } from '../../data/curiosities';
import './companion.css';

const POSES: Pose[] = ['parado', 'piscar', 'feliz', 'dormindo'];

interface Props {
  id: CompanionId;
  mode?: PetMode;
  /** Altura, em px, da pose "parado". As outras poses mantêm a mesma escala. */
  height?: number;
  /** Virado para a direita (as artes originais olham para a esquerda). */
  flip?: boolean;
  walking?: boolean;
  /** Mostrar balão de fala ao toque */
  talk?: boolean;
  onTap?: () => void;
  /** Fala vinda de fora (ex.: ao regar a planta). Muda o `n` para mostrar de novo. */
  say?: { text: string; n: number };
  /** Acessórios vestidos (ids). */
  wear?: string[];
}

/**
 * Companheiro de jornada.
 * As 4 poses ficam empilhadas e já decodificadas: trocar de pose é só mostrar outra camada,
 * sem atraso nem piscadas de carregamento. Animações são CSS (transform/opacity),
 * que o navegador acelera na GPU.
 */
export function Companion({ id, mode = 'idle', height = 120, flip = false, walking = false, talk = true, onTap, say, wear }: Props) {
  const info = getCompanion(id);
  const visible = usePageVisible();
  const [blink, setBlink] = useState(false);
  const [reaction, setReaction] = useState(0); // >0 enquanto reage ao toque
  const [bubble, setBubble] = useState<string | null>(null);
  const timers = useRef<number[]>([]);
  const bubbleAt = useRef(0);

  // descansando na grama usa a pose deitada, mas sem os "zzz"
  const lying = (mode === 'sleep' || mode === 'rest') && !reaction;
  const sleeping = mode === 'sleep' && !reaction;
  const effective: PetMode = reaction ? 'happy' : mode;
  const pose: Pose = lying ? 'dormindo' : effective === 'happy' ? 'feliz' : blink ? 'piscar' : 'parado';
  const k = height / poseSize(id, 'parado')[1];

  // piscar em intervalos naturais e irregulares; para quando o app está em segundo plano
  useEffect(() => {
    if (!visible || effective === 'sleep' || effective === 'rest' || effective === 'happy') return;
    let t: number;
    const loop = () => {
      t = window.setTimeout(() => {
        setBlink(true);
        t = window.setTimeout(() => {
          setBlink(false);
          // às vezes, uma piscada dupla
          if (Math.random() < 0.2) {
            t = window.setTimeout(() => {
              setBlink(true);
              t = window.setTimeout(() => (setBlink(false), loop()), 120);
            }, 160);
          } else loop();
        }, 130);
      }, 2400 + Math.random() * 3800);
    };
    loop();
    return () => {
      clearTimeout(t);
      setBlink(false);
    };
  }, [visible, effective]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  useEffect(() => {
    if (!say) return;
    setBubble(say.text);
    const t = window.setTimeout(() => setBubble((b) => (b === say.text ? null : b)), 3200);
    return () => clearTimeout(t);
  }, [say?.n]);

  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  const tap = () => {
    onTap?.();
    voice(id);
    const n = Date.now();
    setReaction(n);
    later(() => setReaction((r) => (r === n ? 0 : r)), mode === 'sleep' ? 2600 : 1600);
    if (talk) {
      const pool = lying ? info.sleepLines : info.lines;
      // às vezes, acordado, conta uma curiosidade de saúde
      const text =
        !lying && Math.random() < 0.35
          ? `Sabia? ${CURIOSITIES[Math.floor(Math.random() * CURIOSITIES.length)].text}`
          : pool[Math.floor(Math.random() * pool.length)];
      setBubble(text);
      const n = Date.now();
      bubbleAt.current = n;
      later(() => bubbleAt.current === n && setBubble(null), Math.max(2800, text.length * 60));
    }
  };

  const [w] = poseSize(id, pose);

  return (
    <div
      class={`pet pet--${lying ? mode : effective} ${walking ? 'pet--walking' : ''}`}
      style={{ '--pet-h': `${height}px`, '--pet-w': `${w * k}px` } as Record<string, string>}
    >
      {bubble && (
        <div class="pet__bubble" role="status">
          {bubble}
        </div>
      )}
      <div class="pet__shadow" />
      <button
        type="button"
        class="pet__body"
        onClick={tap}
        aria-label={`${info.name}: toque para interagir`}
      >
        <div class={`pet__flip ${flip ? 'is-flipped' : ''}`}>
          {POSES.map((p) => {
            const [pw, ph] = poseSize(id, p);
            return (
              <img
                key={p}
                src={poseUrl(id, p)}
                width={Math.round(pw * k)}
                height={Math.round(ph * k)}
                alt=""
                decoding="async"
                draggable={false}
                class={`pet__img ${p === pose ? 'is-on' : ''}`}
              />
            );
          })}
          {wear?.map((wid) => {
            const a = getAccessory(wid);
            const anc = a && anchorFor(id, pose, a);
            if (!a || !anc) return null;
            const [pw, ph] = poseSize(id, pose);
            const [ax, ay, aw, rot] = anc;
            const w = aw * pw * k;
            const art = wornArt(a);
            return (
              <img
                key={wid}
                src={accessoryUrl(art.file)}
                width={Math.round(w)}
                height={Math.round((w * art.size[1]) / art.size[0])}
                alt=""
                decoding="async"
                draggable={false}
                class="pet__acc"
                style={{
                  left: `calc(50% + ${((ax - 0.5) * pw * k).toFixed(1)}px)`,
                  top: `${(height - ph * k + ay * ph * k).toFixed(1)}px`,
                  transformOrigin: `${art.origin[0] * 100}% ${art.origin[1] * 100}%`,
                  transform: `translate(${-art.origin[0] * 100}%, ${-art.origin[1] * 100}%) rotate(${rot}deg)`,
                }}
              />
            );
          })}
        </div>
      </button>
      {sleeping && (
        <div class="pet__zzz" aria-hidden="true">
          <span>z</span>
          <span>z</span>
          <span>z</span>
        </div>
      )}
      {reaction > 0 && (
        <div class="pet__sparkles" aria-hidden="true" key={reaction}>
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
      )}
    </div>
  );
}

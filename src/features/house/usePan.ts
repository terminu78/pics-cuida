import { useEffect, useRef, useState } from 'preact/hooks';

/**
 * Cena larga que desliza para os lados (arrastando ou pelas setas), como a Minha casa.
 * `start` é a fração da largura da cena que aparece no meio ao abrir (0 a 1).
 * `key` reposiciona a cena quando muda (outra casa escolhida).
 */
export function usePan(start: number, key?: unknown) {
  const view = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const panX = useRef(0);
  const drag = useRef<{ x: number; start: number; moved: boolean } | null>(null);
  const [w, setW] = useState(0);
  const [maxPan, setMaxPan] = useState(0);
  const [panAt, setPanAt] = useState(0);
  const startRef = useRef(start);
  startRef.current = start;

  const setPan = (x: number) => {
    const max = Math.max(0, (box.current?.offsetWidth ?? 0) - (view.current?.clientWidth ?? 0));
    panX.current = Math.round(Math.min(max, Math.max(0, x)));
    if (box.current) box.current.style.transform = `translateX(${-panX.current}px)`;
    setPanAt(panX.current);
  };
  const center = () => {
    const rw = box.current?.offsetWidth ?? 0;
    setPan(startRef.current * rw - (view.current?.clientWidth ?? 0) / 2);
  };

  useEffect(() => {
    const v = view.current;
    const el = box.current;
    if (!v || !el) return;
    let first = true;
    const ro = new ResizeObserver(() => {
      const rw = el.offsetWidth;
      setW(rw);
      setMaxPan(Math.max(0, rw - v.clientWidth));
      if (first && rw) (first = false), center();
      else setPan(panX.current);
    });
    ro.observe(v);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => center(), [key]);

  const handlers = {
    onPointerDown: (e: PointerEvent) => {
      drag.current = { x: e.clientX, start: panX.current, moved: false };
    },
    onPointerMove: (e: PointerEvent) => {
      const d = drag.current;
      if (!d) return;
      const dx = e.clientX - d.x;
      if (!d.moved && Math.abs(dx) < 8) return;
      if (!d.moved) box.current?.setPointerCapture?.(e.pointerId);
      d.moved = true;
      setPan(d.start - dx);
    },
    onPointerUp: () => (drag.current = null),
    onPointerCancel: () => (drag.current = null),
  };
  const step = () => (view.current?.clientWidth ?? 300) * 0.6;

  return { view, box, w, maxPan, panAt, left: () => setPan(panX.current - step()), right: () => setPan(panX.current + step()), handlers };
}

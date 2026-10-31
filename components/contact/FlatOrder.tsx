"use client";

import { useEffect, useRef } from "react";
import { InkMotion, ORDER_H, ORDER_W, STAMP_LANDING, drawOrder, loadMark, readFonts, type OrderData } from "./work-order";

/* ————————————————————————————————————————————————————————————————
   The work order as a flat printed card: phones, short screens and
   reduced motion, on the contact page and the thank-you page. The same
   drawing as the 3D card's face; a stamp landing gives it a small
   press. `still` settles every mark at once (reduced motion).
   ———————————————————————————————————————————————————————————————— */

const SCALE = 1.4;

export default function FlatOrder({
  data,
  still = false,
  className = "",
}: {
  data: OrderData;
  still?: boolean;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const fonts = useRef<ReturnType<typeof readFonts> | null>(null);
  const motion = useRef(new InkMotion());
  const latest = useRef(data);
  latest.current = data;
  const raf = useRef(0);

  const paint = () => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return { moving: false, ready: 1, received: 1 };
    fonts.current ??= readFonts();
    const ink = motion.current.at();
    drawOrder(ctx, latest.current, fonts.current, SCALE, still ? undefined : ink);
    return still ? { moving: false, ready: 1, received: 1 } : ink;
  };

  useEffect(() => {
    motion.current.note(data);
    cancelAnimationFrame(raf.current);
    const first = paint();
    if (!first.moving) return;
    let last = { ready: first.ready, received: first.received };
    const loop = () => {
      const ink = paint();
      const landed =
        (last.ready < STAMP_LANDING && ink.ready >= STAMP_LANDING) ||
        (last.received < STAMP_LANDING && ink.received >= STAMP_LANDING);
      if (landed) {
        card.current?.animate([{ transform: "scale(0.982)" }, { transform: "scale(1)" }], {
          duration: 320,
          easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
          composite: "add",
        });
      }
      last = { ready: ink.ready, received: ink.received };
      if (ink.moving) raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  // Redraw once the faces and the DG mark have loaded.
  useEffect(() => {
    let live = true;
    Promise.all([document.fonts?.ready, loadMark()]).then(() => {
      if (!live) return;
      fonts.current = readFonts();
      paint();
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={card}
      className={`relative mx-auto w-full max-w-[440px] lg:max-w-[500px] lg:-rotate-2 ${className}`}
    >
      <canvas
        ref={canvas}
        width={Math.round(ORDER_W * SCALE)}
        height={Math.round(ORDER_H * SCALE)}
        aria-hidden
        className="block h-auto w-full rounded-[3px] shadow-[0_1px_1px_rgba(0,0,0,0.3),0_14px_28px_-10px_rgba(0,0,0,0.55),0_44px_90px_-34px_rgba(0,0,0,0.85)]"
      />
      {/* The room's light across the stock: brighter top left, falling away. */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[3px] mix-blend-soft-light"
        style={{
          background:
            "linear-gradient(122deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.06) 34%, rgba(0,0,0,0) 58%, rgba(8,16,32,0.2) 100%)",
        }}
      />
    </div>
  );
}

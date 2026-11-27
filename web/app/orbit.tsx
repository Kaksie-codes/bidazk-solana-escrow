"use client";

/* A ring that wraps around a product screen, with labelled chips revolving
   on it like planets. The ring's back half is drawn behind the device and
   its front half in front, and each chip passes behind the device on the
   far side (smaller, fainter) and in front on the near side, so the device
   sits inside the orbit.

   Positions are in % of the visual area, set straight on the DOM every
   frame (no React re-render). With reduced motion the chips hold still. */

import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import styles from "./orbit.module.css";

export type OrbitItem = { label: string; icon: string };

/* Ellipse in % of the container. */
const CX = 50;
const RX = 44;
/* Keep chips this many px inside the card edge as they pass the ring's ends. */
const EDGE = 10;
const SECONDS_PER_LAP = 26;

export default function Orbit({
  items,
  cy = 52,
  ry = 16,
}: {
  items: OrbitItem[];
  /* Vertical centre and radius of the ring, in % of the visual's height. */
  cy?: number;
  ry?: number;
}) {
  const reduced = useReducedMotion();
  const refs = useRef<(HTMLSpanElement | null)[]>([]);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const place = (seconds: number) => {
      const width = wrapRef.current?.clientWidth ?? 0;
      items.forEach((_, i) => {
        const el = refs.current[i];
        if (!el) return;
        /* Spread evenly; start the first chip front-left. */
        const angle = (seconds / SECONDS_PER_LAP) * Math.PI * 2 + (i / items.length) * Math.PI * 2 + 2.4;
        const x = CX + RX * Math.cos(angle);
        const y = cy + ry * Math.sin(angle);
        const depth = (Math.sin(angle) + 1) / 2; /* 0 = far side, 1 = near side */
        /* Follow the ring, but never past the card's edge. */
        const half = el.offsetWidth / 2;
        const px = Math.min(Math.max((x / 100) * width, half + EDGE), width - half - EDGE);
        el.style.left = width ? `${px}px` : `${x}%`;
        el.style.top = `${y}%`;
        el.style.transform = `translate(-50%, -50%) scale(${0.82 + depth * 0.18})`;
        el.style.opacity = `${0.55 + depth * 0.45}`;
        /* The device sits at z-index 2: behind it on the far side. */
        el.style.zIndex = Math.sin(angle) > 0 ? "4" : "1";
      });
    };

    if (reduced) {
      place(0);
      return;
    }

    let frame = 0;
    let visible = true;
    const start = performance.now();
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    if (wrapRef.current) io.observe(wrapRef.current);
    const tick = (now: number) => {
      if (visible) place((now - start) / 1000);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
    };
  }, [items, cy, ry, reduced]);

  /* Top half of the ellipse goes behind the device, bottom half in front. */
  const back = `M ${CX - RX} ${cy} A ${RX} ${ry} 0 0 1 ${CX + RX} ${cy}`;
  const front = `M ${CX + RX} ${cy} A ${RX} ${ry} 0 0 1 ${CX - RX} ${cy}`;

  return (
    <div ref={wrapRef} className={styles.orbit} aria-hidden="true">
      <svg className={`${styles.ring} ${styles.ringBack}`} viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d={back} />
      </svg>
      <svg className={`${styles.ring} ${styles.ringFront}`} viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d={front} />
      </svg>
      {items.map((it, i) => (
        <span
          key={it.label}
          ref={(el) => {
            refs.current[i] = el;
          }}
          className={styles.chip}
        >
          <span className={styles.icon}>
            <svg viewBox="0 0 24 24">
              <path d={it.icon} fill="currentColor" fillRule="evenodd" />
            </svg>
          </span>
          {it.label}
        </span>
      ))}
    </div>
  );
}

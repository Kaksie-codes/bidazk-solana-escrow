"use client";

/* An animated walkthrough of one request, built from real elements rather than
   a video: a cursor types the request, posts it, shops bid, and the buyer
   accepts into escrow. It loops, the step pills jump between stages, and the
   visitor can press Accept themselves.

   Illustrative: these shops are invented, with their own simple marks (real
   shops' logos would imply they use Bidazk). Prices line up with the iPhone 8
   Plus in the live demo, which is where the real thing happens. */

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion, useSpring } from "motion/react";
import styles from "./request-scene.module.css";

const QUERY = "iPhone 8 Plus, 64GB";

const BIDS = [
  { shop: "Ade Gadgets", logo: "bolt", where: "Computer Village", km: "2.4", price: "₦230,000", lowest: true },
  { shop: "Phone Palace", logo: "crown", where: "Allen Avenue", km: "4.1", price: "₦234,500", lowest: false },
  { shop: "Bimbo Stores", logo: "bag", where: "Ogba", km: "8.2", price: "₦238,000", lowest: false },
] as const;

/* Offers arrive in this order: a realistic feed is not sorted by price. */
const ARRIVAL = [1, 0, 2];

type LogoKind = (typeof BIDS)[number]["logo"];

const LOGOS: Record<LogoKind, { bg: string; path: string }> = {
  bolt: { bg: "#f59e0b", path: "M13 3 6 13h5l-1 8 7-10h-5l1-8z" },
  crown: { bg: "#1d4ed8", path: "M4 17h16l-1.5-9-4 4L12 6l-2.5 6-4-4L4 17zm0 2h16v2H4z" },
  bag: { bg: "#be123c", path: "M7 8V7a5 5 0 0 1 10 0v1h2l-1 13H6L5 8h2zm2 0h6V7a3 3 0 0 0-6 0v1z" },
};

type Phase = "typing" | "matching" | "offers" | "accepting" | "held";

const STEPS: { key: Phase; label: string }[] = [
  { key: "typing", label: "Ask" },
  { key: "matching", label: "Match" },
  { key: "offers", label: "Offers" },
  { key: "held", label: "Escrow" },
];

class Cancelled extends Error {}

function ShopLogo({ kind }: { kind: LogoKind }) {
  const m = LOGOS[kind];
  return (
    <span className={styles.logo} style={{ background: m.bg }} aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <path d={m.path} fill="#ffffff" />
      </svg>
    </span>
  );
}

export default function RequestScene() {
  const reduced = useReducedMotion();

  const [livePhase, setPhase] = useState<Phase>("typing");
  const [liveTyped, setTyped] = useState(0);
  const [liveOffers, setOffers] = useState(0);
  const [cursor, setCursor] = useState({ x: 300, y: 260, visible: false });
  const [clicking, setClicking] = useState(false);
  const [paused, setPaused] = useState(false);
  /* Reduced motion: no autoplay, just the step the visitor picked. */
  const [still, setStill] = useState<Phase>("offers");

  const stageRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLDivElement>(null);
  const postRef = useRef<HTMLSpanElement>(null);
  const acceptRef = useRef<HTMLButtonElement>(null);

  const pausedRef = useRef(false);
  const runRef = useRef(0);

  /* 3D: the card leans towards the pointer, on a spring. */
  const rotateX = useSpring(0, { stiffness: 120, damping: 14 });
  const rotateY = useSpring(0, { stiffness: 120, damping: 14 });

  function onTilt(e: React.PointerEvent<HTMLDivElement>) {
    if (reduced || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    rotateY.set(px * 10);
    rotateX.set(py * -8);
  }

  function resetTilt() {
    rotateX.set(0);
    rotateY.set(0);
  }

  /* A wait that stops while paused and aborts when a newer run starts. */
  const wait = useCallback((ms: number, run: number) => {
    return new Promise<void>((resolve, reject) => {
      let left = ms;
      const tick = () => {
        if (runRef.current !== run) return reject(new Cancelled());
        if (left <= 0) return resolve();
        if (!pausedRef.current) left -= 50;
        setTimeout(tick, 50);
      };
      tick();
    });
  }, []);

  const pointAt = useCallback(
    async (el: HTMLElement | null, run: number) => {
      const stage = stageRef.current;
      if (!el || !stage) return;
      const s = stage.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      setCursor({ x: r.left - s.left + r.width * 0.6, y: r.top - s.top + r.height * 0.55, visible: true });
      await wait(750, run);
    },
    [wait],
  );

  const click = useCallback(
    async (run: number) => {
      setClicking(true);
      await wait(220, run);
      setClicking(false);
    },
    [wait],
  );

  const play = useCallback(
    async (from: Phase) => {
      const run = ++runRef.current;
      try {
        for (;;) {
          const start = from;
          from = "typing";

          if (start === "typing") {
            setPhase("typing");
            setTyped(0);
            setOffers(0);
            setCursor((c) => ({ ...c, visible: true }));
            await wait(500, run);
            await pointAt(inputRef.current, run);
            await click(run);
            for (let i = 1; i <= QUERY.length; i++) {
              setTyped(i);
              await wait(55 + Math.random() * 45, run);
            }
            await wait(350, run);
            await pointAt(postRef.current, run);
            await click(run);
          }

          if (start === "typing" || start === "matching") {
            setTyped(QUERY.length);
            setOffers(0);
            setPhase("matching");
            setCursor((c) => ({ ...c, x: c.x + 30, y: c.y + 90 }));
            await wait(1700, run);
          }

          if (start !== "held" && start !== "accepting") {
            setTyped(QUERY.length);
            setPhase("offers");
            for (let k = 1; k <= BIDS.length; k++) {
              setOffers(k);
              await wait(800, run);
            }
            await wait(700, run);
            await pointAt(acceptRef.current, run);
            await click(run);
          }

          setTyped(QUERY.length);
          setOffers(BIDS.length);
          setPhase("accepting");
          await wait(1100, run);
          setPhase("held");
          setCursor((c) => ({ ...c, visible: false }));
          await wait(3600, run);
        }
      } catch (err) {
        if (!(err instanceof Cancelled)) throw err;
      }
    },
    [wait, pointAt, click],
  );

  useEffect(() => {
    if (reduced) return;
    const runs = runRef;
    /* Started from a timer callback, like any other subscription to time. */
    const start = setTimeout(() => play("typing"), 0);
    return () => {
      clearTimeout(start);
      runs.current++;
    };
  }, [play, reduced]);

  function jump(to: Phase) {
    if (reduced) {
      setStill(to);
      return;
    }
    pausedRef.current = false;
    setPaused(false);
    play(to);
  }

  function togglePause() {
    pausedRef.current = !pausedRef.current;
    setPaused(pausedRef.current);
  }

  /* The visitor can accept the offer themselves. */
  function acceptNow() {
    if (reduced || livePhase !== "offers" || liveOffers < BIDS.length) return;
    jump("accepting");
  }

  const view: Phase = reduced ? still : livePhase;
  const typedShown = reduced ? QUERY.length : liveTyped;
  const offersShown = reduced ? (still === "typing" || still === "matching" ? 0 : BIDS.length) : liveOffers;
  const activeStep = view === "accepting" ? "held" : view;
  const shown = ARRIVAL.slice(0, offersShown)
    .map((i) => BIDS[i])
    .sort((a, b) => BIDS.indexOf(a) - BIDS.indexOf(b));

  return (
    <div className={styles.wrap}>
      <div
        className={styles.tiltZone}
        onPointerMove={onTilt}
        onPointerLeave={resetTilt}
      >
        <motion.div
          ref={stageRef}
          className={styles.card}
          style={{ rotateX, rotateY, transformPerspective: 1100 }}
        >
          {/* Request bar */}
          <div className={styles.head}>
            <Image
              className={styles.thumb}
              src="/demo/products/iphone-8-plus.jpg"
              alt=""
              width={96}
              height={96}
              sizes="44px"
            />
            <div ref={inputRef} className={styles.input} aria-label="Request">
              <span className={typedShown ? styles.inputText : styles.placeholder}>
                {typedShown ? QUERY.slice(0, typedShown) : "What do you want to buy?"}
              </span>
              {view === "typing" && <span className={styles.caret} />}
            </div>
            <span
              ref={postRef}
              className={`${styles.post} ${view === "typing" && typedShown === QUERY.length ? styles.postReady : ""}`}
            >
              Post
            </span>
          </div>
          <div className={styles.sub}>
            {view === "typing" ? "Budget ₦240,000 · within 10 km of Ikeja" : `Budget ₦240,000 · Ikeja · ${offersShown} offer${offersShown === 1 ? "" : "s"}`}
          </div>

          {/* Body */}
          <div className={styles.body}>
            <AnimatePresence mode="wait" initial={false}>
              {view === "typing" && (
                <motion.p
                  key="hint"
                  className={styles.hint}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  Say what you want once. Shops that have it bid for you.
                </motion.p>
              )}

              {view === "matching" && (
                <motion.div
                  key="matching"
                  className={styles.matching}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <span>Finding shops within 10 km of Ikeja…</span>
                  <span className={styles.progress}>
                    <motion.span
                      className={styles.progressFill}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 1.6, ease: "easeInOut" }}
                    />
                  </span>
                  <span className={styles.matchNote}>Checking stock in 14 shops</span>
                </motion.div>
              )}

              {(view === "offers" || view === "accepting") && (
                <motion.ul
                  key="offers"
                  className={styles.bids}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <AnimatePresence initial={false}>
                    {shown.map((b) => (
                      <motion.li
                        key={b.shop}
                        layout
                        className={styles.bid}
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ type: "spring", stiffness: 260, damping: 24 }}
                      >
                        <ShopLogo kind={b.logo} />
                        <div className={styles.shop}>
                          <div className={styles.shopName}>{b.shop}</div>
                          <div className={styles.shopMeta}>
                            {b.where} · {b.km} km
                          </div>
                        </div>
                        <div className={styles.priceCol}>
                          <div className={`${styles.price} ${b.lowest && offersShown === BIDS.length ? styles.priceLow : ""}`}>
                            {b.price}
                          </div>
                          {b.lowest && offersShown === BIDS.length && <div className={styles.lowest}>lowest</div>}
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </motion.ul>
              )}

              {view === "held" && (
                <motion.div
                  key="held"
                  className={styles.held}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ type: "spring", stiffness: 220, damping: 22 }}
                >
                  <span className={styles.check} aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <motion.path
                        d="M5 12.5 10 17l9-10"
                        fill="none"
                        stroke="#ffffff"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.45, delay: 0.15 }}
                      />
                    </svg>
                  </span>
                  <div className={styles.heldTitle}>₦230,000 is held in escrow</div>
                  <div className={styles.heldBody}>
                    Ade Gadgets delivers today. They are paid only after you
                    confirm the phone arrived.
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Footer */}
          <div className={styles.foot}>
            <button
              ref={acceptRef}
              type="button"
              className={styles.accept}
              onClick={acceptNow}
              disabled={!(view === "offers" && offersShown === BIDS.length)}
              data-state={view}
            >
              {view === "accepting"
                ? "Locking ₦230,000 in escrow…"
                : view === "held"
                  ? "Paid into escrow"
                  : "Accept lowest offer"}
            </button>
          </div>

          {/* Cursor */}
          {!reduced && (
            <motion.div
              className={styles.cursor}
              aria-hidden="true"
              initial={false}
              animate={{ x: cursor.x, y: cursor.y, opacity: cursor.visible ? 1 : 0 }}
              transition={{ type: "spring", stiffness: 90, damping: 18, mass: 0.9 }}
            >
              <motion.svg
                viewBox="0 0 24 24"
                animate={{ scale: clicking ? 0.85 : 1 }}
                transition={{ duration: 0.12 }}
              >
                <path
                  d="M5 3l14 8-6.2 1.6L9.6 19z"
                  fill="#0f140e"
                  stroke="#ffffff"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
              </motion.svg>
              <AnimatePresence>
                {clicking && (
                  <motion.span
                    className={styles.ripple}
                    initial={{ scale: 0.3, opacity: 0.55 }}
                    animate={{ scale: 1.8, opacity: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5 }}
                  />
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </motion.div>
      </div>

      {/* Controls */}
      <div className={styles.controls}>
        <div className={styles.steps} role="group" aria-label="Walkthrough steps">
          {STEPS.map((s, i) => (
            <button
              key={s.key}
              type="button"
              className={`${styles.step} ${activeStep === s.key ? styles.stepOn : ""}`}
              onClick={() => jump(s.key)}
              aria-pressed={activeStep === s.key}
            >
              <span className={styles.stepNum}>{i + 1}</span>
              {s.label}
            </button>
          ))}
        </div>
        {!reduced && (
          <button type="button" className={styles.pause} onClick={togglePause} aria-label={paused ? "Play" : "Pause"}>
            {paused ? (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M8 5v14l11-7z" fill="currentColor" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor" />
              </svg>
            )}
          </button>
        )}
      </div>
    </div>
  );
}

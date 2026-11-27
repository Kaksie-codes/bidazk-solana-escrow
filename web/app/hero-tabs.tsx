"use client";

/* The hero's three audiences under one fixed headline. The tabs rotate every
   few seconds, with a bar showing the timer, and stop for good as soon as the
   visitor hovers, focuses or clicks, so nobody loses a line mid-sentence.
   Buyers come first: that is where the live escrow is. Every button goes
   somewhere real. */

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import styles from "./hero-tabs.module.css";

const ROTATE_MS = 6500;

const TABS = [
  {
    id: "buyers",
    label: "For buyers",
    line: "Post what you want once. Shops near you compete on price, and your money waits in escrow until the item arrives.",
    primary: { label: "Try the live demo", href: "/demo" },
    secondary: { label: "How escrow works", href: "/how-it-works" },
    note: "Free test money on Solana devnet. No wallet or sign-up.",
  },
  {
    id: "shops",
    label: "For shops",
    line: "Run your shop on free tools: stock list, till and your own store link. Your stock brings buyers to you, and your agent bids while you sleep.",
    primary: { label: "See the free tools", href: "#merchants" },
    secondary: { label: "How bidding works", href: "#agent" },
    note: "Free for good. No monthly fee, no card.",
  },
  {
    id: "brands",
    label: "For brands",
    line: "See what Nigeria asks for and cannot find, by area and by price. Real demand from real requests, not surveys.",
    primary: { label: "See the demand data", href: "#brands" },
    secondary: { label: "Read the pitch", href: "/pitch" },
    note: "Only ever aggregated and anonymised.",
  },
] as const;

export default function HeroTabs() {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  /* Any interaction stops the rotation for the rest of the visit. */
  const [held, setHeld] = useState(false);
  const rotating = !held && !reduced;

  useEffect(() => {
    if (!rotating) return;
    const t = setTimeout(() => setActive((i) => (i + 1) % TABS.length), ROTATE_MS);
    return () => clearTimeout(t);
  }, [active, rotating]);

  const tab = TABS[active];

  return (
    <div
      className={styles.wrap}
      onPointerEnter={() => setHeld(true)}
      onFocusCapture={() => setHeld(true)}
    >
      <div className={styles.tabs} role="tablist" aria-label="Who Bidazk is for">
        {TABS.map((t, i) => (
          <button
            key={t.id}
            id={`hero-tab-${t.id}`}
            type="button"
            role="tab"
            aria-selected={i === active}
            aria-controls="hero-tab-panel"
            className={`${styles.tab} ${i === active ? styles.tabOn : ""}`}
            onClick={() => {
              setHeld(true);
              setActive(i);
            }}
          >
            {t.label}
            {i === active && (
              <span className={styles.timer} aria-hidden="true">
                <span
                  key={`${active}-${rotating}`}
                  className={`${styles.timerFill} ${rotating ? styles.timerRun : styles.timerFull}`}
                  style={{ animationDuration: `${ROTATE_MS}ms` }}
                />
              </span>
            )}
          </button>
        ))}
      </div>

      <div id="hero-tab-panel" role="tabpanel" aria-labelledby={`hero-tab-${tab.id}`} className={styles.panel}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={tab.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: reduced ? 0 : 0.28, ease: "easeOut" }}
          >
            <p className={styles.line}>{tab.line}</p>
            <div className={styles.actions}>
              <Link className={styles.primary} href={tab.primary.href}>
                {tab.primary.label}
              </Link>
              <Link className={styles.secondary} href={tab.secondary.href}>
                {tab.secondary.label}
              </Link>
            </div>
            <p className={styles.note}>{tab.note}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

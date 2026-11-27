"use client";

/* "Your own store link": a chat where the shop answers a customer with its
   store link; the tap opens the store, which scrolls through the stock.
   Generic chat styling, no messaging brand. Illustrative product screen. */

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { CATALOG } from "./demo/catalog";
import { naira, useLoopClock } from "./use-loop-clock";
import d from "./devices.module.css";
import s from "./product-scenes.module.css";

const LOOP = 11000;
const T = { ask: 500, typing: 1400, reply: 2300, tap: 3900, store: 4300, scroll: 5200 };

const STOCK = CATALOG.filter((i) => [1, 2, 5, 6, 7, 8].includes(i.id));

export default function StoreLinkScene() {
  const { ref, t, reduced } = useLoopClock(LOOP, T.store + 200);
  const inStore = t >= T.store;
  /* Gentle scroll through the store, then hold. */
  const scrollY = reduced ? 0 : Math.min(1, Math.max(0, (t - T.scroll) / 3500)) * -170;

  return (
    <div ref={ref} className={d.phone} aria-label="A shop shares its store link in a chat; the store opens">
      <div className={d.phoneScreen}>
        <div className={d.statusBar}>
          <span>9:41</span>
          <span className={d.notch} />
          <span className={d.bars}>
            <i />
            <i />
            <i />
          </span>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {!inStore ? (
            <motion.div
              key="chat"
              className={s.chat}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.25 }}
            >
              <div className={s.chatHead}>
                <span className={s.chatBack}>‹</span>
                <span className={s.chatAvatar}>AG</span>
                <span>
                  <b>Ade Gadgets</b>
                  <small>online</small>
                </span>
              </div>
              <div className={s.chatBody}>
                <span className={s.chatDay}>Today</span>
                {t >= T.ask && (
                  <motion.div className={`${s.bubble} ${s.bubbleMe}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                    Good evening. Do you have AirPods Pro?
                    <i>19:02</i>
                  </motion.div>
                )}
                {t >= T.typing && t < T.reply && (
                  <motion.div className={`${s.bubble} ${s.typing}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <span />
                    <span />
                    <span />
                  </motion.div>
                )}
                {t >= T.reply && (
                  <motion.div className={`${s.bubble} ${s.bubbleThem}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                    Yes! Everything I have is here, with prices 👇
                    <span className={s.linkCard}>
                      <Image src="/demo/products/airpods-pro.jpg" alt="" width={120} height={90} sizes="64px" className={s.linkThumb} />
                      <span>
                        <b>Ade Gadgets · Computer Village</b>
                        <small>store.bidazk.com/ade-gadgets</small>
                        <small>6 items in stock</small>
                      </span>
                      {t >= T.tap && t < T.tap + 450 && <span className={d.tap} style={{ left: "50%", top: "50%" }} />}
                    </span>
                    <i>19:03</i>
                  </motion.div>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="store"
              className={s.store}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className={s.urlBar}>🔒 store.bidazk.com/ade-gadgets</div>
              <div className={s.storeScroll} style={{ transform: `translateY(${scrollY}px)` }}>
                <div className={s.storeHead}>
                  <span className={s.storeLogo}>AG</span>
                  <span>
                    <b>Ade Gadgets</b>
                    <small>Open now · Computer Village, Ikeja</small>
                  </span>
                </div>
                <div className={s.storeGrid}>
                  {STOCK.map((i) => (
                    <div key={i.id} className={s.storeItem}>
                      <Image src={i.image} alt="" width={200} height={150} sizes="110px" className={s.storeImg} />
                      <span className={s.storeName}>{i.name}</span>
                      <span className={s.storeRow}>
                        <b>{naira(i.naira)}</b>
                        <span className={s.storeBtn}>Order</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

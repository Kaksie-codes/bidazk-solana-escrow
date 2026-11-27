"use client";

/* "Know what to stock": the shop owner gets a restock alert built from
   unmet requests nearby, opens it, and adds stock; the agent will now bid
   on those requests. Illustrative product screen. */

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { naira, useLoopClock } from "./use-loop-clock";
import d from "./devices.module.css";
import s from "./product-scenes.module.css";

const LOOP = 10000;
const T = { notify: 700, tapNotif: 2600, open: 3000, tapAdd: 5200, added: 5500, toast: 6000 };

export default function RestockScene() {
  const { ref, t } = useLoopClock(LOOP, T.toast + 300);
  const opened = t >= T.open;
  const stock = t >= T.added ? 5 : 0;

  return (
    <div ref={ref} className={d.phone} aria-label="A restock alert shows unmet demand nearby; the shop adds stock">
      <div className={d.phoneScreen}>
        <div className={d.statusBar}>
          <span>08:15</span>
          <span className={d.notch} />
          <span className={d.bars}>
            <i />
            <i />
            <i />
          </span>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {!opened ? (
            <motion.div
              key="lock"
              className={s.lock}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
            >
              <div className={s.lockTime}>08:15</div>
              <div className={s.lockDate}>Saturday, 28 November</div>
              <AnimatePresence>
                {t >= T.notify && (
                  <motion.div
                    className={s.notif}
                    initial={{ opacity: 0, y: -30, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ type: "spring", stiffness: 260, damping: 22 }}
                  >
                    <span className={s.notifHead}>
                      <span className={s.notifIcon}>B</span>
                      <b>Bidazk</b>
                      <small>now</small>
                    </span>
                    <b className={s.notifTitle}>Restock alert</b>
                    <span>23 people near Yaba asked for AirPods Pro this week. You have 0.</span>
                    {t >= T.tapNotif && t < T.tapNotif + 450 && <span className={d.tap} style={{ left: "50%", top: "50%" }} />}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ) : (
            <motion.div
              key="app"
              className={s.app}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className={s.appTop}>
                <span className={s.chatBack}>‹</span>
                <b>Restock alert</b>
              </div>
              <div className={s.restockItem}>
                <Image src="/demo/products/airpods-pro.jpg" alt="" width={120} height={120} sizes="56px" className={s.restockImg} />
                <span>
                  <b>AirPods Pro</b>
                  <small>Near Yaba · last 7 days</small>
                </span>
              </div>

              <div className={s.restockStats}>
                <div>
                  <b>23</b>
                  <small>asked for it</small>
                </div>
                <div>
                  <b>4</b>
                  <small>shops had it</small>
                </div>
                <div>
                  <b>{naira(245000)}</b>
                  <small>median budget</small>
                </div>
              </div>

              <div className={s.restockBar}>
                <motion.span initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.8, delay: 0.2 }} />
              </div>
              <small className={s.restockNote}>83% of these requests went unanswered</small>

              <div className={s.stockRow}>
                <span>In stock</span>
                <motion.b key={stock} initial={{ scale: 1.6, color: "#00844a" }} animate={{ scale: 1, color: "#202021" }}>
                  {stock}
                </motion.b>
              </div>

              <span className={`${s.cta} ${stock ? s.ctaDone : ""}`}>
                {stock ? "✓ 5 added to stock" : "Add 5 to stock"}
                {t >= T.tapAdd && t < T.tapAdd + 450 && <span className={d.tap} style={{ left: "50%", top: "50%" }} />}
              </span>

              <AnimatePresence>
                {t >= T.toast && (
                  <motion.span
                    className={s.toast}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    Your agent will bid on the next AirPods Pro requests near you.
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

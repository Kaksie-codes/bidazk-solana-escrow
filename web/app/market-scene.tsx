"use client";

/* "Buyers ask. Shops bid." as one looping scene under the hero.

   Left, a phone: the buyer types a request and posts it. Right, a map of
   Lagos: the request ripples out from the buyer, shops inside the 10 km
   radius light up and bid, one of them through its agent while the shop is
   closed. The buyer accepts the lowest bid and the money is held in escrow
   on Solana, not paid to the shop.

   One clock drives everything, so the phone and the map always agree.
   Illustrative: invented shops with their own simple marks. */

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import styles from "./market-scene.module.css";

const LOOP_MS = 12500;
const QUERY = "iPhone 8 Plus, 64GB";

/* Milestones on the clock, in ms. */
const T = {
  type: 500,
  post: 2000,
  sent: 2250,
  pins: [3000, 3400, 3800],
  bids: [4700, 5500, 6300],
  sort: 7100,
  tap: 7800,
  lock: 8000,
  held: 9000,
};

/* Map space is a 600 x 460 box; pins are placed in it. */
const BUYER = { x: 262, y: 214 };
const RADIUS = 150;

type Shop = {
  id: string;
  name: string;
  area: string;
  x: number;
  y: number;
  color: string;
  mark: string;
  price?: number;
  km?: string;
  agent?: boolean;
};

const SHOPS: Shop[] = [
  { id: "palace", name: "Phone Palace", area: "Allen Avenue", x: 356, y: 150, color: "#1d4ed8", mark: "M4 17h16l-1.5-9-4 4L12 6l-2.5 6-4-4L4 17zm0 2h16v2H4z", price: 234500, km: "4.1" },
  { id: "bimbo", name: "Bimbo Stores", area: "Ogba", x: 182, y: 120, color: "#be123c", mark: "M7 8V7a5 5 0 0 1 10 0v1h2l-1 13H6L5 8h2zm2 0h6V7a3 3 0 0 0-6 0v1z", price: 238000, km: "8.2", agent: true },
  { id: "ade", name: "Ade Gadgets", area: "Computer Village", x: 318, y: 278, color: "#f59e0b", mark: "M13 3 6 13h5l-1 8 7-10h-5l1-8z", price: 230000, km: "2.4" },
];

/* Out of range: they never hear about this request. */
const FAR = [
  { name: "Yaba", x: 470, y: 330 },
  { name: "Festac", x: 88, y: 372 },
  { name: "Lekki", x: 548, y: 418 },
];

const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;
const pct = (v: number, of: number) => `${(v / of) * 100}%`;

function Mark({ shop, size = 34 }: { shop: Shop; size?: number }) {
  return (
    <span className={styles.mark} style={{ background: shop.color, width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <path d={shop.mark} fill="#ffffff" />
      </svg>
    </span>
  );
}

export default function MarketScene() {
  const reduced = useReducedMotion();
  const [clock, setClock] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const visible = useRef(true);

  /* Run only while on screen. */
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => (visible.current = e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (reduced) return;
    const id = setInterval(() => {
      if (visible.current) setClock((c) => (c + 100) % LOOP_MS);
    }, 100);
    return () => clearInterval(id);
  }, [reduced]);

  /* Reduced motion: one still frame with every bid in and the deal held. */
  const now = reduced ? T.held + 500 : clock;

  const typed = Math.max(0, Math.min(QUERY.length, Math.floor((now - T.type) / 65)));
  const composing = now < T.sent;
  const pinsLit = T.pins.filter((t) => now >= t).length;
  const bidsIn = T.bids.filter((t) => now >= t).length;
  const sorted = now >= T.sort;
  const locking = now >= T.lock && now < T.held;
  const held = now >= T.held;
  const accepted = now >= T.lock;

  const arrived = SHOPS.slice(0, bidsIn);
  const list = sorted ? [...arrived].sort((a, b) => (a.price ?? 0) - (b.price ?? 0)) : arrived;
  const best = SHOPS.find((s) => s.id === "ade")!;

  return (
    <div ref={rootRef} className={styles.scene} aria-label="A buyer asks for an iPhone and three nearby shops bid">
      {/* ------------------------------------------------ phone */}
      <div className={styles.phone}>
        <div className={styles.screen}>
          <div className={styles.statusBar}>
            <span>2:14</span>
            <span className={styles.notch} />
            <span className={styles.statusIcons} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {composing ? (
              <motion.div
                key="compose"
                className={styles.app}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
              >
                <div className={styles.appTitle}>What do you want?</div>
                <div className={styles.field}>
                  {typed > 0 ? (
                    <span className={styles.fieldText}>{QUERY.slice(0, typed)}</span>
                  ) : (
                    <span className={styles.fieldPlaceholder}>Describe the item</span>
                  )}
                  <span className={styles.caret} />
                </div>
                <div className={styles.chips}>
                  <span>Under ₦240,000</span>
                  <span>Within 10 km</span>
                  <span>Ikeja</span>
                </div>
                <div className={styles.nearby}>
                  <span className={styles.nearbyMarks}>
                    {SHOPS.map((s) => (
                      <Mark key={s.id} shop={s} size={22} />
                    ))}
                  </span>
                  <span>
                    <span className={styles.nearbyTitle}>14 phone shops near you</span>
                    <span className={styles.nearbyMeta}>They bid. You pick.</span>
                  </span>
                </div>
                <div className={styles.appSpacer} />
                <p className={styles.escrowNote}>
                  Your money stays in escrow until the item arrives.
                </p>
                <span className={`${styles.cta} ${typed === QUERY.length ? styles.ctaReady : ""}`}>
                  Post request
                  {now >= T.post && now < T.post + 450 && <span className={styles.tap} />}
                </span>
              </motion.div>
            ) : (
              <motion.div
                key="offers"
                className={styles.app}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className={styles.request}>
                  <Image
                    className={styles.requestThumb}
                    src="/demo/products/iphone-8-plus.jpg"
                    alt=""
                    width={80}
                    height={80}
                    sizes="40px"
                  />
                  <div>
                    <div className={styles.requestTitle}>{QUERY}</div>
                    <div className={styles.requestMeta}>Under ₦240,000 · Ikeja</div>
                  </div>
                </div>

                {held ? (
                  <motion.div
                    className={styles.held}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: "spring", stiffness: 240, damping: 22 }}
                  >
                    <span className={styles.heldCheck}>
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <motion.path
                          d="M5 12.5 10 17l9-10"
                          fill="none"
                          stroke="#ffffff"
                          strokeWidth="2.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          initial={{ pathLength: reduced ? 1 : 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.4, delay: 0.1 }}
                        />
                      </svg>
                    </span>
                    <div className={styles.heldAmount}>{naira(230000)}</div>
                    <div className={styles.heldTitle}>Held in escrow on Solana</div>
                    <div className={styles.heldBody}>
                      Ade Gadgets delivers today. They are paid only when you
                      confirm the phone arrived.
                    </div>
                  </motion.div>
                ) : (
                  <>
                    <div className={styles.listHead}>
                      {bidsIn === 0 ? (
                        <span className={styles.searching}>
                          <span className={styles.spinner} /> Finding shops near you
                        </span>
                      ) : (
                        <span>
                          {bidsIn} offer{bidsIn === 1 ? "" : "s"}
                          {sorted && " · lowest first"}
                        </span>
                      )}
                    </div>
                    {bidsIn === 0 && (
                      <div className={styles.skeletons} aria-hidden="true">
                        {[0, 1, 2].map((i) => (
                          <span key={i} className={styles.skeleton}>
                            <i />
                            <span>
                              <i />
                              <i />
                            </span>
                          </span>
                        ))}
                      </div>
                    )}
                    <ul className={styles.bids}>
                      <AnimatePresence initial={false}>
                        {list.map((s) => {
                          const isBest = sorted && s.id === best.id;
                          return (
                            <motion.li
                              key={s.id}
                              layout
                              className={`${styles.bid} ${isBest ? styles.bidBest : ""}`}
                              initial={{ opacity: 0, y: 16, scale: 0.97 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              transition={{ type: "spring", stiffness: 300, damping: 26 }}
                            >
                              <Mark shop={s} size={30} />
                              <div className={styles.bidText}>
                                <div className={styles.bidName}>{s.name}</div>
                                <div className={styles.bidMeta}>
                                  {s.agent ? "Closed · agent bid" : `${s.km} km away`}
                                </div>
                              </div>
                              <div className={`${styles.bidPrice} ${isBest ? styles.bidPriceBest : ""}`}>
                                {naira(s.price ?? 0)}
                              </div>
                            </motion.li>
                          );
                        })}
                      </AnimatePresence>
                    </ul>
                    <div className={styles.appSpacer} />
                    <span className={`${styles.cta} ${sorted ? styles.ctaReady : ""} ${locking ? styles.ctaLocking : ""}`}>
                      {locking ? "Locking ₦230,000…" : sorted ? `Accept ${naira(230000)}` : "Waiting for offers"}
                      {now >= T.tap && now < T.tap + 450 && <span className={styles.tap} />}
                    </span>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ------------------------------------------------ map */}
      <div className={styles.map}>
        <svg className={styles.mapArt} viewBox="0 0 600 460" aria-hidden="true">
          {/* Lagoon */}
          <path
            d="M0 400 C 90 370, 160 410, 250 395 S 420 350, 480 380 S 570 440, 600 420 L 600 460 L 0 460 Z"
            className={styles.water}
          />
          <path d="M400 460 C 430 420, 520 400, 600 395 L 600 460 Z" className={styles.waterDeep} />
          {/* Major roads */}
          <path d="M40 60 C 160 120, 230 180, 300 250 S 420 360, 560 400" className={styles.roadCase} />
          <path d="M40 60 C 160 120, 230 180, 300 250 S 420 360, 560 400" className={styles.road} />
          <path d="M120 20 C 150 160, 200 280, 170 440" className={styles.roadCase} />
          <path d="M120 20 C 150 160, 200 280, 170 440" className={styles.road} />
          <path d="M380 20 C 360 140, 330 220, 380 330 S 470 420, 450 460" className={styles.roadCase} />
          <path d="M380 20 C 360 140, 330 220, 380 330 S 470 420, 450 460" className={styles.road} />
          {/* Minor roads */}
          <path d="M0 220 C 120 200, 220 230, 340 205 S 520 170, 600 190" className={styles.minor} />
          <path d="M60 330 C 160 300, 280 320, 420 290" className={styles.minor} />
          <path d="M250 20 C 255 100, 240 160, 262 214" className={styles.minor} />
          <path d="M470 120 C 500 200, 520 260, 590 300" className={styles.minor} />
          {/* Area names */}
          <text x="230" y="250" className={styles.area}>IKEJA</text>
          <text x="420" y="70" className={styles.area}>MARYLAND</text>
          <text x="60" y="180" className={styles.area}>AGEGE</text>
          <text x="455" y="250" className={styles.area}>YABA</text>
          <text x="40" y="430" className={styles.areaWater}>LAGOS LAGOON</text>

          {/* Search radius */}
          {pinsLit > 0 || now >= T.sent ? (
            <circle cx={BUYER.x} cy={BUYER.y} r={RADIUS} className={styles.radius} />
          ) : null}
          {/* Ripples while the request goes out */}
          {!reduced && now >= T.sent && now < T.pins[2] + 600 && (
            <>
              <circle key={`r1-${Math.floor(now / 1200)}`} cx={BUYER.x} cy={BUYER.y} r={RADIUS} className={styles.ripple} />
              <circle key={`r2-${Math.floor((now + 600) / 1200)}`} cx={BUYER.x} cy={BUYER.y} r={RADIUS} className={`${styles.ripple} ${styles.rippleLate}`} />
            </>
          )}
        </svg>

        {/* Radius label */}
        {now >= T.sent && (
          <span
            className={styles.radiusLabel}
            style={{ left: pct(BUYER.x - RADIUS * 0.71, 600), top: pct(BUYER.y + RADIUS * 0.71, 460) }}
          >
            10 km
          </span>
        )}

        {/* Out-of-range shops */}
        {FAR.map((f) => (
          <span key={f.name} className={styles.farPin} style={{ left: pct(f.x, 600), top: pct(f.y, 460) }}>
            <span className={styles.farDot} />
            {now >= T.sent && <span className={styles.farLabel}>too far</span>}
          </span>
        ))}

        {/* Shops in range */}
        {SHOPS.map((s, i) => {
          const lit = i < pinsLit;
          const bidding = i < bidsIn;
          const won = accepted && s.id === best.id;
          const lost = accepted && s.id !== best.id;
          return (
            <div
              key={s.id}
              className={`${styles.shopPin} ${lit ? styles.shopLit : ""} ${lost ? styles.shopLost : ""}`}
              style={{ left: pct(s.x, 600), top: pct(s.y, 460) }}
            >
              <motion.span
                animate={lit ? { scale: [0.6, 1.15, 1] } : { scale: 1 }}
                transition={{ duration: 0.45 }}
                className={`${styles.shopMarkWrap} ${won ? styles.shopWon : ""}`}
              >
                <Mark shop={s} size={30} />
              </motion.span>
              <span className={styles.shopName}>{s.name}</span>

              <AnimatePresence>
                {bidding && !accepted && (
                  <motion.span
                    className={styles.bubble}
                    initial={{ opacity: 0, y: 8, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ type: "spring", stiffness: 320, damping: 24 }}
                  >
                    {s.agent && <span className={styles.agentTag}>Agent</span>}
                    {naira(s.price ?? 0)}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          );
        })}

        {/* The buyer */}
        <div className={styles.buyerPin} style={{ left: pct(BUYER.x, 600), top: pct(BUYER.y, 460) }}>
          <span className={styles.buyerDot}>You</span>
        </div>

        {/* Escrow, once accepted */}
        <AnimatePresence>
          {accepted && (
            <motion.div
              className={styles.vault}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
            >
              <span className={styles.vaultIcon} aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path
                    d="M7 10V7a5 5 0 0 1 10 0v3h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h1zm2 0h6V7a3 3 0 0 0-6 0v3z"
                    fill="currentColor"
                  />
                </svg>
              </span>
              <span>
                <span className={styles.vaultTitle}>{held ? "Held on Solana" : "Locking…"}</span>
                <span className={styles.vaultAmount}>{naira(230000)}</span>
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        <span className={styles.mapCaption}>
          {now < T.sent
            ? "A buyer in Ikeja asks once."
            : bidsIn === 0
              ? "Only shops within 10 km hear about it."
              : !accepted
                ? "They bid against each other. One is closed; its agent bids anyway."
                : "The money waits in escrow, not with the shop."}
        </span>
      </div>
    </div>
  );
}

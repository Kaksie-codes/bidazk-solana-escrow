"use client";

/* Not on the landing page for now; kept for a later page (e.g. the demo or
   a stats page). */

/* Real numbers, read from the escrow program on Solana devnet when the page
   loads and every 15 seconds after. Nothing here is made up: if the chain
   cannot be reached, the strip says so instead of showing a figure. */

import { useEffect, useState } from "react";
import { explorerUrl } from "@/lib/escrow/config";
import { fetchEscrowStats, type EscrowStats } from "@/lib/escrow/solana";
import styles from "./page.module.css";

const REFRESH_MS = 15_000;

function naira(n: bigint): string {
  return `₦${n.toLocaleString("en-NG")}`;
}

export default function LiveStats() {
  const [stats, setStats] = useState<EscrowStats | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    const load = () =>
      fetchEscrowStats()
        .then((s) => {
          if (!alive) return;
          setStats(s);
          setFailed(false);
        })
        .catch(() => alive && setFailed(true));
    load();
    const t = setInterval(load, REFRESH_MS);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, []);

  const figures: { value: string; label: string }[] = stats
    ? [
        { value: stats.dealsCreated.toLocaleString("en-NG"), label: "deals created" },
        { value: naira(stats.heldNow), label: "held in escrow now" },
        { value: stats.settled.toLocaleString("en-NG"), label: "deals settled" },
        { value: naira(stats.settledVolume), label: "paid out through escrow" },
      ]
    : [];

  return (
    <section className={styles.liveStats} aria-label="Live escrow figures">
      <div className={`${styles.inner} ${styles.liveStatsInner}`}>
        <div className={styles.liveStatsHead}>
          <span className={styles.liveDot} />
          <span className={styles.tag}>Live on Solana devnet</span>
          {stats && (
            <a
              className={styles.liveStatsLink}
              href={explorerUrl("address", stats.vaultAddress)}
              target="_blank"
              rel="noreferrer"
            >
              Check the vault ↗
            </a>
          )}
        </div>
        {failed && !stats ? (
          <p className={styles.liveStatsNote}>Cannot reach Solana devnet right now.</p>
        ) : (
          <dl className={styles.liveStatsGrid}>
            {(stats ? figures : Array.from({ length: 4 }, () => ({ value: "…", label: "" }))).map((f, i) => (
              <div key={i} className={styles.liveStat}>
                <dt className={`${styles.liveStatValue} figure`}>{f.value}</dt>
                <dd className={styles.liveStatLabel}>{f.label}</dd>
              </div>
            ))}
          </dl>
        )}
        <p className={styles.liveStatsNote}>
          Read from the escrow program on every visit. Devnet money is free test
          money; the rules are the real ones.
        </p>
      </div>
    </section>
  );
}

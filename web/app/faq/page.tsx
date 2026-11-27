import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "../site-header";
import Faq from "../faq-list";
import styles from "../how-it-works/how.module.css";

export const metadata: Metadata = {
  title: "Questions | Bidazk",
  description:
    "Everything buyers, shops and brands ask about Bidazk: bids, free shop tools, demand data, and escrow on Solana.",
};

/* Every question in one place. Same component as the landing page FAQ,
   opened on "All" instead of "Buyers". */
export default function FaqPage() {
  return (
    <>
      <SiteHeader current="faq" />
      <main>
        <section className={`${styles.inner} ${styles.hero}`}>
          <span className={styles.tag}>Questions</span>
          <h1 className={styles.h1}>
            Everything people ask, <em>answered.</em>
          </h1>
          <p className={styles.lede}>
            For buyers, shops and brands, plus how the escrow on Solana keeps
            everyone&apos;s money safe. Pick a topic, or read them all.
          </p>
        </section>
        <section
          className={styles.inner}
          style={{ paddingBottom: "clamp(3rem, 7vw, 5rem)" }}
        >
          <Faq initialTopic="all" />
          <p style={{ marginTop: "2.5rem", textAlign: "center" }}>
            <Link href="/" style={{ fontWeight: 600, color: "var(--green-700)" }}>
              ← Back to the home page
            </Link>
          </p>
        </section>
      </main>
    </>
  );
}

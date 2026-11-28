import Link from "next/link";
import Logo from "./logo";
import styles from "./site.module.css";

/* Header for inner pages. Same links, sizes and button as the landing
   page's nav, so moving between pages never changes the chrome. The
   landing page's own header is fixed over its hero; this one is sticky. */

type Page = "buyers" | "shops" | "brands" | "pitch" | "how" | "demo" | "faq";

const LINKS: { key: Page; href: string; label: string }[] = [
  { key: "buyers", href: "/#buyers", label: "For buyers" },
  { key: "shops", href: "/shops", label: "For shops" },
  { key: "brands", href: "/#brands", label: "For brands" },
  { key: "pitch", href: "/pitch", label: "Pitch" },
  { key: "how", href: "/how-it-works", label: "How escrow works" },
];

export default function SiteHeader({ current }: { current?: Page }) {
  return (
    <header className={styles.header}>
      <div className={`${styles.inner} ${styles.headerInner}`}>
        <Link className={styles.brand} href="/" aria-label="Bidazk home">
          <Logo size={30} />
        </Link>
        <nav className={styles.links}>
          {LINKS.map((l) => (
            <Link
              key={l.key}
              className={styles.link}
              href={l.href}
              aria-current={current === l.key ? "page" : undefined}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <span className={styles.spacer} />
        <Link className={styles.cta} href="/demo" aria-current={current === "demo" ? "page" : undefined}>
          Try the live demo
        </Link>
      </div>
    </header>
  );
}

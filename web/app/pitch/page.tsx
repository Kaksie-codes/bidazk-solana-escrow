import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "../site-header";
import SiteFooter from "../site-footer";
import { DEMO_VIDEO_URL, MINT_ADDRESS, PROGRAM_ID, explorerUrl } from "@/lib/escrow/config";
import Chapters, { type Chapter } from "./chapters";
import styles from "./pitch.module.css";

export const metadata: Metadata = {
  title: "Pitch | Bidazk",
  description:
    "Bidazk is a reverse marketplace for physical goods with free merchant tools and escrow on Solana. Buyers ask, shops bid, escrow holds the money.",
};

/* Long-form pitch, read like an investor memo: one white page, a chapter
   list that tracks where you are, and one argument in order. Every on-chain
   claim is enforced by the program in ../../../programs/bidazk_escrow and
   can be checked in the live demo. */

const VAULT_ADDRESS = "DDJNndkH8dUrACi5q3w7iJMpEF2GzaRe2vQrLBjkWyct";

/* "dollar" is linked to from the demo page; keep that id. */
const CHAPTERS: Chapter[] = [
  { id: "problem", label: "The problem" },
  { id: "how", label: "How it works" },
  { id: "wins", label: "Why it wins" },
  { id: "solana", label: "Why Solana" },
  { id: "dollar", label: "The money" },
  { id: "status", label: "Where we are" },
  { id: "questions", label: "Questions" },
];

const problems = [
  {
    who: "Buyers",
    text: "Finding one specific phone means scrolling endlessly through shopping sites and messaging ten vendors, and paying first is a gamble: wrong item, fake, or nothing at all.",
  },
  {
    who: "Shops",
    text: "Their stock is invisible to a buyer two streets away. They miss every request that comes in after closing, and delivering first risks a fake transfer alert.",
  },
  {
    who: "Manufacturers",
    text: "They know what sold. They cannot see what people asked for and could not find, which is exactly what tells them what to make next.",
  },
];

const steps = [
  { who: "Buyer", text: "Posts what they want, a budget and how far they will travel." },
  { who: "Shops", text: "Those that have it in stock bid, by hand or through their Sales Agent while closed." },
  { who: "Escrow", text: "The buyer accepts a bid and pays. The money waits in a Solana program, not with the shop." },
  { who: "Delivered", text: "The buyer confirms and the shop is paid. A missed deadline refunds the buyer; a dispute goes to a referee." },
];

const compare = [
  { name: "Listing marketplaces", ex: "Jumia, Jiji", has: "Buyers", lacks: "You still search, and shops have no reason to keep stock accurate" },
  { name: "Merchant tools", ex: "Bumpa and similar", has: "Software for shops", lacks: "No buyers come with it" },
  { name: "Social commerce", ex: "Instagram, WhatsApp vendors", has: "Reach", lacks: "No escrow, no price competition" },
  { name: "Bidazk", ex: "", has: "Buyers, free shop tools and escrow in one loop", lacks: "", us: true },
];

const versus = [
  { what: "Who can move the money", bank: "Whoever controls the account", chain: "Only the program's public rules" },
  { what: "Can the rules change quietly", bank: "Yes", chain: "No. Any upgrade is a public transaction, and the key can be locked for good" },
  { what: "Can a user check the money is there", bank: "They trust a statement", chain: "They look up the vault on the public ledger" },
  { what: "Refund on a missed deadline", bank: "A person or a scheduled job", chain: "Built into the program, on the chain's own clock" },
  { what: "Cost and speed", bank: "Gateway fees, minutes to days", chain: "A fraction of a cent, about a second" },
];

const rules = [
  "The money can only go to that deal's buyer or seller. Not even Bidazk can take it.",
  "Miss the delivery deadline, and the buyer is refunded without asking anyone.",
  "The referee can only split a disputed payment between those two people.",
];

const flow = [
  { who: "Buyer pays", text: "$340 by card or transfer, in their own currency." },
  { who: "Licensed on-ramp", text: "Credits 340 USDC, a dollar stablecoin, on Solana." },
  { who: "Escrow program", text: "Holds it in a vault only public code can move." },
  { who: "Licensed off-ramp", text: "Pays the shop $340, or its local value, into its bank account." },
];

const limits = [
  { title: "Regulation still applies", text: "Holding money for others is regulated. Solana changes the licensed partner's job from holding the money to converting it in and out." },
  { title: "Wallets must be invisible", text: "Shoppers will not manage keys. Production uses wallets behind an email login, with Bidazk paying the fees." },
  { title: "Delivery has to be proven", text: "A program cannot see an item change hands. An inspection window and a referee cover it today; a handover PIN is next." },
];

const status = [
  { what: "Escrow program on Solana (Anchor), 36 automated tests covering every rule", state: "Live on devnet", live: true },
  { what: "Two-phone escrow demo, Demo Dollar (dUSD) token and demo bank", state: "Live on devnet", live: true },
  { what: "Full platform design: services, data model, money rules, security", state: "Written" },
  { what: "Marketplace, shop tools, Sales Agent, mobile app", state: "Designed, next to build" },
  { what: "Escrow payment links for chat sales, verified shops, diaspora buyers, an escrow checkout for other websites", state: "Planned" },
];

const faqs = [
  {
    q: "Why not just use Paystack or a bank for escrow?",
    a: "Then everyone has to trust Bidazk with their money, and the rules live in a private database. On Solana the money sits in a vault only public code can move, that not even Bidazk can take from, and anyone can check.",
  },
  {
    q: "So you are converting money to crypto?",
    a: "No. Dollars are represented on Solana one-for-one by USDC, the way a bank balance represents dollars. Value stays in dollars from the buyer's card to the shop's bank account. Solana is the rail and the rulebook.",
  },
  {
    q: "Do users need a crypto wallet or SOL?",
    a: "No. Wallets are created behind a normal login, and Bidazk pays the network fee on the user's behalf. Users only ever see prices in dollars.",
  },
  {
    q: "Why would shops join before there are buyers?",
    a: "Because the tools are free and useful on day one: stock list, POS, receipts, a store link. The buyers are what they get on top.",
  },
];

export default function PitchPage() {
  return (
    <>
      <SiteHeader current="pitch" />
      <main>
        <header className={`${styles.inner} ${styles.hero}`}>
          <p className={styles.eyebrow}>The Bidazk pitch</p>
          <h1 className={styles.h1}>Buyers ask. Shops bid. Escrow holds the money.</h1>
          <p className={styles.lede}>
            Bidazk is a reverse marketplace for physical goods. Buyers say what
            they want, nearby shops bid to supply it, and the payment waits in
            escrow on Solana until the item arrives. Shops get free software
            that runs their counter, and that software is what brings them
            buyers.
          </p>
          <div className={styles.heroActions}>
            <Link className={styles.btnPrimary} href="/demo">
              Open the live demo
            </Link>
            {DEMO_VIDEO_URL && (
              <a className={styles.btnGhost} href={DEMO_VIDEO_URL} target="_blank" rel="noreferrer">
                Watch the demo video
              </a>
            )}
            <a className={styles.btnGhost} href={explorerUrl("address", VAULT_ADDRESS)} target="_blank" rel="noreferrer">
              See the escrow vault on Solana
            </a>
          </div>
        </header>

        <div className={`${styles.inner} ${styles.memo}`}>
          <Chapters chapters={CHAPTERS} />

          <div className={styles.text}>
            {/* ------------------------------------------------ problem */}
            <section id="problem" className={styles.chapter}>
              <h2 className={styles.h2}>Nobody trusts anybody, and nobody can see demand</h2>
              <dl className={styles.defs}>
                {problems.map((p) => (
                  <div key={p.who}>
                    <dt>{p.who}</dt>
                    <dd>{p.text}</dd>
                  </div>
                ))}
              </dl>
              <p className={styles.pull}>
                Buyers will not pay first. Shops will not deliver first. And
                demand is invisible until it has already gone somewhere else.
              </p>
            </section>

            {/* ------------------------------------------------ how */}
            <section id="how" className={styles.chapter}>
              <h2 className={styles.h2}>A marketplace turned the other way round</h2>
              <p className={styles.body}>
                Every marketplace you know is supply-first: shops list, you
                search. Bidazk is demand-first. A request goes to every shop
                that has the item and can reach the buyer, and they compete on
                price, distance and rating.
              </p>
              <ol className={styles.steps}>
                {steps.map((s) => (
                  <li key={s.who}>
                    <b>{s.who}</b>
                    <span>{s.text}</span>
                  </li>
                ))}
              </ol>
              <p className={styles.note}>
                The Sales Agent bids for a shop while it is closed, always
                inside the lowest price the shop set. It can never accept for
                the buyer or move money, and every bid records why it was made.
                It is a paid add-on; the shop tools are free.
              </p>
            </section>

            {/* ------------------------------------------------ wins */}
            <section id="wins" className={styles.chapter}>
              <h2 className={styles.h2}>The tool a shop needs is the thing that brings it buyers</h2>
              <p className={styles.body}>
                Small shops publish their stock nowhere. Bidazk gets it by
                giving away the tools they use every day. Each sale on the POS
                updates a live map of what is in stock, and where, so the next
                request is matched faster. More shops bring more buyers, more
                buyers bring more demand data, and the data is a product
                manufacturers and importers pay for.
              </p>
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Model</th>
                      <th>Has</th>
                      <th>Missing</th>
                    </tr>
                  </thead>
                  <tbody>
                    {compare.map((c) => (
                      <tr key={c.name} className={c.us ? styles.rowUs : undefined}>
                        <td>
                          <strong>{c.name}</strong>
                          {c.ex && <span className={styles.ex}>{c.ex}</span>}
                        </td>
                        <td>{c.has}</td>
                        <td>{c.lacks || "Nothing on this list"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* ------------------------------------------------ solana */}
            <section id="solana" className={styles.chapter}>
              <h2 className={styles.h2}>Escrow forces one question: who holds the money?</h2>
              <p className={styles.body}>
                If Bidazk held it in a company account, everyone would have to
                trust Bidazk. On Solana the money sits in a program-owned vault,
                and the program&apos;s rules are public:
              </p>
              <ul className={styles.rules}>
                {rules.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th />
                      <th>A bank account</th>
                      <th>A Solana program</th>
                    </tr>
                  </thead>
                  <tbody>
                    {versus.map((v) => (
                      <tr key={v.what}>
                        <td>
                          <strong>{v.what}</strong>
                        </td>
                        <td>{v.bank}</td>
                        <td className={styles.good}>{v.chain}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* ------------------------------------------------ money */}
            <section id="dollar" className={styles.chapter}>
              <h2 className={styles.h2}>Dollars on a rail nobody sees</h2>
              <p className={styles.body}>
                Prices and payouts are in US dollars. Solana is the rail the
                dollars travel on, the way Visa sits behind a debit card. Nobody
                converts money into SOL: every dollar in escrow is a USDC
                dollar, so $340 in is $340 out, and Bidazk pays the network fee.
              </p>
              <ol className={styles.flow} aria-label="How a payment moves through escrow">
                {flow.map((f) => (
                  <li key={f.who}>
                    <b>{f.who}</b>
                    <span>{f.text}</span>
                  </li>
                ))}
              </ol>

              <h3 className={styles.h3}>Check it yourself</h3>
              <p className={styles.body}>
                The demo settles in Demo Dollar (dUSD), a token we created on
                devnet, worth $1 each. It launched as Demo Naira, so the explorer
                still shows that name.
              </p>
              <ul className={styles.links}>
                <li>
                  <a href={explorerUrl("address", PROGRAM_ID)} target="_blank" rel="noreferrer">
                    The escrow program
                  </a>
                </li>
                <li>
                  <a href={explorerUrl("address", VAULT_ADDRESS)} target="_blank" rel="noreferrer">
                    The vault holding every open deal
                  </a>
                </li>
                <li>
                  <a href={explorerUrl("address", MINT_ADDRESS)} target="_blank" rel="noreferrer">
                    The Demo Dollar token
                  </a>
                </li>
              </ul>

              <h3 className={styles.h3}>The honest limits</h3>
              <dl className={styles.defs}>
                {limits.map((l) => (
                  <div key={l.title}>
                    <dt>{l.title}</dt>
                    <dd>{l.text}</dd>
                  </div>
                ))}
              </dl>
            </section>

            {/* ------------------------------------------------ status */}
            <section id="status" className={styles.chapter}>
              <h2 className={styles.h2}>What is built, and what is next</h2>
              <ul className={styles.status}>
                {status.map((s) => (
                  <li key={s.what}>
                    <span>{s.what}</span>
                    <span className={s.live ? styles.stateLive : styles.state}>{s.state}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* ------------------------------------------------ questions */}
            <section id="questions" className={styles.chapter}>
              <h2 className={styles.h2}>What judges usually ask</h2>
              <div className={styles.faqs}>
                {faqs.map((f) => (
                  <details key={f.q} className={styles.faq}>
                    <summary>{f.q}</summary>
                    <p>{f.a}</p>
                  </details>
                ))}
              </div>
              <p className={styles.note}>
                More answers, for buyers, shops and brands, are on the{" "}
                <Link href="/faq">questions page</Link>.
              </p>
            </section>
          </div>
        </div>

        <section className={`${styles.inner} ${styles.closer}`}>
          <h2 className={styles.h2}>Pay first without trusting first.</h2>
          <p className={styles.body}>
            Two phones: one sells, one buys, and the money waits in a program
            nobody controls.
          </p>
          <Link className={styles.btnPrimary} href="/demo">
            Open the live demo
          </Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

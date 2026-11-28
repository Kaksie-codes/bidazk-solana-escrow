import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "../site-header";
import SiteFooter from "../site-footer";
import { MINT_ADDRESS, PROGRAM_ID, explorerUrl } from "@/lib/escrow/config";
import styles from "./pitch.module.css";
import SectionLabel from "../section-label";

export const metadata: Metadata = {
  title: "Pitch | Bidazk",
  description:
    "Bidazk is a reverse marketplace for physical goods with free merchant tools and escrow on Solana. Buyers ask, shops bid, escrow holds the money.",
};

/* Long-form pitch: what Bidazk is, why it matters, and how dollars settle
   over Solana escrow. Every on-chain claim here is enforced by the program in
   ../../../programs/bidazk_escrow and can be checked in the live demo. */

const VAULT_ADDRESS = "DDJNndkH8dUrACi5q3w7iJMpEF2GzaRe2vQrLBjkWyct";

const layers = [
  {
    tag: "Free",
    title: "Merchant tools",
    body: "Stock list, receipts, a POS that works offline, a free shop website, a customer list. Free permanently.",
    why: "Brings merchants in, and turns their stock into data we can match against.",
  },
  {
    tag: "Transactions",
    title: "Reverse marketplace",
    body: "Buyers post what they want, shops bid to supply it, escrow holds the money until it arrives.",
    why: "The engine: where buyers and shops actually trade, with the money held in escrow.",
  },
  {
    tag: "Data",
    title: "Market intelligence",
    body: "Anonymous, aggregated data on what people asked for, at what price, where, and whether anyone had it.",
    why: "Manufacturers and wholesalers have no view of unmet demand. We do.",
  },
];

const problems = [
  {
    who: "Buyers",
    points: [
      "Finding one specific phone means messaging ten vendors and comparing prices that change with who is asking.",
      "Paying first is a gamble. Wrong item, fake, or nothing at all.",
      "Nobody competes for you. You go to the shop; the shop never comes to you.",
    ],
  },
  {
    who: "Merchants",
    points: [
      "Their stock is invisible. A buyer two streets away will never know they have it.",
      "They miss sales while closed. A buyer asks at 11 pm and has bought elsewhere by 9 am.",
      "Delivering first is also a gamble: fake transfer alerts, buyers who vanish after delivery.",
      "Inventory apps, POS terminals and website builders are monthly bills a small shop cannot justify.",
    ],
  },
  {
    who: "Manufacturers",
    points: [
      "They know what sold. They do not know what people asked for and could not find, which is exactly what tells them what to make next.",
    ],
  },
];

const unique = [
  {
    title: "Demand-first in a market built supply-first",
    body: "Every competitor makes the buyer search. Bidazk makes shops compete for the buyer, so the buyer sees the real market price, not the “how much can you pay” price.",
  },
  {
    title: "Free tools build a stock map nobody can buy",
    body: "Small shops publish their stock nowhere. Bidazk gets it by giving away the tools they use every day. Every sale on the POS updates a live, location-tagged map of what is in stock, where. That map is the moat.",
  },
  {
    title: "The shop does not need to be online",
    body: "A Sales Agent bids on matching requests inside the merchant's floor price, at 2 am with the shop locked, and records why it bid. Other marketplaces only sell while the merchant is on their phone.",
  },
  {
    title: "Escrow on every order",
    body: "Trust is the default, not an add-on. Paid into escrow, released on confirmation, refunded if the shop does not deliver, referred to a referee if they disagree.",
  },
  {
    title: "Unmet demand is a dataset nobody else has",
    body: "“31 people near Ajah asked for a 3.5KVA generator last week; 4 shops had one.” Shared only anonymised and aggregated, never traceable to a person, with the people who decide what to stock.",
  },
  {
    title: "Built for how local markets really trade",
    body: "The POS works offline through network cuts. Nearby shops hear about a request first, and the buyer can still buy from one farther away. In-person handover is supported. The shop website goes straight into a WhatsApp status.",
  },
];

const compare = [
  { name: "Listing marketplaces", ex: "Jumia, Jiji", has: "Buyers", lacks: "No reason for shops to keep stock accurate; you still search" },
  { name: "Merchant tools", ex: "Bumpa and similar", has: "Software for shops", lacks: "No buyers come with it" },
  { name: "Social commerce", ex: "Instagram, WhatsApp vendors", has: "Reach", lacks: "No trust, no escrow, no price competition" },
  { name: "Bidazk", ex: "", has: "The tool a shop needs to run is the same thing that brings it buyers", lacks: "", us: true },
];

const scale = [
  {
    title: "Software, not logistics",
    body: "Bidazk never owns vans or warehouses. Each new user costs almost nothing to serve.",
  },
  {
    title: "The agent removes the human bottleneck",
    body: "A merchant can answer hundreds of requests a day without typing a reply.",
  },
  {
    title: "City by city",
    body: "Matching is local, so each city is its own network. Win one, copy the playbook to the next.",
  },
];

const holders = [
  {
    who: "Bidazk's bank account",
    how: "We hold everyone's money",
    catch: "Everyone must trust Bidazk, we need a Central Bank licence to hold it, and nobody can see what happens to it.",
  },
  {
    who: "A payment company's escrow",
    how: "Held funds on a private ledger",
    catch: "Rules live in a private database and can change. A dispute is a support ticket.",
  },
  {
    who: "A Solana program",
    how: "The money sits in a vault only public code can move",
    catch: "No instruction lets anyone, Bidazk included, take it. The limits are below, said plainly.",
    us: true,
  },
];

const rules = [
  "The money can only go to that deal's buyer or that deal's seller. Not even Bidazk can take it.",
  "If the shop misses the delivery deadline, the buyer is refunded without asking anyone.",
  "If the buyer receives the item and goes silent, the shop is paid when the inspection window closes.",
  "The referee can only split a disputed payment between those two people, never send it elsewhere.",
  "Every payment is on a public ledger. Anyone can check it.",
];

const flow = [
  { who: "Buyer", text: "Pays $340 by card or bank transfer, inside the Bidazk app, in their own currency." },
  { who: "On-ramp (licensed)", text: "Converts it and credits 340 USDC, a dollar stablecoin, on Solana." },
  { who: "Escrow program", text: "Holds the 340 USDC in a program-owned vault under public rules nobody can bend." },
  { who: "On delivery", text: "Buyer confirms, and the stablecoin goes to the shop. Missed deadline: back to the buyer. Dispute: the referee splits it." },
  { who: "Off-ramp (licensed)", text: "Takes the USDC back and pays the shop $340, or its local-currency value, into its bank account." },
];

const versus = [
  { what: "Who can move the money", bank: "Whoever controls the account", chain: "Only the program's rules" },
  { what: "Can the rules change quietly", bank: "Yes", chain: "No. Any upgrade is a public transaction, and the upgrade key can be locked for good" },
  { what: "Can a user check the money is there", bank: "They trust a statement", chain: "They look up the vault on the public ledger" },
  { what: "Refund or release on a deadline", bank: "A person or a scheduled job", chain: "Built into the program, using the on-chain clock" },
  { what: "Cost per transaction", bank: "Bank and gateway fees", chain: "A fraction of a cent in network fees" },
  { what: "Settlement time", bank: "Minutes to days", chain: "Confirmed in about a second" },
];

const beyond = [
  {
    title: "Scan to pay, in the shop",
    body: "Solana Pay turns a QR code at the counter into a payment request. The same scan can pay into escrow for a phone that arrives tomorrow, which fits Bidazk's in-store POS.",
  },
  {
    title: "Diaspora buyers",
    body: "Someone in London buys a generator for their mother in Uyo, paying in USDC, which is issued natively on Solana. The escrow holds it under the same rules.",
  },
  {
    title: "A sales record nobody can fake",
    body: "A merchant's completed escrow payments are public and verifiable: a track record a market trader cannot otherwise show.",
  },
];

const limits = [
  {
    title: "Regulation still applies",
    body: "Holding money for others is regulated in almost every market we could launch in. Solana does not remove that; it changes the licensed partner's job from holding the money to converting local currency in and out, while the program holds it.",
  },
  {
    title: "Wallets must be invisible",
    body: "Shoppers will not manage keys. Production uses wallets created behind an email login, with Bidazk paying fees. The demo uses throwaway devnet wallets so anyone can try it in ten seconds.",
  },
  {
    title: "Delivery has to be proven",
    body: "A program cannot see a phone change hands. An inspection window, disputes and a referee cover it today; courier proof of delivery and a handover PIN are next.",
  },
];

const status = [
  { what: "Full platform design: five services, data model, money rules, security, roadmap", state: "Written" },
  { what: "Marketing site", state: "Live" },
  { what: "Escrow program on Solana (Anchor), 36 automated tests covering every rule", state: "Live on devnet", live: true },
  { what: "Demo Dollar (dUSD) stablecoin and demo bank", state: "Live on devnet", live: true },
  { what: "Two-phone escrow demo", state: "Live", live: true },
  { what: "Marketplace, merchant tools, Sales Agent, mobile app", state: "Designed, next to build" },
  { what: "Chat and counter sales: escrow payment links, order on WhatsApp, store QR codes", state: "Planned" },
  { what: "Seller tools: order board, customer list, bulk upload and done-for-you setup, coupons, influencer links, loyalty points", state: "Planned" },
  { what: "Trust and reach: verified shops, escrow-backed reviews, diaspora buyers, an escrow checkout button for other websites, requests from AI shopping assistants", state: "Planned" },
  { what: "Growth: invite rewards for shops, live training sessions for shop owners, comparison pages against Jiji, Jumia and Instagram vendors", state: "Planned" },
];

const faqs = [
  {
    q: "Why not just use Paystack or a bank for escrow?",
    a: "Then everyone has to trust Bidazk with their money, and the rules live in a private database. On Solana the money sits in a vault that only public code can move, that not even Bidazk can take from, and anyone can verify it.",
  },
  {
    q: "Which dollar does the demo use?",
    a: "Demo Dollar (dUSD), a token we created on Solana devnet, worth $1 each so prices need no conversion. The program takes whichever stablecoin it is set up with, so on mainnet it holds USDC, a regulated dollar stablecoin.",
  },
  {
    q: "So you are converting money to crypto?",
    a: "No. Dollars are represented on Solana one-for-one by USDC, the way a bank balance represents dollars. The value stays in dollars from the buyer's card to the shop's bank account. Solana is the rail and the rulebook.",
  },
  {
    q: "Do users need a crypto wallet or SOL?",
    a: "No. Wallets are created behind a normal login. Solana lets a different account pay a transaction's fee, so Bidazk pays it on the user's behalf. Users only ever see prices in dollars.",
  },
  {
    q: "What if exchange rates move while money is in escrow?",
    a: "Nothing changes inside escrow. It is held as a dollar token pegged 1:1, so $340 in is $340 out, whatever the buyer's or the shop's local currency does in the meantime.",
  },
  {
    q: "What stops a buyer lying that it never arrived?",
    a: "Once the shop marks it delivered, the refund path closes. The buyer can only dispute, inside a time limit, and a referee decides. Courier proof of delivery and a handover PIN come next.",
  },
  {
    q: "What stops the referee taking the money?",
    a: "The program only lets the referee split a payment between that buyer and that seller. Even a stolen referee key cannot pay itself. You can try it in the demo.",
  },
  {
    q: "How is this different from Jiji or Jumia?",
    a: "They make you search. Bidazk makes shops compete for you, and holds the money until the item arrives.",
  },
  {
    q: "Why would merchants join before there are buyers?",
    a: "Because the tools are free and useful on day one: stock, POS, receipts, a shop website. The marketplace is what they get on top.",
  },
];

export default function PitchPage() {
  return (
    <>
      <SiteHeader current="pitch" />
      <main>
        {/* Hero */}
        <section className={`${styles.inner} ${styles.hero}`}>
          <SectionLabel icon="pitch" tone="green" block>The Bidazk pitch</SectionLabel>
          <h1 className={styles.h1}>
            Buyers ask. Shops bid. <em>Escrow holds the money.</em>
          </h1>
          <p className={styles.lede}>
            Bidazk is a reverse marketplace for physical goods. Buyers say what
            they want, nearby shops bid to supply it, and the payment waits in
            escrow on Solana until the item arrives. Merchants get free
            software that runs their shop, and that software is what lets them
            sell while they sleep.
          </p>
          <nav className={styles.toc} aria-label="On this page">
            <a href="#what">What it is</a>
            <a href="#problem">The problem</a>
            <a href="#how">How it works</a>
            <a href="#unique">Why it is unique</a>
            <a href="#scale">Why it scales</a>
            <a href="#solana">Where Solana comes in</a>
            <a href="#dollar">The dollar question</a>
            <a href="#status">What is built</a>
          </nav>
        </section>

        {/* What it is */}
        <section id="what" className={`${styles.inner} ${styles.section}`}>
          <SectionLabel icon="shops" tone="sky" block>What Bidazk is</SectionLabel>
          <h2 className={styles.h2}>A marketplace turned the other way round</h2>
          <div className={styles.split}>
            <div>
              <p className={styles.body}>
                Every marketplace you know is supply-first. Shops list what
                they have and you go searching: Jumia, Jiji, Instagram vendors,
                Computer Village. You do the walking, the scrolling and the
                haggling.
              </p>
              <p className={styles.body}>
                Bidazk is demand-first. You post a <strong>Wanted Post</strong>,
                and it goes to every shop whose stock matches and who can reach
                you. They send offers with price, delivery time, distance and
                rating. You pick one. You never scroll past things you did not
                ask for.
              </p>
            </div>
            <figure className={styles.wanted}>
              <span className={styles.wantedLabel}>Wanted</span>
              <blockquote>
                iPhone 13, 128GB, battery above 85%, under $340, delivered
                within 3 days.
              </blockquote>
              <ul className={styles.offers}>
                <li>
                  <span>Shop A · 2.1 km · 4.8★</span>
                  <strong className={styles.money}>$325</strong>
                </li>
                <li>
                  <span>Shop B · 5.4 km · 4.6★</span>
                  <strong className={styles.money}>$330</strong>
                </li>
                <li>
                  <span>Shop C · 8.0 km · 4.9★</span>
                  <strong className={styles.money}>$335</strong>
                </li>
              </ul>
            </figure>
          </div>

          <h3 className={`${styles.h3} ${styles.subhead}`}>Three businesses that feed each other</h3>
          <div className={styles.grid3}>
            {layers.map((l) => (
              <article key={l.title} className={styles.card}>
                <span className={styles.pill}>{l.tag}</span>
                <h3 className={styles.h3}>{l.title}</h3>
                <p className={styles.body}>{l.body}</p>
                <p className={styles.why}>{l.why}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Problem */}
        <section id="problem" className={styles.band}>
          <div className={`${styles.inner} ${styles.section}`}>
            <SectionLabel icon="alert" tone="blush" block>The problem</SectionLabel>
            <h2 className={styles.h2}>Nobody trusts anybody, and nobody can see demand</h2>
            <div className={styles.grid3}>
              {problems.map((p) => (
                <article key={p.who} className={styles.card}>
                  <h3 className={styles.h3}>{p.who}</h3>
                  <ul className={styles.list}>
                    {p.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
            <p className={styles.callout}>
              Buyers do not trust sellers with money first. Sellers do not trust
              buyers to pay after. And nobody can see demand until it has
              already gone somewhere else.
            </p>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className={`${styles.inner} ${styles.section}`}>
          <SectionLabel icon="route" tone="green" block>How it works</SectionLabel>
          <h2 className={styles.h2}>Two sides, one escrow</h2>
          <div className={styles.grid2}>
            <article className={styles.card}>
              <h3 className={styles.h3}>The buyer</h3>
              <ol className={styles.steps}>
                <li>Posts what they want, a budget, a location and a radius.</li>
                <li>Receives offers from shops that have it and can reach them.</li>
                <li>Compares price, distance, delivery time and rating, and accepts one.</li>
                <li>Pays into escrow. The money leaves the buyer but does not reach the shop.</li>
                <li>Inspects the item and confirms, and the shop is paid. If it is wrong, they dispute and a referee decides.</li>
              </ol>
            </article>
            <article className={styles.card}>
              <h3 className={styles.h3}>The merchant</h3>
              <ol className={styles.steps}>
                <li>Runs the shop on the free tools: stock list, POS, receipts, website.</li>
                <li>Because stock is already recorded, matching requests arrive by themselves.</li>
                <li>Sets a floor price once: “never sell this below $310.”</li>
                <li>Turns on the Sales Agent, which bids on matching requests automatically, inside that floor.</li>
                <li>Delivers and gets paid from escrow. No chasing, no fake alerts.</li>
              </ol>
            </article>
          </div>
          <div className={styles.agent}>
            <span className={styles.agentTag}>The Sales Agent</span>
            <p>
              The seller bids and the buyer accepts. The agent works on the
              seller&apos;s side: it places bids and answers counter-offers{" "}
              <strong>automatically, with no approval from the merchant</strong>,
              so a request at 2 am gets a bid at 2 am. The platform checks every
              bid in milliseconds: above the floor, and actually in stock. The
              agent can never go below the floor, accept for the buyer, or move
              money, and every bid records why it was made.
            </p>
          </div>
        </section>

        {/* Unique */}
        <section id="unique" className={styles.band}>
          <div className={`${styles.inner} ${styles.section}`}>
            <SectionLabel icon="spark" tone="sand" block>Why it is unique</SectionLabel>
            <h2 className={styles.h2}>The tool a shop needs is the thing that brings it buyers</h2>
            <div className={styles.grid3}>
              {unique.map((u) => (
                <article key={u.title} className={styles.card}>
                  <h3 className={styles.h3}>{u.title}</h3>
                  <p className={styles.body}>{u.body}</p>
                </article>
              ))}
            </div>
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
                      <td data-label="Has">{c.has}</td>
                      <td data-label="Missing">{c.lacks || "Nothing on this list"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Scale */}
        <section id="scale" className={`${styles.inner} ${styles.section}`}>
          <SectionLabel icon="trend" tone="green" block>Why it scales</SectionLabel>
          <h2 className={styles.h2}>Every turn of the wheel makes the next one cheaper</h2>
          <ol className={styles.flywheel} aria-label="The Bidazk flywheel">
            <li><span className={styles.flyItem}>Free tools</span></li>
            <li><span className={styles.flyItem}>More merchants</span></li>
            <li><span className={styles.flyItem}>More stock on the map</span></li>
            <li><span className={styles.flyItem}>More requests filled</span></li>
            <li><span className={styles.flyItem}>More buyers</span></li>
            <li><span className={styles.flyItem}>More demand data</span></li>
          </ol>
          <p className={`${styles.body} ${styles.center}`}>
            …which makes the free tools and the agent more valuable to the next
            merchant, and the wheel turns again.
          </p>
          <div className={styles.grid3}>
            {scale.map((s) => (
              <article key={s.title} className={styles.card}>
                <h3 className={styles.h3}>{s.title}</h3>
                <p className={styles.body}>{s.body}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Solana */}
        <section id="solana" className={styles.inverse}>
          <div className={`${styles.inner} ${styles.section}`}>
            <SectionLabel icon="chain" tone="green" onDark block>Where Solana comes in</SectionLabel>
            <h2 className={styles.h2}>Escrow forces one question: who holds the money?</h2>
            <div className={styles.grid3}>
              {holders.map((h) => (
                <article key={h.who} className={h.us ? styles.cardInverseUs : styles.cardInverse}>
                  <h3 className={styles.h3}>{h.who}</h3>
                  <p className={styles.howInverse}>{h.how}</p>
                  <p className={styles.bodyInverse}>{h.catch}</p>
                </article>
              ))}
            </div>
            <h3 className={`${styles.h3} ${styles.subhead}`}>On Solana, the rules are a public program</h3>
            <ul className={styles.ticks}>
              {rules.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
            <Link className={styles.btnOnInverse} href="/demo">
              Watch it hold money in the live demo
            </Link>
          </div>
        </section>

        {/* Dollars */}
        <section id="dollar" className={`${styles.inner} ${styles.section}`}>
          <SectionLabel icon="usd" tone="sand" block>The dollar question</SectionLabel>
          <h2 className={styles.h2}>
            “Why dollars? And where does Solana come in?”
          </h2>
          <p className={`${styles.lede} ${styles.answer}`}>
            Prices and payouts are in US dollars, the global reserve currency,
            so a buyer in one country and a shop in another agree on the same
            number. <strong>Solana is the rail the dollars travel on, not
            something users see.</strong> Like Visa behind a debit card: you
            pay, and the payment travels over a network you never think about.
          </p>

          <div className={styles.split}>
            <div>
              <h3 className={styles.h3}>Local money in, local money out</h3>
              <p className={styles.body}>
                A licensed partner takes in local money by card or bank
                transfer and credits the same value of USDC, a dollar
                stablecoin, on Solana, and does the reverse when the shop is
                paid. The escrow program does not care which partner: it holds
                whichever token it was set up with, fixed for good at setup so
                nobody can swap it later.
              </p>
              <h3 className={`${styles.h3} ${styles.subheadSm}`}>Dollars, not crypto</h3>
              <ul className={styles.list}>
                <li>
                  <strong>We are not converting money into SOL.</strong> Every
                  dollar in escrow is a USDC dollar, redeemable one-for-one.
                  The value is dollars the whole time.
                </li>
                <li>
                  <strong>One price, everywhere.</strong> A buyer abroad and a
                  shop at home see the same number, and no exchange rate moves
                  it while the deal is open.
                </li>
                <li>
                  <strong>Users never touch SOL.</strong> SOL only pays the
                  network fee, a fraction of a cent, and Solana lets Bidazk
                  pay it on the user&apos;s behalf.
                </li>
                <li>
                  <strong>No exchange-rate risk in escrow.</strong> The token is
                  pegged 1:1, so $340 in is $340 out.
                </li>
              </ul>
            </div>
            <ol className={styles.flow} aria-label="How a dollar payment moves through Solana escrow">
              {flow.map((f, i) => (
                <li key={i}>
                  <span className={styles.flowWho}>{f.who}</span>
                  <span>{f.text}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className={styles.proof}>
            <span className={styles.proofTag}>Check it yourself</span>
            <h3 className={styles.h3}>Everything in the demo is on the public ledger</h3>
            <p className={styles.body}>
              The demo settles in Demo Dollar (dUSD), a token we created on
              Solana devnet, worth $1 each. It launched as Demo Naira, so the
              explorer still shows that name. The program, the vault holding
              every open deal, and the token are all public. Open the vault
              while someone pays in the demo and watch its balance move.
            </p>
            <ul className={styles.proofLinks}>
              <li>
                <a href={explorerUrl("address", PROGRAM_ID)} target="_blank" rel="noreferrer">
                  The escrow program on Solana Explorer ↗
                </a>
              </li>
              <li>
                <a href={explorerUrl("address", VAULT_ADDRESS)} target="_blank" rel="noreferrer">
                  The escrow vault ↗
                </a>
              </li>
              <li>
                <a href={explorerUrl("address", MINT_ADDRESS)} target="_blank" rel="noreferrer">
                  The Demo Dollar token ↗
                </a>
              </li>
            </ul>
          </div>

          <h3 className={`${styles.h3} ${styles.subhead}`}>Bank-account escrow against Solana escrow</h3>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th></th>
                  <th>Bank account</th>
                  <th>Solana program</th>
                </tr>
              </thead>
              <tbody>
                {versus.map((v) => (
                  <tr key={v.what}>
                    <td>
                      <strong>{v.what}</strong>
                    </td>
                    <td data-label="Bank account">{v.bank}</td>
                    <td className={styles.good} data-label="Solana program">{v.chain}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h3 className={`${styles.h3} ${styles.subhead}`}>What Solana unlocks beyond escrow</h3>
          <div className={styles.grid3}>
            {beyond.map((b) => (
              <article key={b.title} className={styles.card}>
                <h3 className={styles.h3}>{b.title}</h3>
                <p className={styles.body}>{b.body}</p>
              </article>
            ))}
          </div>

          <h3 className={`${styles.h3} ${styles.subhead}`}>The honest limits</h3>
          <div className={styles.grid3}>
            {limits.map((l) => (
              <article key={l.title} className={`${styles.card} ${styles.cardLimit}`}>
                <h3 className={styles.h3}>{l.title}</h3>
                <p className={styles.body}>{l.body}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Status */}
        <section id="status" className={styles.band}>
          <div className={`${styles.inner} ${styles.section}`}>
            <SectionLabel icon="pin" tone="green" block>Where we are</SectionLabel>
            <h2 className={styles.h2}>What is built, and what is next</h2>
            <ul className={styles.status}>
              {status.map((s) => (
                <li key={s.what}>
                  <span>{s.what}</span>
                  <span className={s.live ? styles.stateLive : styles.state}>{s.state}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* FAQ */}
        <section className={`${styles.inner} ${styles.section}`}>
          <SectionLabel icon="question" tone="sky" block>Questions</SectionLabel>
          <h2 className={styles.h2}>What people usually ask</h2>
          <div className={styles.faqs}>
            {faqs.map((f) => (
              <details key={f.q} className={styles.faq}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className={`${styles.inner} ${styles.closer}`}>
          <h2 className={styles.h2}>Pay first without trusting first.</h2>
          <p className={styles.body}>
            Grab a friend and two phones. One sells, one buys, and the money
            waits in a program nobody controls.
          </p>
          <div className={styles.closerRow}>
            <Link className={styles.btnPrimary} href="/demo">
              Open the live demo
            </Link>
            <Link className={styles.btnGhost} href="/how-it-works">
              How the escrow rules work
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

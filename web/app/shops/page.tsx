import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "../site-header";
import PosScene from "../pos-scene";
import StoreLinkScene from "../store-link-scene";
import RestockScene from "../restock-scene";
import how from "../how-it-works/how.module.css";
import s from "./shops.module.css";

export const metadata: Metadata = {
  title: "For shops | Bidazk",
  description:
    "Free tools that run your shop and bring buyers to you: an offline POS, your own store link, restock alerts and a Sales Agent that bids while you are closed.",
};

/* The detail behind the landing page's shop cards. Each "Learn more" link
   lands on its section here. Status labels are honest: only the escrow is
   live today; the shop tools are designed and next to build. */

const NAV = [
  { href: "#pos", label: "Offline POS" },
  { href: "#store-link", label: "Store link" },
  { href: "#restock-alerts", label: "Restock alerts" },
  { href: "#agent", label: "Sales Agent" },
  { href: "#pricing", label: "What it costs" },
];

function Status({ live }: { live?: boolean }) {
  return live ? (
    <span className={`${s.status} ${s.statusLive}`}>
      <span className={s.dot} /> Live on Solana devnet
    </span>
  ) : (
    <span className={s.status}>Designed · next to build</span>
  );
}

function Steps({ items }: { items: { title: string; body: string }[] }) {
  return (
    <ol className={s.steps}>
      {items.map((it, i) => (
        <li key={it.title}>
          <span className={s.stepN}>{i + 1}</span>
          <span>
            <b>{it.title}</b>
            <span className={s.stepBody}>{it.body}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

export default function ShopsPage() {
  return (
    <>
      <SiteHeader current="shops" />
      <main>
        <section className={`${how.inner} ${how.hero}`}>
          <span className={how.tag}>For shops</span>
          <h1 className={how.h1}>
            Run your shop. <em>Bidazk brings the buyers.</em>
          </h1>
          <p className={how.lede}>
            Free tools for the counter, a store page you can share anywhere, and
            a heads-up when people near you want something you do not stock.
            Every sale you record tells Bidazk what you have, so matching
            requests come to you.
          </p>
          <nav className={s.nav} aria-label="On this page">
            {NAV.map((n) => (
              <a key={n.href} href={n.href}>
                {n.label}
              </a>
            ))}
          </nav>
        </section>

        {/* ------------------------------------------------ POS */}
        <section id="pos" className={`${how.inner} ${s.feature}`}>
          <div className={s.text}>
            <Status />
            <h2 className={how.h2}>An offline POS for the counter</h2>
            <p className={how.lede}>
              Sell from your phone or a tablet. Scan a barcode or tap an item,
              take cash, transfer or card, and send the receipt. When the network
              drops, nothing stops: sales are saved on the device and sync the
              moment your data comes back.
            </p>
            <Steps
              items={[
                { title: "Ring up the sale", body: "Scan or tap items. The total and change are worked out for you." },
                { title: "Record how they paid", body: "Cash, bank transfer or card. A receipt goes out by SMS." },
                { title: "Keep selling offline", body: "No network? Sales queue on the device and you keep serving customers." },
                { title: "Sync and stay in stock", body: "When data returns, everything uploads and your stock count updates itself." },
              ]}
            />
          </div>
          <div className={`${s.visual} ${s.sky}`}>
            <PosScene />
          </div>
        </section>

        {/* ------------------------------------------------ Store link */}
        <section id="store-link" className={`${how.inner} ${s.feature} ${s.flip}`}>
          <div className={s.text}>
            <Status />
            <h2 className={how.h2}>Your own store link, free</h2>
            <p className={how.lede}>
              Everything in your stock shows up on your own page at
              store.bidazk.com/your-shop, with photos and prices, and it updates
              itself as you sell. Drop the link in a chat, your bio or print it
              on your signage.
            </p>
            <Steps
              items={[
                { title: "Built from your stock", body: "No website to design. Add an item once and it appears on your page." },
                { title: "Share it anywhere", body: "Answer “do you have it?” with one link instead of forty pictures." },
                { title: "Customers order and pay into escrow", body: "Payment waits in escrow until they confirm they got the item, so you never fall for a fake transfer alert." },
              ]}
            />
            <p className={s.note}>
              The escrow part already works: <Link href="/demo">try it in the live demo</Link>.
            </p>
          </div>
          <div className={`${s.visual} ${s.blush}`}>
            <StoreLinkScene />
          </div>
        </section>

        {/* ------------------------------------------------ Restock alerts */}
        <section id="restock-alerts" className={`${how.inner} ${s.feature}`}>
          <div className={s.text}>
            <Status />
            <h2 className={how.h2}>Restock alerts: know what to stock before you buy it</h2>
            <p className={how.lede}>
              Bidazk sees every request in your area, including the ones no shop
              could fill. When people near you keep asking for something you do
              not have, you get an alert with the numbers, before you spend money
              on stock.
            </p>
            <Steps
              items={[
                { title: "Built from unmet requests", body: "How many people within your radius asked for an item this week, and how many shops had it." },
                { title: "With the price people pay", body: "The median budget on those requests, so you know your margin before you buy." },
                { title: "Add it and start winning", body: "Add the item to your stock and your Sales Agent bids on the next matching requests." },
              ]}
            />
            <p className={s.note}>
              Alerts only ever use counts for your area. No buyer is ever named.
            </p>
          </div>
          <div className={`${s.visual} ${s.sand}`}>
            <RestockScene />
          </div>
        </section>

        {/* ------------------------------------------------ Sales Agent */}
        <section id="agent" className={`${how.inner} ${s.block}`}>
          <Status />
          <h2 className={how.h2}>A Sales Agent that bids while you are closed</h2>
          <p className={`${how.lede} ${s.narrow}`}>
            Set your minimum price for an item once. When a matching request
            comes in, your agent places a bid inside that limit, at 2am with the
            shop locked if it has to, and tells you why it chose that number.
          </p>
          <div className={s.rules}>
            <div>
              <b>Never below your floor</b>
              <span>It cannot bid under the minimum you set, ever.</span>
            </div>
            <div>
              <b>Only what you have</b>
              <span>It bids on items your stock says you have, inside your delivery radius.</span>
            </div>
            <div>
              <b>Never touches money</b>
              <span>It cannot accept for the buyer or move funds. Payment always goes through escrow.</span>
            </div>
            <div>
              <b>Always explained</b>
              <span>Every bid records its reason, and you can switch the agent off at any time.</span>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------ Pricing */}
        <section id="pricing" className={`${how.inner} ${s.block}`}>
          <h2 className={how.h2}>What it costs a shop</h2>
          <div className={s.pricing}>
            <div className={s.priceCard}>
              <span className={s.priceTag}>Free for good</span>
              <b className={s.priceBig}>₦0</b>
              <span className={s.priceSub}>No monthly fee, no card</span>
              <ul>
                <li>Offline POS and receipts</li>
                <li>Stock list that counts itself</li>
                <li>Your own store link</li>
                <li>Restock alerts</li>
                <li>Sales Agent</li>
              </ul>
            </div>
            <div className={s.priceText}>
              <h3 className={how.h3}>So how does Bidazk make money?</h3>
              <p className={how.body}>
                From completed marketplace sales, and from anonymised, aggregated
                demand reports for brands and importers. The tools stay free
                because the more shops use them, the better the matching gets for
                everyone.
              </p>
              <h3 className={how.h3}>And the escrow?</h3>
              <p className={how.body}>
                That part is live today on Solana devnet. Payments wait in a
                program-owned vault until the buyer confirms delivery, and a
                missed deadline refunds the buyer automatically.
              </p>
              <Status live />
            </div>
          </div>
        </section>

        <section className={`${how.inner} ${how.closer}`}>
          <h2 className={how.h2}>See the escrow hold real money</h2>
          <p className={how.body}>
            The shop tools are next. The escrow that protects every sale is
            running now.
          </p>
          <div className={how.heroActions}>
            <Link className={how.btnPrimary} href="/demo">
              Try the live demo
            </Link>
            <Link className={how.btnGhost} href="/">
              Back to the home page
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}

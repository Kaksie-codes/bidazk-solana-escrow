import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import SiteHeader from "../site-header";
import SiteFooter from "../site-footer";
import AppCard from "../app-card";
import PosScene from "../pos-scene";
import StoreLinkScene from "../store-link-scene";
import RestockScene from "../restock-scene";
import how from "../how-it-works/how.module.css";
import s from "./shops.module.css";
import SectionLabel from "../section-label";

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
  { href: "#next", label: "Coming next" },
  { href: "#pricing", label: "What it costs" },
];

function Status({ live }: { live?: boolean }) {
  return live ? (
    <SectionLabel icon="live">Live on Solana devnet</SectionLabel>
  ) : (
    <SectionLabel icon="designed" tone="sky">Designed, next to build</SectionLabel>
  );
}

/* What we have planned beyond the four tools above, grouped by the job it
   does for a shop. Nothing here is built yet, and the page says so. */
const NEXT = [
  {
    group: "Sell in your chats",
    items: [
      { title: "Escrow payment links", body: "Selling on WhatsApp or Instagram? Send a link. The buyer pays into escrow and you deliver knowing the money is real." },
      { title: "Order on WhatsApp", body: "Customers pick items on your store link and send you one complete order with the total already worked out." },
      { title: "QR code for your counter", body: "Print your store link as a QR code for your shop front, flyers and packaging." },
    ],
  },
  {
    group: "Run the shop",
    items: [
      { title: "Bidazk app with alerts", body: "Your phone tells you the moment a bid wins, an order arrives or escrow releases your money." },
      { title: "Order board", body: "Every order moves from New to Packed to Delivered, with downloads for your books." },
      { title: "Customer list", body: "See each customer's past orders and how much they have spent, so you can sell to your regulars again." },
      { title: "Bulk upload, or we set it up", body: "Add your whole stock from a spreadsheet, or have our team photograph and list it for you." },
    ],
  },
  {
    group: "Grow your sales",
    items: [
      { title: "Coupons, influencer links and points", body: "Discount codes for a sale, links that pay creators a commission, and points that bring buyers back." },
      { title: "Verified shops and reviews", body: "A verified badge once we have checked your business, and reviews that only buyers with a completed escrow deal can leave." },
      { title: "An agent that replies for you", body: "Your Sales Agent also answers customer messages and follows up on bids that were not accepted, in your shop's name." },
    ],
  },
];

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

/* A real photo filling the panel, with the product screen in front of it,
   as on merchant sites: the photo says who it is for, the screen says what
   it does. Photos are free Pexels stock (credits in public/shops/CREDITS.md);
   swap in our own merchants, with permission, before launch.

   fit: "wide" for the tablet, "full" for a complete phone (kept off the
   bottom edge), "crop" for a phone cut off by the bottom edge, "none" when
   the child is an overlay card. */
function PhotoVisual({
  src,
  alt,
  chip,
  fit,
  children,
}: {
  src: string;
  alt: string;
  chip?: string;
  fit: "wide" | "full" | "crop" | "none";
  children: ReactNode;
}) {
  return (
    <div className={`${s.visual} ${s.photoVisual}`}>
      <Image className={s.photo} src={src} alt={alt} fill sizes="(max-width: 900px) 100vw, 600px" />
      <span className={s.photoShade} aria-hidden="true" />
      {chip && <span className={s.photoChip}>{chip}</span>}
      <div className={`${s.overlay} ${s[`fit_${fit}`]}`}>{children}</div>
    </div>
  );
}

export default function ShopsPage() {
  return (
    <>
      <SiteHeader current="shops" />
      <main>
        <section className={`${how.inner} ${how.hero}`}>
          <SectionLabel icon="shops" tone="sky" block>For shops</SectionLabel>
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
          <PhotoVisual
            src="/shops/pos-counter.jpg"
            alt="A customer pays by card at a shop counter, a basket of vegetables on the till"
            chip="Cash, transfer or card"
            fit="wide"
          >
            <PosScene />
          </PhotoVisual>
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
          <PhotoVisual
            src="/shops/store-photo.jpg"
            alt="A shop owner photographs items on a table with a phone to add them to their store"
            chip="Snap it once, it is on your page"
            fit="full"
          >
            <StoreLinkScene />
          </PhotoVisual>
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
          <PhotoVisual
            src="/shops/restock-shop.jpg"
            alt="A shopkeeper stands in his provisions shop, shelves and hanging sachets all around"
            chip="Know before you buy stock"
            fit="crop"
          >
            <RestockScene />
          </PhotoVisual>
        </section>

        {/* ------------------------------------------------ Sales Agent */}
        <section id="agent" className={`${how.inner} ${s.block}`}>
          <div className={`${s.feature} ${s.flip} ${s.featureTight}`}>
            <div className={s.text}>
              <Status />
              <h2 className={how.h2}>A Sales Agent that bids while you are closed</h2>
              <p className={how.lede}>
                Set your minimum price for an item once. When a matching request
                comes in, your agent places a bid inside that limit, at 2am with
                the shop locked if it has to, and tells you why it chose that
                number.
              </p>
            </div>
            <PhotoVisual
              src="/shops/agent-phone.jpg"
              alt="A woman checks her phone at a table, a notebook and coffee beside her"
              fit="none"
            >
              <div className={s.agentNote}>
                <span className={s.agentNoteHead}>
                  <b>Sales Agent</b>
                  <small>2:04 am</small>
                </span>
                <span>
                  Bid <b>$53</b> on Air Force 1, size 43, while you were closed.
                  Two shops were at $54 and $56; your floor is $50.
                </span>
              </div>
            </PhotoVisual>
          </div>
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

        {/* ------------------------------------------------ Coming next */}
        <section id="next" className={`${how.inner} ${s.block}`}>
          <SectionLabel icon="planned" tone="sand">Planned</SectionLabel>
          <h2 className={how.h2}>Coming next for shops</h2>
          <p className={`${how.lede} ${s.narrow}`}>
            Beyond the four tools above, this is what we plan to build next.
            None of it is live yet.
          </p>
          <div className={s.nextGrid}>
            {NEXT.map((g) => (
              <div key={g.group} className={s.nextGroup}>
                <h3 className={s.nextGroupTitle}>{g.group}</h3>
                <ul>
                  {g.items.map((it) => (
                    <li key={it.title}>
                      <b>{it.title}</b>
                      <span>{it.body}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* ------------------------------------------------ Pricing */}
        <section id="pricing" className={`${how.inner} ${s.block}`}>
          <h2 className={how.h2}>What it costs a shop</h2>
          <div className={s.pricing}>
            <div className={s.priceCard}>
              <span className={s.priceTag}>Free for good</span>
              <b className={s.priceBig}>$0</b>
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

        {/* Closing card: shop owners are the app's main users, and it
            still offers the live demo for today. */}
        <AppCard />
      </main>
      <SiteFooter />
    </>
  );
}

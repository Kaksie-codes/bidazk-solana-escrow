import type { Metadata } from "next";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import { MotionProvider } from "./motion";
import "./globals.css";

/* Three fonts, one job each.
   Bricolage Grotesque carries the headlines: punchy, a little hand-cut, like
   a painted shop sign. It is bundled in app/fonts and declared in
   globals.css as --font-display.
   Archivo runs everything else, prices included, with tabular figures.
   Plex Mono is only for blockchain data: wallet addresses, transaction
   links and deal IDs in the demo. */
const archivo = Archivo({
  variable: "--font-sans",
  subsets: ["latin", "latin-ext"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Bidazk",
  description:
    "Buyers say what they want. Shops bid to supply it. Free tools for merchants, escrow for everyone.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${plexMono.variable}`}
    >
      <body>
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}

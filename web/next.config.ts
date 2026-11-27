import type { NextConfig } from "next";

/* Runs on Vercel with the Next.js server runtime: the demo bank is a route
   handler (app/api/fund) that holds a key, so the site cannot be a static
   export like the Stellar version was. */
const nextConfig: NextConfig = {
  images: {
    /* Images in /public are stored pre-sized. */
    unoptimized: true,
  },
};

export default nextConfig;

import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { SiteFooter } from "@/components/site-footer";

const cormorant = localFont({
  src: [
    { path: "../src/fonts/cormorant-garamond-latin-300-normal.woff2", weight: "300", style: "normal" },
    { path: "../src/fonts/cormorant-garamond-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../src/fonts/cormorant-garamond-latin-400-italic.woff2", weight: "400", style: "italic" },
    { path: "../src/fonts/cormorant-garamond-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../src/fonts/cormorant-garamond-latin-500-italic.woff2", weight: "500", style: "italic" },
  ],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = localFont({
  src: [
    { path: "../src/fonts/inter-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../src/fonts/inter-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../src/fonts/inter-latin-600-normal.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Aurel Voyages — The Art of Going Further",
  description:
    "Aurel Voyages is a private journey studio composing bespoke travel through Kyoto, Rajasthan, the Amalfi Coast and Cape Town. M1 design foundation preview.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0B222B",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${inter.variable}`}>
      <body className="min-h-screen antialiased">
        <noscript>
          <style>{`
            .reveal-item, .hero-line, .hero-fade, .menu-panel {
              opacity: 1 !important; transform: none !important; animation: none !important;
            }
            /* A native details disclosure remains open after an in-page anchor
               click. While the fragment target has focus, hide only the fallback
               drawer; focusing the summary again makes the disclosure usable. */
            body:has(main section:target:focus) .menu-panel {
              display: none !important;
            }
          `}</style>
        </noscript>
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}

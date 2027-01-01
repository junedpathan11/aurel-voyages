import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { SiteFooter } from "@/components/site-footer";
import { getSiteOrigin, socialMetadata } from "@/lib/seo";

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
  metadataBase: getSiteOrigin(),
  title: {
    default: "Aurel Voyages — The Art of Going Further",
    template: "%s — Aurel Voyages",
  },
  description:
    "Aurel Voyages is a private journey studio composing bespoke travel through Kyoto, Rajasthan, the Amalfi Coast and Cape Town.",
  ...socialMetadata({
    title: "Aurel Voyages — The Art of Going Further",
    description:
      "Aurel Voyages is a private journey studio composing bespoke travel through Kyoto, Rajasthan, the Amalfi Coast and Cape Town.",
    path: "/",
  }),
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
            /* Without JavaScript, an open native disclosure participates in
               normal flow instead of covering the destination. The fixed
               utility remains only as the JavaScript progressive enhancement. */
            @media (max-width: 767px) {
              header[data-site-header]:has([data-mobile-menu-details][open]) {
                position: relative !important;
              }
              header[data-site-header="inverse"]:has([data-mobile-menu-details][open]) {
                background-color: var(--color-midnight) !important;
              }
              header[data-site-header]:has([data-mobile-menu-details][open]) > div {
                flex-wrap: wrap !important;
                height: auto !important;
                min-height: 64px !important;
              }
              header[data-site-header]:has([data-mobile-menu-details][open])
                > div
                > a[aria-label="Aurel Voyages — home"] {
                min-height: 64px !important;
              }
              header[data-site-header] [data-mobile-menu-details][open] {
                display: contents !important;
              }
              header[data-site-header] [data-mobile-menu-details][open] .menu-panel {
                position: static !important;
                inset: auto !important;
                /* Native details can resolve percentage widths against its
                   own box. Use the mobile container width explicitly so the
                   panel wraps below the bar at every width below 768px. */
                flex: 0 0 calc(100vw - 2.5rem) !important;
                width: calc(100vw - 2.5rem) !important;
                min-width: calc(100vw - 2.5rem) !important;
                max-width: none !important;
                height: auto !important;
                max-height: none !important;
                overflow: visible !important;
              }
            }
          `}</style>
        </noscript>
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}

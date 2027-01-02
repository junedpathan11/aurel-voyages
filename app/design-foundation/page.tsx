import type { Metadata } from "next";
import { DesignSpecimens } from "@/components/design-specimens";
import { SiteHeader, type NavLink } from "@/components/site-header";
import { socialMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Design foundation",
  description: "Design specimens for the Aurel Voyages visual system.",
  ...socialMetadata({
    title: "Design foundation — Aurel Voyages",
    description: "Design specimens for the Aurel Voyages visual system.",
    path: "/design-foundation",
  }),
  robots: { index: false, follow: false, nocache: true },
};

const reviewNavLinks: readonly NavLink[] = [
  { label: "Destinations", href: "/#destinations" },
  { label: "Planner", href: "/planner" },
  { label: "Concierge", href: "/concierge" },
] as const;

/** Static design reference; not linked from the public site. */
export default function DesignFoundationPage() {
  return (
    <>
      <SiteHeader links={reviewNavLinks} variant="default" />
      <main>
        <DesignSpecimens />
      </main>
    </>
  );
}

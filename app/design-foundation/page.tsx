import type { Metadata } from "next";
import { DesignSpecimens } from "@/components/design-specimens";
import { SiteHeader, type NavLink } from "@/components/site-header";
import { socialMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Design foundation",
  description: "Reviewer-only Aurel Voyages design specimens.",
  ...socialMetadata({
    title: "Design foundation — Aurel Voyages",
    description: "Reviewer-only Aurel Voyages design specimens.",
    path: "/design-foundation",
  }),
  robots: { index: false, follow: false, nocache: true },
};

const reviewNavLinks: readonly NavLink[] = [
  { label: "Destinations", href: "/#destinations" },
  { label: "Planner", href: "/planner" },
  { label: "Concierge", href: "/concierge" },
] as const;

/** Reviewer-only M1 reference; not a customer-facing M2 route. */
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

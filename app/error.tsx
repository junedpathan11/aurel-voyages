"use client";

import { useEffect } from "react";
import { Button } from "@/components/button";

/**
 * Error boundary for public pages. Data errors (including database
 * failures) surface here instead of falling back to mock content.
 */
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main>
      <section aria-labelledby="error-heading" className="bg-ivory py-24 md:py-32">
        <div className="mx-auto max-w-[1280px] px-5 md:px-8 lg:px-16">
          <p className="eyebrow text-gold-text">Something went wrong</p>
          <h1
            id="error-heading"
            className="font-editorial mt-5 max-w-[720px] text-[46px] leading-[1.05] text-charcoal md:text-[72px]"
          >
            The journey <em className="font-normal italic">stalled.</em>
          </h1>
          <p className="mt-6 max-w-[52ch] text-[15px] leading-relaxed text-muted">
            This page could not be loaded. Aurel Voyages reads its public content directly from
            its database and never substitutes placeholder content, so the temporary failure is
            shown honestly instead.
          </p>
          <div className="mt-10">
            <Button type="button" variant="primary" onClick={() => reset()}>
              Try again
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}

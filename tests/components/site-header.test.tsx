/** @vitest-environment jsdom */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SiteHeader, canonicalNavLinks } from "@/components/site-header";

beforeEach(() => {
  // The header reads the desktop breakpoint while its mobile disclosure is
  // open. jsdom has no layout engine, so the desktop query is stubbed false.
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
});

afterEach(() => {
  cleanup();
});

describe("SiteHeader navigation", () => {
  it("exposes the canonical public routes, including the journey collection", () => {
    expect(canonicalNavLinks.map((link) => link.href)).toEqual([
      "/destinations",
      "/journeys",
      "/planner",
      "/concierge",
    ]);
  });

  it("marks the active route with aria-current on the primary navigation", () => {
    render(<SiteHeader variant="default" activeHref="/journeys" />);
    const primary = screen.getByRole("navigation", { name: "Primary" });
    const current = primary.querySelector('[aria-current="page"]');
    expect(current?.textContent).toContain("Journeys");
    expect(primary.querySelectorAll("a")).toHaveLength(canonicalNavLinks.length);
  });

  it("opens the mobile disclosure by its accessible name and closes it on Escape", () => {
    const { container } = render(<SiteHeader variant="default" activeHref="/" />);
    const details = container.querySelector<HTMLDetailsElement>("[data-mobile-menu-details]");
    const summary = container.querySelector("summary");
    if (!details || !summary) throw new Error("Mobile navigation disclosure is missing.");

    expect(summary.getAttribute("aria-label")).toBe("Navigation menu");
    expect(details.open).toBe(false);

    // jsdom does not perform native <details> activation, so the browser
    // behaviour is reproduced: the disclosure opens and emits `toggle`.
    act(() => {
      details.open = true;
      details.dispatchEvent(new Event("toggle"));
    });
    expect(details.open).toBe(true);
    expect(summary.getAttribute("aria-expanded")).toBe("true");

    fireEvent.keyDown(details, { key: "Escape" });
    expect(details.open).toBe(false);
  });

  it("lists every canonical route inside the mobile navigation panel", () => {
    const { container } = render(<SiteHeader variant="default" activeHref="/" />);
    const mobile = container.querySelector("nav[aria-label='Mobile primary']");
    const links = Array.from(mobile?.querySelectorAll("a") ?? []).map((link) =>
      link.getAttribute("href"),
    );
    expect(links).toEqual(canonicalNavLinks.map((link) => link.href));
  });
});

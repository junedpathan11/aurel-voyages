/** @vitest-environment jsdom */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DiscoveryFilters } from "@/components/discovery-filters";
import { normalizeDiscoveryQuery } from "@/lib/discovery";

const router = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => router,
  usePathname: () => "/destinations",
  useSearchParams: () => new URLSearchParams(),
}));

const regions = ["Asia", "Europe", "Africa"] as const;
const styles = ["Culture", "Coastal", "Nature"] as const;

function renderFilters(rawParams: Record<string, string | undefined> = {}) {
  const query = normalizeDiscoveryQuery(rawParams, regions, styles);
  return render(<DiscoveryFilters query={query} regions={regions} styles={styles} />);
}

describe("DiscoveryFilters", () => {
  beforeEach(() => {
    router.push.mockClear();
    router.replace.mockClear();
  });

  afterEach(() => {
    cleanup();
  });

  it("renders every database-supplied region and style as a labelled toggle", () => {
    renderFilters();
    const regionGroup = screen.getByRole("group", { name: "Region" });
    const styleGroup = screen.getByRole("group", { name: "Style" });

    expect(regionGroup.querySelectorAll("button")).toHaveLength(regions.length);
    expect(styleGroup.querySelectorAll("button")).toHaveLength(styles.length);
    for (const region of regions) {
      expect(screen.getByRole("button", { name: region }).getAttribute("aria-pressed")).toBe("false");
    }
  });

  it("pushes a canonical URL when a region is toggled, without scrolling the page", () => {
    renderFilters();
    fireEvent.click(screen.getByRole("button", { name: "Asia" }));

    expect(router.push).toHaveBeenCalledTimes(1);
    const [href, options] = router.push.mock.calls[0] as [string, { scroll: boolean }];
    expect(href).toContain("region=Asia");
    expect(options).toEqual({ scroll: false });
    expect(screen.getByRole("button", { name: "Asia" }).getAttribute("aria-pressed")).toBe("true");
  });

  it("reflects the URL-provided state and toggles an active region back off", () => {
    renderFilters({ region: "Asia" });
    const asia = screen.getByRole("button", { name: "Asia" });
    expect(asia.getAttribute("aria-pressed")).toBe("true");

    fireEvent.click(asia);
    expect(router.push).toHaveBeenCalledTimes(1);
    const [href] = router.push.mock.calls[0] as [string];
    expect(href).not.toContain("region=Asia");
    expect(asia.getAttribute("aria-pressed")).toBe("false");
  });

  it("submits the destination search as a canonical query on form submit", () => {
    renderFilters();
    const search = screen.getByRole("searchbox", { name: "Search destinations" });
    fireEvent.change(search, { target: { value: "  Kyoto  " } });
    fireEvent.submit(screen.getByRole("search"));

    const calls = router.push.mock.calls as [string][];
    const last = calls.at(-1)?.[0] ?? "";
    expect(last).toContain("q=kyoto");
    expect(last).not.toContain("%20%20");
  });
});

import { cleanup, render } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { PageViewTracker } from "@/components/analytics/PageViewTracker";

const { track, usePathname } = vi.hoisted(() => ({ track: vi.fn(), usePathname: vi.fn() }));
vi.mock("@/lib/analytics/track", () => ({ track }));
vi.mock("next/navigation", () => ({ usePathname }));
afterEach(() => {
  cleanup();
  track.mockReset();
});

test("registra una visita al cargar y otra en cada cambio de ruta", () => {
  usePathname.mockReturnValue("/");
  const { rerender } = render(<PageViewTracker />, { wrapper: StrictMode });
  rerender(<PageViewTracker />);
  expect(track.mock.calls).toEqual([[{ name: "visit", page: "/" }]]);

  usePathname.mockReturnValue("/privacidad");
  rerender(<PageViewTracker />);
  usePathname.mockReturnValue("/");
  rerender(<PageViewTracker />);
  expect(track.mock.calls.map(([event]) => event.page)).toEqual(["/", "/privacidad", "/"]);
});

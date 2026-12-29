"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { track } from "@/lib/analytics/track";

/** Tracks a visit when the page loads and on every route change (AC-17.1). */
export function PageViewTracker() {
  const page = usePathname();
  const lastPage = useRef<string | null>(null);

  useEffect(() => {
    // React runs effects twice in development: count each page once.
    if (lastPage.current === page) return;
    lastPage.current = page;
    track({ name: "visit", page });
  }, [page]);

  return null;
}

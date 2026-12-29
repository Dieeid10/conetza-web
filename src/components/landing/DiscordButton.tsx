"use client";

import { track } from "@/lib/analytics/track";

/** Without a link there is no mention of the Discord at all (AC-4.3). */
export function DiscordButton({ url }: { url?: string }) {
  if (!url) return null;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => track({ name: "click", target: "discord" })}
      className="flex flex-col rounded-md border border-border-strong px-4 py-2 font-semibold text-ink"
    >
      Sumate al Discord
      <span className="text-small text-ink-muted">Buscá tu collab</span>
    </a>
  );
}

"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { track } from "@/lib/analytics/track";
import type { WaitlistReason } from "@/lib/validation/waitlist";
import { WaitlistDialog } from "./WaitlistDialog";

type OpenWaitlist = (reason: WaitlistReason) => void;

const WaitlistContext = createContext<OpenWaitlist | null>(null);

/** Opens the waitlist form. The reason depends only on the button that calls it (AC-8.4). */
export function useWaitlist(): OpenWaitlist {
  const openWaitlist = useContext(WaitlistContext);
  if (!openWaitlist) throw new Error("useWaitlist must be used inside WaitlistProvider");
  return openWaitlist;
}

export function WaitlistProvider({
  discordUrl,
  children,
}: {
  discordUrl?: string;
  children: ReactNode;
}) {
  const [reason, setReason] = useState<WaitlistReason | null>(null);
  const openWaitlist = useCallback((reason: WaitlistReason) => {
    track({ name: "click", target: "waitlist", reason });
    setReason(reason);
  }, []);
  const close = useCallback(() => setReason(null), []);

  return (
    <WaitlistContext value={openWaitlist}>
      {children}
      {reason && <WaitlistDialog reason={reason} discordUrl={discordUrl} onClose={close} />}
    </WaitlistContext>
  );
}

"use client";

import type { ReactNode } from "react";
import type { WaitlistReason } from "@/lib/validation/waitlist";
import { useWaitlist } from "./WaitlistProvider";

export function WaitlistButton({
  reason = "lista_espera",
  className,
  children,
}: {
  reason?: WaitlistReason;
  className?: string;
  children: ReactNode;
}) {
  const openWaitlist = useWaitlist();
  return (
    <button type="button" className={className} onClick={() => openWaitlist(reason)}>
      {children}
    </button>
  );
}

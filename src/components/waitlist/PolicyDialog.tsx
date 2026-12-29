"use client";

import { useEffect, useId, useRef } from "react";
import { secondaryButton } from "@/components/button-styles";
import { Modal } from "@/components/Modal";
import { PrivacyPolicy } from "@/components/PrivacyPolicy";

/** Shows the policy over the form, so nothing typed is lost. */
export function PolicyDialog({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const titleId = useId();

  // Otherwise the browser focuses the first link, near the end, and scrolls down to it.
  useEffect(() => title.current?.focus(), []);

  return (
    <Modal ref={dialog} titleId={titleId} onClose={onClose}>
      <h2 id={titleId} ref={title} tabIndex={-1} className="font-display text-h2">
        Política de privacidad
      </h2>
      <PrivacyPolicy />
      <button type="button" onClick={() => dialog.current?.close()} className={secondaryButton}>
        Volver al formulario
      </button>
    </Modal>
  );
}

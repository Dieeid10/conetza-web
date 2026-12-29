"use client";

import { startTransition, useActionState, useEffect, useId, useRef, useState } from "react";
import { primaryButton, secondaryButton } from "@/components/button-styles";
import { Modal } from "@/components/Modal";
import { track } from "@/lib/analytics/track";
import {
  readWaitlistValues,
  type WaitlistReason,
  type WaitlistState,
} from "@/lib/validation/waitlist";
import { submitWaitlist } from "@/server/actions/waitlist";
import { PolicyDialog } from "./PolicyDialog";
import { WaitlistForm } from "./WaitlistForm";

const COPY: Record<WaitlistReason, { title: string; intro: string }> = {
  lista_espera: {
    title: "Anotate en la lista de espera",
    intro: "Te avisamos por email cuando Conetza esté lista.",
  },
  reclamar_canal: {
    title: "Reclamá tu canal",
    intro:
      "Reclamar tu canal se habilita con la versión real de Conetza. Dejanos tus datos y te avisamos.",
  },
};

/** Mounted only while it is open, so every time it starts with an empty form. */
export function WaitlistDialog({
  reason,
  discordUrl,
  onClose,
}: {
  reason: WaitlistReason;
  discordUrl?: string;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const doneTitle = useRef<HTMLHeadingElement>(null);
  const titleId = useId();
  const [policyOpen, setPolicyOpen] = useState(false);

  const [state, submit, pending] = useActionState<WaitlistState, FormData>(
    async (previous, form) => {
      try {
        return await submitWaitlist(reason, previous, form);
      } catch {
        // The request never reached the server (for example, no connection).
        return { status: "error", values: readWaitlistValues(form) };
      }
    },
    { status: "idle" },
  );
  const done = state.status === "ok";

  // The form disappears with the focus inside: move it so screen readers announce the result.
  useEffect(() => {
    if (done) doneTitle.current?.focus();
  }, [done]);

  const close = () => dialog.current?.close();

  return (
    <>
      <Modal ref={dialog} titleId={titleId} onClose={onClose}>
        {done ? (
          <>
            <h2 id={titleId} ref={doneTitle} tabIndex={-1} className="font-display text-h2">
              ¡Listo, ya estás en la lista!
            </h2>
            <p>
              Te vamos a escribir cuando lancemos.
              {discordUrl && " Mientras tanto, sumate a nuestro Discord y buscá tu collab."}
            </p>
            {discordUrl && (
              <a
                href={discordUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track({ name: "click", target: "discord" })}
                className={primaryButton}
              >
                Sumarme al Discord
              </a>
            )}
            <button type="button" onClick={close} className={secondaryButton}>
              Cerrar
            </button>
          </>
        ) : (
          <>
            <h2 id={titleId} className="font-display text-h2">
              {COPY[reason].title}
            </h2>
            <p className="text-ink-muted">{COPY[reason].intro}</p>
            <WaitlistForm
              reason={reason}
              state={state}
              pending={pending}
              onSubmit={(form) => startTransition(() => submit(form))}
              onCancel={close}
              onOpenPolicy={() => setPolicyOpen(true)}
            />
          </>
        )}
      </Modal>
      {policyOpen && <PolicyDialog onClose={() => setPolicyOpen(false)} />}
    </>
  );
}

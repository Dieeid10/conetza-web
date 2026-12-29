"use client";

import { useEffect, useRef, type ReactNode, type RefObject } from "react";

/**
 * Native modal dialog, open while it is mounted. To close it call `ref.current.close()` and
 * unmount it in `onClose`: that way the browser gives the focus back to where it was.
 */
export function Modal({
  ref,
  titleId,
  onClose,
  children,
}: {
  ref: RefObject<HTMLDialogElement | null>;
  titleId: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const opened = useRef(false);

  useEffect(() => {
    if (opened.current) return;
    opened.current = true;
    ref.current?.showModal();
  }, [ref]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      className="m-auto w-full max-w-profile-card bg-transparent p-4 text-ink backdrop:bg-bg/80"
    >
      <div className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-4">
        {children}
      </div>
    </dialog>
  );
}

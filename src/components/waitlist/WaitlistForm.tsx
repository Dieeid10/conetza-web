"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { primaryButton, secondaryButton } from "@/components/button-styles";
import {
  readWaitlistValues,
  validateWaitlist,
  type WAITLIST_ROLES,
  type WaitlistField,
  type WaitlistReason,
  type WaitlistState,
} from "@/lib/validation/waitlist";

const ROLE_LABELS: Record<(typeof WAITLIST_ROLES)[number], string> = {
  streamer: "Streamer",
  vtuber: "VTuber",
  artist: "Artista 2D/3D, rigger o animador",
  editor: "Editor",
  widgets: "Creador de widgets o alertas",
  viewer: "Viewer",
};

const FIELD_ERRORS: Record<WaitlistField, string> = {
  email: "Revisá el email. Por ejemplo: ana@correo.com",
  role: "Elegí una opción.",
  twitch_login: "Escribí tu usuario: de 4 a 25 letras, números o guiones bajos.",
  consent: "Para anotarte tenés que ser mayor de 18 y aceptar la política.",
};

const FORM_ERRORS: Partial<Record<WaitlistState["status"], string>> = {
  rate_limited: "Hiciste muchos intentos seguidos. Probá de nuevo en unos minutos.",
  error: "Hubo un problema al anotarte. Probá de nuevo.",
};

const control =
  "w-full rounded-md border border-border-strong bg-bg p-3 text-body text-ink placeholder:text-ink-muted aria-invalid:border-danger";

/**
 * Inputs are uncontrolled and the form is sent from `onSubmit` instead of `action`: React resets
 * a form after its `action` runs, and here whatever was typed has to stay (AC-2.8).
 */
export function WaitlistForm({
  reason,
  state,
  pending,
  onSubmit,
  onCancel,
  onOpenPolicy,
}: {
  reason: WaitlistReason;
  state: WaitlistState;
  pending: boolean;
  onSubmit: (form: FormData) => void;
  onCancel: () => void;
  onOpenPolicy: () => void;
}) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const [browserErrors, setBrowserErrors] = useState<WaitlistField[]>([]);

  const serverErrors = !pending && state.status === "invalid" ? state.fields : [];
  const errors = browserErrors.length > 0 ? browserErrors : serverErrors;
  const formError =
    !pending && browserErrors.length === 0 ? FORM_ERRORS[state.status] : undefined;

  const focusField = (field?: WaitlistField) => {
    const input = field && form.current?.elements.namedItem(field);
    if (input instanceof HTMLElement) input.focus();
  };

  useEffect(() => {
    if (state.status === "invalid") focusField(state.fields[0]);
  }, [state]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const invalid = validateWaitlist(readWaitlistValues(data), reason);
    setBrowserErrors(invalid);
    if (invalid.length > 0) focusField(invalid[0]);
    else onSubmit(data);
  }

  const inputProps = (field: WaitlistField) => ({
    id: `${id}-${field}`,
    name: field,
    "aria-invalid": errors.includes(field) || undefined,
    "aria-describedby": errors.includes(field) ? `${id}-${field}-error` : undefined,
  });
  const fieldError = (field: WaitlistField) =>
    errors.includes(field) && (
      <ErrorText id={`${id}-${field}-error`}>{FIELD_ERRORS[field]}</ErrorText>
    );

  return (
    <form ref={form} noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-email`}>Email</label>
        <input
          {...inputProps("email")}
          type="email"
          required
          autoComplete="email"
          className={control}
        />
        {fieldError("email")}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-role`}>¿Qué hacés?</label>
        <select {...inputProps("role")} required defaultValue="" className={control}>
          <option value="" disabled>
            Elegí una opción
          </option>
          {Object.entries(ROLE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        {fieldError("role")}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-twitch_login`}>
          Usuario de Twitch{reason === "lista_espera" && " (opcional)"}
        </label>
        <input
          {...inputProps("twitch_login")}
          type="text"
          required={reason === "reclamar_canal"}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          className={control}
        />
        {fieldError("twitch_login")}
      </div>

      {/* Honeypot (AC-2.10): people never see it, bots fill it in. */}
      <div aria-hidden="true" className="sr-only">
        <label htmlFor={`${id}-website`}>Sitio web</label>
        <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-start gap-2">
          <input
            {...inputProps("consent")}
            type="checkbox"
            required
            className="mt-1 size-4 shrink-0 accent-coral"
          />
          <label htmlFor={`${id}-consent`}>
            Tengo 18 años o más y acepto la{" "}
            <a
              href="/privacidad"
              target="_blank"
              aria-haspopup="dialog"
              onClick={(event) => {
                // Ctrl or Cmd + click still opens the page in another tab.
                if (event.ctrlKey || event.metaKey || event.shiftKey) return;
                event.preventDefault();
                onOpenPolicy();
              }}
              className="text-coral-text underline"
            >
              política de privacidad
            </a>
          </label>
        </div>
        {fieldError("consent")}
      </div>

      <div role="alert">{formError && <ErrorText>{formError}</ErrorText>}</div>

      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={pending} className={`${primaryButton} flex-1`}>
          {pending ? "Enviando…" : "Anotarme"}
        </button>
        <button type="button" onClick={onCancel} className={secondaryButton}>
          Cancelar
        </button>
      </div>
    </form>
  );
}

/** Errors always carry an icon and text, never only color (brand guide, section 8). */
function ErrorText({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <p id={id} className="flex items-start gap-1 text-small text-danger">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        className="mt-1 size-3 shrink-0"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M12 7v6M12 17h.01" />
      </svg>
      {children}
    </p>
  );
}

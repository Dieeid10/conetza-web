import type { ReactNode } from "react";
import { PRIVACY_POLICY_VERSION } from "@/lib/policy";

const CONTACT_EMAIL = "conetza.app@gmail.com";

const effectiveDate = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "long",
  timeZone: "UTC",
}).format(new Date(PRIVACY_POLICY_VERSION));

/** Text of the privacy policy (AC-3.2, AC-3.3). If it changes, update PRIVACY_POLICY_VERSION. */
export function PrivacyPolicy() {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-ink-muted">
        Vigente desde el {effectiveDate}. Es la versión de la etapa de validación de Conetza: la
        vamos a reemplazar por la política completa cuando lancemos.
      </p>

      <Section title="Qué datos te pedimos">
        <p>
          Tu email, qué hacés (tu rol) y, si querés, tu usuario de Twitch. También guardamos por qué
          te anotaste: para la lista de espera o para reclamar tu canal.
        </p>
      </Section>

      <Section title="Para qué los usamos">
        <p>Para avisarte cuando lancemos y para medir cuánto interés hay en Conetza.</p>
      </Section>

      <Section title="Solo para mayores de 18">
        <p>
          Conetza es solo para mayores de 18 años. Si detectamos que alguien es menor, borramos sus
          datos.
        </p>
      </Section>

      <Section title="Cómo medimos el uso">
        <p>
          Registramos eventos anónimos: visitas, búsquedas con el texto buscado, clics y la red
          desde la que llegaste. No incluyen tu IP y no usamos cookies.
        </p>
      </Section>

      <Section title="Tu dirección IP">
        <p>
          La usamos solo de forma temporal, para frenar abusos, y Conetza no la guarda. Vercel, el
          proveedor donde está publicada la web, la registra en sus registros técnicos durante 1
          hora como máximo.
        </p>
      </Section>

      <Section title="Dónde se guardan">
        <p>En Supabase, el servicio de base de datos que usamos. No los vendemos ni los compartimos con terceros.</p>
      </Section>

      <Section title="Cómo pedir la baja">
        <p>
          Escribinos a{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-coral-text underline">
            {CONTACT_EMAIL}
          </a>{" "}
          y borramos tus datos.
        </p>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-1">
      <h3 className="font-display text-h3">{title}</h3>
      {children}
    </section>
  );
}

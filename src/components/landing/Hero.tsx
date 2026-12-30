import Image from "next/image";
import type { ReactNode } from "react";
import { primaryButton } from "@/components/button-styles";
import { WaitlistButton } from "@/components/waitlist/WaitlistButton";
import { DiscordButton } from "./DiscordButton";

/** Proposal F of design.md: two sides of equal weight joined by the central node of the logo. */
export function Hero({ discordUrl }: { discordUrl?: string }) {
  return (
    <section>
      <h1 className="sr-only">Conetza: descubrí creadores y conectá con creadores</h1>
      <div className="grid lg:grid-cols-2">
        <Side
          title="Hoy tengo ganas de ver…"
          intro="Creadores que nadie te muestra."
          image="/landing/woodworking.svg"
          alt="Un cepillo de carpintero sobre una tabla, con virutas alrededor"
          caption="Cepilla una mesa mientras charla"
          className="bg-surface lg:justify-end"
        />
        <Side
          title="Conectá con creadores."
          intro="Collabs, amistades y artistas."
          image="/landing/connected.svg"
          alt="Dos creadoras unidas por una línea"
          caption="¡Se conectaron!"
          detail="Luna también busca collab"
          className="bg-surface-raised"
        >
          <span
            aria-hidden="true"
            className="absolute top-0 right-6 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border-4 border-bg bg-teal lg:top-1/2 lg:right-auto lg:left-0 lg:-translate-x-1/2 lg:scale-175"
          >
            <span className="size-1/3 rounded-full bg-ink" />
          </span>
        </Side>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 px-6 py-3 lg:py-6">
        <WaitlistButton className={primaryButton}>Anotate en la lista de espera</WaitlistButton>
        <DiscordButton url={discordUrl} />
      </div>
    </section>
  );
}

function Side({
  title,
  intro,
  image,
  alt,
  caption,
  detail,
  className,
  children,
}: {
  title: string;
  intro: string;
  image: string;
  alt: string;
  caption: string;
  detail?: string;
  className: string;
  children?: ReactNode;
}) {
  return (
    <div className={`relative flex ${className}`}>
      {children}
      <div className="flex w-full flex-col gap-2 px-6 py-4 lg:max-w-[40rem] lg:gap-4 lg:p-10">
        <h2 className="font-display text-h3 lg:text-h1">{title}</h2>
        <p className="hidden text-ink-muted lg:block">{intro}</p>
        {/* Replaced by the link to each demo when it is published (AC-1.2). */}
        <p className="text-small font-semibold text-teal-text">Muy pronto</p>
        <figure className="flex items-center gap-3 lg:flex-col lg:items-stretch">
          <Image
            src={image}
            alt={alt}
            width={480}
            height={270}
            loading="eager"
            className="aspect-video w-1/3 rounded-md object-cover lg:aspect-7/3 lg:w-full"
          />
          <figcaption className="flex flex-col">
            <span className="text-label text-ink-muted">Ejemplo</span>
            <span className="font-display text-small font-semibold lg:text-h3">{caption}</span>
            {detail && <span className="text-small text-ink-muted">{detail}</span>}
          </figcaption>
        </figure>
      </div>
    </div>
  );
}

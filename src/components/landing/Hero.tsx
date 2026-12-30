import Image from "next/image";
import type { ReactNode } from "react";
import { primaryButton } from "@/components/button-styles";
import { WaitlistButton } from "@/components/waitlist/WaitlistButton";
import { DiscordButton } from "./DiscordButton";
import { ConnectExamples, WatchExamples } from "./HeroExamples";

/** Proposal G of design.md: two sides of equal weight joined by the logo, with cards of the app. */
export function Hero({ discordUrl }: { discordUrl?: string }) {
  return (
    <section>
      <h1 className="sr-only">Conetza: descubrí creadores y conectá con creadores</h1>
      <div className="grid lg:grid-cols-2">
        <Side
          title="Hoy tengo ganas de ver…"
          intro="Creadores que nadie te muestra."
          className="bg-surface lg:justify-end"
        >
          <WatchExamples />
        </Side>
        <Side
          title="Conectá con creadores."
          intro="Collabs, amistades y artistas."
          className="bg-surface-raised"
        >
          <ConnectExamples />
          <span
            aria-hidden="true"
            className="absolute top-[0] right-6 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-bg p-2 lg:top-1/2 lg:right-auto lg:left-[0] lg:size-[5rem] lg:-translate-x-1/2 lg:p-4"
          >
            <Image src="/conetza-mark.svg" alt="" width={48} height={48} loading="eager" />
          </span>
        </Side>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 px-6 py-2 lg:py-6">
        <WaitlistButton className={primaryButton}>Anotate en la lista de espera</WaitlistButton>
        <DiscordButton url={discordUrl} />
      </div>
    </section>
  );
}

function Side({
  title,
  intro,
  className,
  children,
}: {
  title: string;
  intro: string;
  className: string;
  children: ReactNode;
}) {
  return (
    <div className={`relative flex ${className}`}>
      <div className="flex w-full min-w-[0] flex-col gap-2 px-6 py-3 lg:max-w-[40rem] lg:gap-4 lg:p-10 lg:px-[4rem]">
        <h2 className="font-display text-h3 lg:text-h1">{title}</h2>
        <p className="hidden text-ink-muted lg:block">{intro}</p>
        {/* Replaced by the link to each demo when it is published (AC-1.2). */}
        <p className="text-small font-semibold text-teal-text">Muy pronto</p>
        {children}
      </div>
    </div>
  );
}

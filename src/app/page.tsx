import { primaryButton } from "@/components/button-styles";
import { WaitlistButton } from "@/components/waitlist/WaitlistButton";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-10 text-center">
      <h1 className="flex items-center gap-3 font-display text-h1">
        <span aria-hidden="true" className="size-3 rounded-full bg-coral" />
        conetza
      </h1>
      <p className="text-body">Descubrí creadores. Conectá con creadores.</p>
      <WaitlistButton className={primaryButton}>Anotate en la lista de espera</WaitlistButton>
    </main>
  );
}

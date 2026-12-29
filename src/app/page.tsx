import Image from "next/image";
import { Hero } from "@/components/landing/Hero";
import { SiteFooter } from "@/components/landing/SiteFooter";

export default function Home() {
  return (
    <>
      <header className="mx-auto flex w-full max-w-7xl items-center gap-2 px-6 py-3 lg:px-10">
        <Image src="/conetza-mark.svg" alt="" width={40} height={40} loading="eager" />
        <span className="font-display text-h3 font-bold">conetza</span>
      </header>
      <main className="flex-1">
        <Hero discordUrl={process.env.DISCORD_INVITE_URL || undefined} />
      </main>
      <SiteFooter />
    </>
  );
}

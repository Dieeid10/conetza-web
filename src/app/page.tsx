import { PHOTO_CREDITS } from "@/components/landing/examples";
import { Hero } from "@/components/landing/Hero";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteHeader } from "@/components/landing/SiteHeader";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <Hero discordUrl={process.env.DISCORD_INVITE_URL || undefined} />
      </main>
      <SiteFooter photoCredits={PHOTO_CREDITS} />
    </>
  );
}

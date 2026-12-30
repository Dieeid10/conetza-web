import type { Metadata } from "next";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { PrivacyPolicy } from "@/components/PrivacyPolicy";
import { siteOpenGraph } from "@/lib/site-metadata";

const title = "Política de privacidad";
const description =
  "Qué datos te pedimos en Conetza, para qué los usamos, dónde se guardan y cómo pedir la baja.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { ...siteOpenGraph, title: `${title} | Conetza`, description },
};

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-[42rem] flex-1 flex-col gap-4 px-6 py-6 lg:py-10">
        <h1 className="font-display text-h2 lg:text-h1">{title}</h1>
        <PrivacyPolicy sectionHeading="h2" />
      </main>
      <SiteFooter />
    </>
  );
}

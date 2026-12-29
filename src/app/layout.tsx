import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";
import { Suspense } from "react";
import { PageViewTracker } from "@/components/analytics/PageViewTracker";
import { WaitlistProvider } from "@/components/waitlist/WaitlistProvider";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  weight: ["600", "700"],
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const title = "Conetza: descubrí creadores y conectá con creadores";
const description =
  "Encontrá creadores que nadie te muestra y, si creás contenido, a tu gente: collabs, amistades y experiencia compartida.";

export const metadata: Metadata = {
  metadataBase: new URL("https://conetza.ar"),
  title: { default: title, template: "%s | Conetza" },
  description,
  openGraph: {
    type: "website",
    locale: "es_AR",
    siteName: "Conetza",
    title,
    description,
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Conetza. Descubrí creadores. Conectá con creadores.",
      },
    ],
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${poppins.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Suspense>
          <PageViewTracker />
        </Suspense>
        <WaitlistProvider discordUrl={process.env.DISCORD_INVITE_URL || undefined}>
          {children}
        </WaitlistProvider>
      </body>
    </html>
  );
}

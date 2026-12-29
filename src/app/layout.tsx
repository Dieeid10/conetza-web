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

export const metadata: Metadata = {
  title: "Conetza",
  description: "Descubrí creadores. Conectá con creadores.",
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

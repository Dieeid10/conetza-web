import type { Metadata } from "next";

/** Next replaces `openGraph` as a whole: every page with its own title spreads this one (NFR-9). */
export const siteOpenGraph = {
  type: "website",
  locale: "es_AR",
  siteName: "Conetza",
  images: [
    {
      url: "/og.png",
      width: 1200,
      height: 630,
      alt: "Conetza. Descubrí creadores. Conectá con creadores.",
    },
  ],
} satisfies Metadata["openGraph"];

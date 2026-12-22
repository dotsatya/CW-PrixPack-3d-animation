import type { Metadata } from "next";
import { JoinDriverLayout } from "@/components/join-driver-list/JoinDriverLayout";
import { SITE_METADATA, SITE_URL } from "@/lib/prixpack-config";

const PAGE_TITLE = "Join the driver list";
const PAGE_DESCRIPTION =
  "Submit your personal details, equipment type, mileage, and usual highway routes to join the PrixPack prelaunch driver list.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: "/join-driver-list",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/join-driver-list",
    siteName: SITE_METADATA.name,
    title: `${PAGE_TITLE} | ${SITE_METADATA.name}`,
    description: PAGE_DESCRIPTION,
    images: [
      {
        url: SITE_METADATA.ogImagePath,
        width: SITE_METADATA.ogImageWidth,
        height: SITE_METADATA.ogImageHeight,
        type: "image/jpeg",
        alt: SITE_METADATA.ogImageAlt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${PAGE_TITLE} | ${SITE_METADATA.name}`,
    description: PAGE_DESCRIPTION,
    images: [SITE_METADATA.ogImagePath],
  },
};

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${SITE_URL}/join-driver-list#webpage`,
      url: `${SITE_URL}/join-driver-list`,
      name: `${PAGE_TITLE} | ${SITE_METADATA.name}`,
      description: PAGE_DESCRIPTION,
      inLanguage: "en-US",
      isPartOf: {
        "@id": `${SITE_URL}/#website`,
      },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: SITE_METADATA.name,
          item: SITE_URL,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: PAGE_TITLE,
          item: `${SITE_URL}/join-driver-list`,
        },
      ],
    },
  ],
};

export default function JoinDriverListPage() {
  return (
    <main
      id="main-content"
      className="relative flex-1 overflow-x-clip border-b border-border bg-background text-foreground"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(STRUCTURED_DATA).replace(/</g, "\\u003c"),
        }}
      />

      {/* Subtle ambient background glow matching the homepage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_60%_50%_at_20%_0%,rgba(39,217,104,0.12),transparent_70%)]"
      />

      <div className="relative mx-auto max-w-[1440px] pt-6 pb-8 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-8 sm:py-14 lg:px-12 lg:py-20">
        <JoinDriverLayout />
      </div>
    </main>
  );
}

import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Public_Sans } from "next/font/google";
import { Footer } from "@/components/home/Footer";
import { Navbar } from "@/components/home/Navbar";
import { SITE_METADATA, SITE_URL } from "@/lib/prixpack-config";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-bricolage",
  display: "swap",
});

const publicSans = Public_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-public-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: "/",
  },
  title: {
    default: `${SITE_METADATA.name} — ${SITE_METADATA.tagline} | Prelaunch`,
    template: `%s | ${SITE_METADATA.name}`,
  },
  description: SITE_METADATA.description,
  applicationName: SITE_METADATA.name,
  category: "Logistics & Transportation",
  referrer: "origin-when-cross-origin",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
  },
  authors: [{ name: SITE_METADATA.parentBrand }],
  creator: SITE_METADATA.parentBrand,
  publisher: SITE_METADATA.name,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: SITE_METADATA.name,
    title: `${SITE_METADATA.name} — ${SITE_METADATA.tagline}`,
    description:
      "Rush and after-hours package movement via truck drivers with truck-stop handoffs along active highway routes. Coming soon.",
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
    title: `${SITE_METADATA.name} — ${SITE_METADATA.tagline}`,
    description:
      "Rush and after-hours package movement via truck drivers with truck-stop handoffs. From the team behind PrixTrip.",
    images: [SITE_METADATA.ogImagePath],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "dark",
  themeColor: "#080A09",
  interactiveWidget: "resizes-content",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${bricolage.variable} ${publicSans.variable} dark h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-background text-foreground font-sans"
      >
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}

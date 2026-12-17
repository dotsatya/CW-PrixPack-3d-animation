import { FaqSection } from "@/components/FaqSection";
import { Footer } from "@/components/Footer";
import { HowItWorksJourney } from "@/components/HowItWorksJourney";
import { HowItWorksSection } from "@/components/HowItWorksSection";
import { Navbar } from "@/components/Navbar";
import { WhatsComingSection } from "@/components/WhatsComingSection";
import { WhyDriveSection } from "@/components/WhyDriveSection";
import { SITE_METADATA, SITE_URL } from "@/lib/prixpack-config";

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_METADATA.name,
      url: SITE_URL,
      description: SITE_METADATA.description,
      parentOrganization: {
        "@type": "Organization",
        name: SITE_METADATA.parentBrand,
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_METADATA.name,
      inLanguage: "en-US",
      publisher: {
        "@id": `${SITE_URL}/#organization`,
      },
    },
    {
      "@type": "WebPage",
      "@id": `${SITE_URL}/#webpage`,
      url: SITE_URL,
      name: `${SITE_METADATA.name} — ${SITE_METADATA.tagline}`,
      description: SITE_METADATA.description,
      inLanguage: "en-US",
      isPartOf: {
        "@id": `${SITE_URL}/#website`,
      },
      about: {
        "@id": `${SITE_URL}/#service`,
      },
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: `${SITE_URL}${SITE_METADATA.ogImagePath}`,
        width: SITE_METADATA.ogImageWidth,
        height: SITE_METADATA.ogImageHeight,
      },
    },
    {
      "@type": "Service",
      "@id": `${SITE_URL}/#service`,
      name: "PrixPack Truck-Stop Package Delivery",
      provider: {
        "@id": `${SITE_URL}/#organization`,
      },
      serviceType: "Rush and after-hours highway parcel handoff",
      areaServed: "US",
      description:
        "Shippers drop off urgent packages at designated truck stops for pickup and handoff by drivers already travelling along highway routes.",
    },
  ],
};

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(STRUCTURED_DATA).replace(/</g, "\\u003c"),
        }}
      />
      <Navbar />
      <main id="main-content" className="flex-1">
        <HowItWorksJourney />
        <HowItWorksSection />
        <WhyDriveSection />
        <WhatsComingSection />
        <FaqSection />
      </main>
      <Footer />
    </div>
  );
}

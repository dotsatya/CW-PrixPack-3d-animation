import { FaqSection } from "@/components/home/FaqSection";
import { HowItWorksJourney } from "@/components/home/HowItWorksJourney";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { WhatsComingSection } from "@/components/home/WhatsComingSection";
import { WhyDriveSection } from "@/components/home/WhyDriveSection";
import { SITE_METADATA, SITE_URL } from "@/lib/prixpack-config";
import { DriverOnboardingLink } from "@/components/DriverOnboardingLink";
import { Reveal } from "@/components/Reveal";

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
      <main id="main-content" className="flex-1">
        <HowItWorksJourney />
        <HowItWorksSection />
        <WhyDriveSection />
        <WhatsComingSection />
        <FaqSection />
        {/* Stronger Closing CTA inspired by Design 1 */}
        <div className="border-b border-border">
          <div className="mx-auto max-w-[1440px] py-12 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-8 sm:py-16 lg:px-12 lg:py-20">
            <Reveal
              y={12}
              duration={0.44}
              className="flex flex-col items-stretch justify-between gap-5 rounded-2xl border border-signal-bright/25 bg-[#0D1611] p-5 sm:flex-row sm:items-center sm:gap-6 sm:p-7 lg:p-10"
            >
              <div className="max-w-xl">
                <h2 className="font-display text-[1.5rem] font-semibold leading-[1.18] tracking-[-0.025em] text-foreground sm:text-[1.875rem] lg:text-[2.25rem]">
                  Be among the first to drive with PrixPack.
                </h2>
                <p className="mt-2 text-[0.9375rem] leading-[1.6] text-[#C5D0C9] sm:mt-2.5 sm:text-base">
                  Join the driver list and stay informed as we prepare to
                  launch.
                </p>
              </div>
              <DriverOnboardingLink
                variant="primary"
                className="w-full shrink-0 sm:w-auto"
              />
            </Reveal>
          </div>
        </div>
      </main>
    </div>
  );
}

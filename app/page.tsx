import { FaqSection } from "@/components/FaqSection";
import { Footer } from "@/components/Footer";
import { HowItWorksJourney } from "@/components/HowItWorksJourney";
import { HowItWorksSection } from "@/components/HowItWorksSection";
import { Navbar } from "@/components/Navbar";
import { WhatsComingSection } from "@/components/WhatsComingSection";
import { WhyDriveSection } from "@/components/WhyDriveSection";

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "PrixPack",
      description:
        "Rush and after-hours package movement via truck drivers with truck-stop handoffs. From the team behind PrixTrip.",
      parentOrganization: {
        "@type": "Organization",
        name: "PrixTrip",
      },
    },
    {
      "@type": "WebSite",
      name: "PrixPack",
    },
    {
      "@type": "Service",
      name: "PrixPack Truck-Stop Package Delivery",
      provider: {
        "@type": "Organization",
        name: "PrixPack",
      },
      serviceType: "Rush and after-hours highway parcel handoff",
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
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

import { FaqSection } from "@/components/FaqSection";
import { Footer } from "@/components/Footer";
import { HowItWorksJourney } from "@/components/HowItWorksJourney";
import { HowItWorksSection } from "@/components/HowItWorksSection";
import { Navbar } from "@/components/Navbar";
import { WhatsComingSection } from "@/components/WhatsComingSection";
import { WhyDriveSection } from "@/components/WhyDriveSection";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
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

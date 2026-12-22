"use client";

import { useState } from "react";
import { Reveal } from "@/components/Reveal";
import { DriverOnboardingForm } from "./DriverOnboardingForm";
import { JoinDriverGraphic } from "./JoinDriverGraphic";

export function JoinDriverLayout() {
  const [step, setStep] = useState<"profile" | "routes">("profile");

  return (
    <div className="grid grid-cols-1 gap-5 sm:gap-8 lg:grid-cols-12 lg:gap-14">
      {/* Left Intro Column + Step-Aware Animated Graphic */}
      <Reveal trigger="mount" y={14} duration={0.48} className="lg:col-span-5">
        <div className="lg:sticky lg:top-24">
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-signal-bright/30 bg-surface-2/90 px-3 py-1 sm:px-3.5 sm:py-1.5">
            <span
              className="relative flex size-1.5 sm:size-2"
              aria-hidden="true"
            >
              <span className="pp-live-ring absolute inline-flex size-full rounded-full bg-signal-bright" />
              <span className="relative inline-flex size-1.5 rounded-full bg-signal sm:size-2" />
            </span>
            <span className="text-[11px] font-medium text-foreground sm:text-xs">
              Coming soon - not live yet
            </span>
          </div>

          <h1 className="mt-3 font-display text-[1.625rem] font-semibold leading-[1.08] tracking-[-0.03em] text-foreground sm:mt-4 sm:text-[2.625rem] lg:text-[3rem]">
            Join the <span className="text-signal-bright">driver list.</span>
          </h1>

          <p className="mt-2 max-w-[46ch] text-[0.8125rem] leading-[1.55] text-muted-foreground sm:mt-3.5 sm:text-base sm:leading-[1.62]">
            {step === "profile"
              ? "Start with your personal details and profile photo to create your PrixPack driver profile."
              : "Tell us about your equipment, average miles, and usual routes so we can match you with nearby truck-stop handoffs."}
          </p>

          <div className="hidden sm:block">
            <JoinDriverGraphic step={step} />
          </div>
        </div>
      </Reveal>

      {/* Right Form Column */}
      <Reveal
        trigger="mount"
        y={16}
        delay={0.08}
        duration={0.5}
        className="lg:col-span-7"
      >
        <DriverOnboardingForm step={step} onStepChange={setStep} />
      </Reveal>
    </div>
  );
}

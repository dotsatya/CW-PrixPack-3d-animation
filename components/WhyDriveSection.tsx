"use client";

import { motion, useReducedMotion } from "motion/react";
import { Navigation, Package, Timer, Users } from "pulsoicon-react";
import { DriverOnboardingLink } from "@/components/DriverOnboardingLink";
import { REVEAL_EASE, Reveal } from "@/components/Reveal";
import { WhyDriveGraphic } from "@/components/why-drive3d/WhyDriveGraphic";

const BENEFIT_DELAYS = [0.04, 0.09, 0.135, 0.175] as const;

const DRIVER_BENEFITS = [
  {
    title: "Earn along your existing route",
    description:
      "Put miles you are already travelling to work without adding a separate freight lane or home-street stops.",
    Icon: Navigation,
  },
  {
    title: "Convenient truck-stop handoffs",
    description:
      "Pick up and hand off urgent or after-hours packages at designated truck stops along your highway corridor.",
    Icon: Timer,
  },
  {
    title: "Built by the team behind PrixTrip",
    description:
      "Developed by the team behind PrixTrip, the free trucker app, around how drivers actually work on the road.",
    Icon: Package,
  },
  {
    title: "Get early access to PrixPack",
    description:
      "Join the prelaunch driver list to hear first when driver onboarding and initial launch corridors open.",
    Icon: Users,
  },
] as const;

export function WhyDriveSection() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id="why-drive"
      aria-labelledby="why-drive-heading"
      className="scroll-mt-20 overflow-x-clip border-b border-border"
    >
      <div className="mx-auto max-w-[1440px] py-12 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-8 sm:py-16 lg:px-12 lg:py-22">
        <div className="grid grid-cols-1 gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left column: heading, copy & CTA */}
          <div className="lg:col-span-5">
            <Reveal y={12} duration={0.44} className="lg:sticky lg:top-24">
              <h2
                id="why-drive-heading"
                className="font-display text-[1.625rem] font-semibold leading-[1.15] tracking-[-0.025em] text-foreground sm:text-[2rem] lg:text-[2.375rem]"
              >
                Why drive with PrixPack
              </h2>
              <p className="mt-2.5 max-w-[46ch] text-[0.9375rem] leading-[1.6] text-muted-foreground sm:mt-3.5 sm:text-base sm:leading-[1.62]">
                You&apos;re already on the road. PrixPack is being built to help
                truck drivers earn additional income by carrying packages along
                routes they already travel.
              </p>

              <div className="mt-5 flex flex-col items-stretch gap-2.5 sm:mt-6 sm:items-start">
                <DriverOnboardingLink
                  variant="primary"
                  className="w-full sm:w-auto"
                />
              </div>

              <WhyDriveGraphic />
            </Reveal>
          </div>

          {/* Right column: icon-and-divider benefit list */}
          <div className="lg:col-span-7">
            <ul className="divide-y divide-border md:grid md:grid-cols-2 md:gap-4 md:divide-y-0 lg:block lg:divide-y">
              {DRIVER_BENEFITS.map(({ title, description, Icon }, index) => (
                <motion.li
                  key={title}
                  data-icon-trigger=""
                  initial={
                    shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }
                  }
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: shouldReduceMotion ? 0.2 : 0.4,
                    delay: shouldReduceMotion ? 0 : BENEFIT_DELAYS[index],
                    ease: REVEAL_EASE,
                  }}
                  className="group flex items-start gap-3.5 py-4.5 sm:gap-4 sm:py-5 md:rounded-2xl md:border md:border-border md:bg-surface-1/60 md:p-5 lg:gap-5 lg:rounded-none lg:border-0 lg:bg-transparent lg:px-0 lg:py-6"
                >
                  <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-1 text-signal transition-colors duration-150 group-hover:border-signal/40 sm:size-10">
                    <Icon className="size-4.5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-[1.0625rem] font-semibold leading-snug tracking-[-0.015em] text-foreground sm:text-[1.125rem] lg:text-[1.1875rem]">
                      {title}
                    </h3>
                    <p className="mt-1.5 max-w-[56ch] text-[0.9375rem] leading-[1.6] text-muted-foreground sm:text-base">
                      {description}
                    </p>
                  </div>
                </motion.li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

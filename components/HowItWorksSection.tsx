"use client";

import { motion, useReducedMotion } from "motion/react";
import { MapPin, Package, Route, Truck } from "pulsoicon-react";
import { REVEAL_EASE, Reveal } from "@/components/Reveal";
import { HowItWorksGraphic } from "@/components/HowItWorksGraphic";

const STEP_DELAYS = [0.04, 0.09, 0.135, 0.175] as const;

const HOW_IT_WORKS_STEPS = [
  {
    number: "01",
    title: "Drop off",
    description: "Shipper brings the package to a designated truck stop.",
    Icon: MapPin,
  },
  {
    number: "02",
    title: "Driver pickup",
    description: "A driver travelling in that direction accepts the package.",
    Icon: Truck,
  },
  {
    number: "03",
    title: "On the road",
    description: "The package travels along the driver's existing route.",
    Icon: Route,
  },
  {
    number: "04",
    title: "Final handoff",
    description: "The package is handed off at the destination truck stop.",
    Icon: Package,
  },
] as const;

export function HowItWorksSection() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id="how-it-works-steps"
      aria-labelledby="how-it-works-steps-heading"
      className="scroll-mt-20 overflow-x-clip border-b border-border"
    >
      <div className="mx-auto max-w-[1440px] py-12 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-8 sm:py-16 lg:px-12 lg:py-22">
        <div className="grid grid-cols-1 gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left column: sticky section title & summary */}
          <div className="lg:col-span-5">
            <Reveal y={12} duration={0.44} className="lg:sticky lg:top-24">
              <h2
                id="how-it-works-steps-heading"
                className="font-display text-[1.625rem] font-semibold leading-[1.15] tracking-[-0.025em] text-foreground sm:text-[2rem] lg:text-[2.375rem]"
              >
                How it works
              </h2>
              <p className="mt-2.5 max-w-[46ch] text-[0.9375rem] leading-[1.6] text-muted-foreground sm:mt-3.5 sm:text-base sm:leading-[1.62]">
                Four straightforward steps built around truck-stop handoffs
                along active highway routes.
              </p>
              <HowItWorksGraphic />
            </Reveal>
          </div>

          {/* Right column: 4 numbered steps with icons */}
          <div className="lg:col-span-7">
            <ol className="divide-y divide-border/60 md:grid md:grid-cols-2 md:gap-4 md:divide-y-0 lg:block lg:divide-y">
              {HOW_IT_WORKS_STEPS.map(
                ({ number, title, description, Icon }, index) => (
                  <motion.li
                    key={number}
                    data-icon-trigger=""
                    initial={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: 12 }
                    }
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: shouldReduceMotion ? 0.2 : 0.4,
                      delay: shouldReduceMotion ? 0 : STEP_DELAYS[index],
                      ease: REVEAL_EASE,
                    }}
                    className="group flex items-start gap-3.5 py-4.5 sm:gap-4 sm:py-5 md:rounded-2xl md:border md:border-border md:bg-surface-1/60 md:p-5 lg:gap-5 lg:rounded-none lg:border-0 lg:bg-transparent lg:px-0 lg:py-6"
                  >
                    <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-1 text-signal transition-colors duration-150 group-hover:border-signal/40 sm:size-10">
                      <Icon className="size-4.5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-4">
                        <h3 className="font-display text-[1.0625rem] font-semibold leading-snug tracking-[-0.015em] text-foreground sm:text-[1.125rem] lg:text-[1.1875rem]">
                          {title}
                        </h3>
                      </div>
                      <p className="mt-1.5 max-w-[56ch] text-[0.9375rem] leading-[1.6] text-muted-foreground sm:text-base">
                        {description}
                      </p>
                    </div>
                  </motion.li>
                ),
              )}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

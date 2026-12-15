"use client";

import { motion, useReducedMotion } from "motion/react";
import { Package, Route, Users } from "pulsoicon-react";
import { REVEAL_EASE, Reveal } from "@/components/Reveal";

const MILESTONE_DELAYS = [0.04, 0.09, 0.135] as const;

const PRELAUNCH_MILESTONES = [
  {
    title: "Building our driver network",
    description: "Connecting with interested drivers ahead of launch.",
    Icon: Users,
  },
  {
    title: "Understanding shipper needs",
    description:
      "Learning where businesses need faster and after-hours delivery options.",
    Icon: Package,
  },
  {
    title: "Preparing for launch",
    description:
      "Preparing the network for its initial package-delivery operations.",
    Icon: Route,
  },
] as const;

export function WhatsComingSection() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id="whats-coming"
      aria-labelledby="whats-coming-heading"
      className="scroll-mt-20 overflow-x-clip border-b border-border bg-surface-1/35"
    >
      <div className="mx-auto max-w-[1440px] py-12 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-8 sm:py-16 lg:px-12 lg:py-22">
        <div className="grid grid-cols-1 gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left column: sticky section title & description */}
          <div className="lg:col-span-5">
            <Reveal y={12} duration={0.44} className="lg:sticky lg:top-24">
              <p className="font-mono text-xs font-medium tracking-[0.08em] text-signal-bright uppercase">
                Coming soon — not live yet
              </p>
              <h2
                id="whats-coming-heading"
                className="mt-2.5 font-display text-[1.75rem] font-semibold leading-[1.15] tracking-[-0.025em] text-foreground sm:text-[2.125rem] lg:text-[2.375rem]"
              >
                What&apos;s coming
              </h2>
              <p className="mt-3 max-w-[46ch] text-base leading-[1.6] text-muted-foreground sm:mt-4">
                We are preparing the early driver and shipper network ahead of
                launch.
              </p>
            </Reveal>
          </div>

          {/* Right column: icon-and-divider milestone list */}
          <div className="lg:col-span-7">
            <ol className="divide-y divide-border border-y border-border md:grid md:grid-cols-2 md:gap-4 md:divide-y-0 md:border-y-0 lg:block lg:divide-y lg:border-y">
              {PRELAUNCH_MILESTONES.map(
                ({ title, description, Icon }, index) => (
                  <motion.li
                    key={title}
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
                      delay: shouldReduceMotion ? 0 : MILESTONE_DELAYS[index],
                      ease: REVEAL_EASE,
                    }}
                    className="group flex items-start gap-4 py-5 sm:py-6 md:rounded-2xl md:border md:border-border md:bg-surface-1/60 md:p-5 lg:gap-5 lg:rounded-none lg:border-0 lg:bg-transparent lg:px-0 lg:py-6"
                  >
                    <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-1 text-signal transition-colors duration-150 group-hover:border-signal/40">
                      <Icon className="size-4.5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-display text-lg font-semibold leading-snug tracking-[-0.015em] text-foreground sm:text-[1.1875rem]">
                        {title}
                      </h3>
                      <p className="mt-1.5 max-w-[56ch] text-[0.9375rem] leading-[1.58] text-muted-foreground sm:text-base">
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

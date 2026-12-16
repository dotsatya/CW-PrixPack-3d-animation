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
              <h2
                id="whats-coming-heading"
                className="mt-3 font-display text-[1.625rem] font-semibold leading-[1.15] tracking-[-0.025em] text-foreground sm:mt-3.5 sm:text-[2rem] lg:text-[2.375rem]"
              >
                What&apos;s coming
              </h2>
              <p className="mt-2.5 max-w-[46ch] text-[0.9375rem] leading-[1.6] text-muted-foreground sm:mt-3.5 sm:text-base sm:leading-[1.62]">
                We are preparing the early driver and shipper network ahead of
                launch.
              </p>

              {/* Seamless prelaunch highway gantry illustration ("Coming soon — not live yet") */}
              <div className="mx-auto mt-6 w-full max-w-[460px] lg:mx-0">
                <svg
                  viewBox="0 0 460 190"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                  className="h-auto w-full"
                >
                  <defs>
                    <radialGradient
                      id="pp-wc-glow"
                      cx="50%"
                      cy="45%"
                      r="50%"
                    >
                      <stop offset="0%" stopColor="#27d968" stopOpacity="0.14" />
                      <stop offset="70%" stopColor="#27d968" stopOpacity="0.03" />
                      <stop offset="100%" stopColor="#080A09" stopOpacity="0" />
                    </radialGradient>
                    <linearGradient
                      id="pp-wc-road-fade"
                      x1="0"
                      y1="0"
                      x2="460"
                      y2="0"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop offset="0%" stopColor="#27d968" stopOpacity="0" />
                      <stop offset="18%" stopColor="#27d968" stopOpacity="0.45" />
                      <stop offset="82%" stopColor="#27d968" stopOpacity="0.45" />
                      <stop offset="100%" stopColor="#27d968" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  <rect width="460" height="190" fill="url(#pp-wc-glow)" />

                  {/* Highway lines fading seamlessly at both edges */}
                  <line
                    x1="12"
                    y1="158"
                    x2="448"
                    y2="158"
                    stroke="url(#pp-wc-road-fade)"
                    strokeWidth="1.5"
                  />
                  <line
                    x1="44"
                    y1="172"
                    x2="416"
                    y2="172"
                    stroke="rgba(212,220,216,0.2)"
                    strokeWidth="1.5"
                    strokeDasharray="16 14"
                  />

                  {/* Overhead highway gantry posts & crossbar */}
                  <rect x="76" y="34" width="6" height="124" rx="2" fill="#232c27" />
                  <rect x="378" y="34" width="6" height="124" rx="2" fill="#232c27" />
                  <rect x="68" y="32" width="324" height="6" rx="2" fill="#2d3832" />

                  {/* Illuminated highway matrix sign: COMING SOON / NOT LIVE YET */}
                  <rect
                    x="126"
                    y="16"
                    width="208"
                    height="56"
                    rx="8"
                    fill="#0d1410"
                    stroke="#00E676"
                    strokeOpacity="0.55"
                    strokeWidth="1.5"
                  />
                  <circle cx="144" cy="34" r="3.5" fill="#00E676" />
                  <circle cx="316" cy="34" r="3.5" fill="#00E676" />
                  <text
                    x="230"
                    y="38"
                    textAnchor="middle"
                    fill="#eef3f0"
                    fontSize="14"
                    fontWeight="700"
                    letterSpacing="1.6"
                    fontFamily="var(--font-bricolage), sans-serif"
                  >
                    COMING SOON
                  </text>
                  <text
                    x="230"
                    y="57"
                    textAnchor="middle"
                    fill="#4ade80"
                    fontSize="10"
                    fontWeight="600"
                    letterSpacing="1.4"
                    fontFamily="var(--font-public-sans), sans-serif"
                  >
                    NOT LIVE YET · PRELAUNCH
                  </text>

                  {/* Parked PrixPack semi-truck waiting under the gantry */}
                  <g transform="translate(122, 86)">
                    {/* Trailer */}
                    <rect
                      x="0"
                      y="0"
                      width="138"
                      height="52"
                      rx="3.5"
                      fill="#1a221e"
                      stroke="#2f3b34"
                      strokeWidth="1.4"
                    />
                    <rect x="-2" y="-2" width="142" height="4" rx="1.5" fill="#637069" />
                    <rect x="6" y="24" width="110" height="3.2" rx="1.5" fill="#27d968" />
                    {/* Cab */}
                    <path
                      d="M 142 12 L 184 12 L 190 32 L 214 36 L 218 56 L 142 56 Z"
                      fill="#161d19"
                      stroke="#2d3832"
                      strokeWidth="1.4"
                    />
                    <rect x="166" y="19" width="18" height="12" rx="2" fill="#0b0f0d" />
                    <rect x="148" y="39" width="34" height="2.6" rx="1" fill="#27d968" />
                    <rect x="162" y="50" width="22" height="8" rx="3.5" fill="#85908a" />
                    <rect x="212" y="42" width="6" height="4.5" rx="1" fill="#fff4d6" />
                    <polygon
                      points="218,44 256,36 256,54"
                      fill="#ffecc4"
                      fillOpacity="0.14"
                    />
                    {/* Wheels */}
                    {[24, 48, 150, 174, 204].map((wx) => (
                      <g key={wx} transform={`translate(${wx}, 64)`}>
                        <circle r="10" fill="#0d100f" stroke="#252d28" strokeWidth="1.3" />
                        <circle r="4.8" fill="#7c8781" />
                      </g>
                    ))}
                  </g>
                </svg>
              </div>
            </Reveal>
          </div>

          {/* Right column: icon-and-divider milestone list */}
          <div className="lg:col-span-7">
            <ol className="divide-y divide-border md:grid md:grid-cols-2 md:gap-4 md:divide-y-0 lg:block lg:divide-y">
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
                    className={`group flex items-start gap-3.5 py-4.5 sm:gap-4 sm:py-5 md:rounded-2xl md:border md:border-border md:bg-surface-1/60 md:p-5 lg:gap-5 lg:rounded-none lg:border-0 lg:bg-transparent lg:px-0 lg:py-6 ${
                      index === 2 ? "md:col-span-2 lg:col-span-1" : ""
                    }`}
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
                ),
              )}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

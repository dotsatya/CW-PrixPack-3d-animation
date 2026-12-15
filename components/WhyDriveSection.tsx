"use client";

import { motion, useReducedMotion } from "motion/react";
import { Navigation, Package, Timer, Users } from "pulsoicon-react";
import { DriverOnboardingLink } from "@/components/DriverOnboardingLink";
import { REVEAL_EASE, Reveal } from "@/components/Reveal";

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
                className="font-display text-[1.75rem] font-semibold leading-[1.15] tracking-[-0.025em] text-foreground sm:text-[2.125rem] lg:text-[2.375rem]"
              >
                Why drive with PrixPack
              </h2>
              <p className="mt-3 max-w-[46ch] text-base leading-[1.6] text-muted-foreground sm:mt-4">
                You&apos;re already on the road. PrixPack is being built to help
                truck drivers earn additional income by carrying packages along
                routes they already travel.
              </p>

              <div className="mt-6 flex flex-col items-stretch gap-2.5 sm:items-start">
                <DriverOnboardingLink
                  variant="primary"
                  className="min-h-[48px] w-full sm:w-auto"
                />
              </div>

              {/* Static truck + driver holding delivery box illustration matching site color theme */}
              <div className="relative mt-7 overflow-hidden rounded-2xl border border-[#00E676]/20 bg-[#0d1210]/90 p-3 shadow-[0_0_40px_-16px_rgba(0,230,118,0.16)] sm:p-4">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-10 -right-10 size-36 rounded-full bg-[#00E676]/10 blur-2xl"
                />
                <svg
                  viewBox="0 0 460 190"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                  className="h-auto w-full rounded-xl"
                >
                  <defs>
                    <linearGradient
                      id="pp-wd-sky"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="190"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop offset="0%" stopColor="#090d0b" />
                      <stop offset="100%" stopColor="#121a16" />
                    </linearGradient>
                    <radialGradient
                      id="pp-wd-glow"
                      cx="50%"
                      cy="65%"
                      r="55%"
                    >
                      <stop offset="0%" stopColor="#27d968" stopOpacity="0.16" />
                      <stop offset="100%" stopColor="#27d968" stopOpacity="0" />
                    </radialGradient>
                  </defs>

                  {/* Night backdrop & subtle emerald glow */}
                  <rect width="460" height="190" rx="10" fill="url(#pp-wd-sky)" />
                  <rect width="460" height="190" rx="10" fill="url(#pp-wd-glow)" />

                  {/* Highway road surface + green edge lines + dashed lane */}
                  <path d="M 0 138 L 460 138 L 460 190 L 0 190 Z" fill="#141917" />
                  <line
                    x1="0"
                    y1="140"
                    x2="460"
                    y2="140"
                    stroke="#27d968"
                    strokeOpacity="0.55"
                    strokeWidth="1.5"
                  />
                  <line
                    x1="0"
                    y1="178"
                    x2="460"
                    y2="178"
                    stroke="#27d968"
                    strokeOpacity="0.45"
                    strokeWidth="1.5"
                  />
                  <line
                    x1="12"
                    y1="159"
                    x2="448"
                    y2="159"
                    stroke="rgba(212,220,216,0.35)"
                    strokeWidth="2"
                    strokeDasharray="18 16"
                  />

                  {/* Semi-truck trailer body */}
                  <rect
                    x="28"
                    y="22"
                    width="276"
                    height="98"
                    rx="4"
                    fill="#1d2420"
                    stroke="#333e38"
                    strokeWidth="1.5"
                  />
                  {/* Roof aluminum trim */}
                  <rect x="26" y="20" width="280" height="5" rx="2" fill="#6f7a74" />
                  {/* Vertical structural trailer ribs */}
                  {[76, 128, 180, 232, 282].map((rx) => (
                    <line
                      key={rx}
                      x1={rx}
                      y1="25"
                      x2={rx}
                      y2="118"
                      stroke="#2d3731"
                      strokeWidth="2"
                    />
                  ))}
                  {/* Emerald trailer accent stripe */}
                  <rect x="34" y="68" width="208" height="4" rx="1.5" fill="#27d968" />

                  {/* Under-belly PrixPack parcel compartment */}
                  <rect
                    x="130"
                    y="120"
                    width="58"
                    height="18"
                    rx="2"
                    fill="#111714"
                    stroke="#27d968"
                    strokeOpacity="0.5"
                    strokeWidth="1"
                  />
                  <rect x="138" y="128" width="42" height="2.5" rx="1" fill="#27d968" />

                  {/* Trailer tandem rear wheels */}
                  {[70, 102].map((wx) => (
                    <g key={wx} transform={`translate(${wx}, 136)`}>
                      <circle r="15" fill="#101312" stroke="#232a26" strokeWidth="1.5" />
                      <circle r="7.5" fill="#7c8781" />
                      <circle r="3" fill="#161b18" />
                    </g>
                  ))}

                  {/* Tractor cab on right */}
                  <path
                    d="M 308 42 L 372 42 L 382 76 L 422 82 L 426 122 L 308 122 Z"
                    fill="#181f1b"
                    stroke="#2d3731"
                    strokeWidth="1.5"
                  />
                  {/* Cab roof aero fairing + amber markers */}
                  <path d="M 314 42 L 368 42 L 352 28 L 314 28 Z" fill="#1f2723" />
                  {[354, 362, 370].map((mx) => (
                    <rect key={mx} x={mx} y="44" width="4" height="2.5" rx="1" fill="#f5a524" />
                  ))}
                  {/* Cab windshield & side window */}
                  <rect x="348" y="54" width="26" height="19" rx="2" fill="#0b0f0d" />
                  <rect x="316" y="88" width="54" height="3" rx="1" fill="#27d968" />
                  {/* Chrome fuel tank & bumper + headlight */}
                  <rect x="421" y="112" width="8" height="12" rx="1.5" fill="#cfd6d2" />
                  <rect x="418" y="96" width="8" height="6" rx="1" fill="#fff4d6" />
                  {/* Subtle headlight beam */}
                  <polygon
                    points="426,99 460,90 460,114"
                    fill="#ffecc4"
                    fillOpacity="0.16"
                  />

                  {/* Tractor drive & steer wheels */}
                  {[313, 344, 410].map((wx) => (
                    <g key={wx} transform={`translate(${wx}, 136)`}>
                      <circle r="15" fill="#101312" stroke="#232a26" strokeWidth="1.5" />
                      <circle r="7.5" fill="#7c8781" />
                      <circle r="3" fill="#161b18" />
                    </g>
                  ))}

                  {/* Truck Driver standing in front of trailer holding delivery box */}
                  <g transform="translate(230, 74)">
                    {/* Ground contact shadow */}
                    <ellipse cx="0" cy="82" rx="22" ry="5" fill="#070a08" fillOpacity="0.7" />
                    {/* Legs & boots */}
                    <rect x="-10" y="42" width="8" height="36" rx="3" fill="#19222d" />
                    <rect x="2" y="42" width="8" height="36" rx="3" fill="#19222d" />
                    <rect x="-11" y="74" width="10" height="6" rx="2" fill="#2a2019" />
                    <rect x="1" y="74" width="10" height="6" rx="2" fill="#2a2019" />
                    {/* Torso jacket + hi-vis emerald vest stripes */}
                    <rect x="-14" y="14" width="28" height="32" rx="6" fill="#1c2420" />
                    <rect x="-10" y="16" width="3.5" height="26" rx="1" fill="#4ade80" />
                    <rect x="6.5" y="16" width="3.5" height="26" rx="1" fill="#4ade80" />
                    {/* Arms reaching forward */}
                    <rect x="-18" y="17" width="7" height="22" rx="3" fill="#242e29" />
                    <rect x="11" y="17" width="7" height="22" rx="3" fill="#242e29" />
                    {/* Head & driver cap with emerald badge */}
                    <circle cx="0" cy="4" r="8.5" fill="#b99379" />
                    <path
                      d="M -9 2 C -9 -5 9 -5 9 2 Z"
                      fill="#121714"
                    />
                    <rect x="-10" y="1" width="16" height="3" rx="1.5" fill="#19201c" />
                    <rect x="-2" y="-3" width="4" height="2.2" rx="0.8" fill="#27d968" />

                    {/* Cardboard delivery parcel in driver's hands */}
                    <g transform="translate(0, 26)">
                      <rect
                        x="-19"
                        y="0"
                        width="38"
                        height="22"
                        rx="2.5"
                        fill="#b88a58"
                        stroke="#e2bc8e"
                        strokeWidth="1"
                      />
                      <line
                        x1="-19"
                        y1="7"
                        x2="19"
                        y2="7"
                        stroke="#8a6239"
                        strokeWidth="1.2"
                      />
                      <rect x="-4" y="1" width="8" height="6" rx="1" fill="#d9b689" />
                    </g>
                  </g>
                </svg>
              </div>
            </Reveal>
          </div>

          {/* Right column: icon-and-divider benefit list */}
          <div className="lg:col-span-7">
            <ul className="divide-y divide-border border-y border-border md:grid md:grid-cols-2 md:gap-4 md:divide-y-0 md:border-y-0 lg:block lg:divide-y lg:border-y">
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
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

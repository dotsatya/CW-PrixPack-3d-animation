"use client";

import { motion, useReducedMotion } from "motion/react";
import { MapPin, Package, Route, Truck } from "pulsoicon-react";
import { REVEAL_EASE, Reveal } from "@/components/Reveal";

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
                className="font-display text-[1.75rem] font-semibold leading-[1.15] tracking-[-0.025em] text-foreground sm:text-[2.125rem] lg:text-[2.375rem]"
              >
                How it works
              </h2>
              <p className="mt-3 max-w-[46ch] text-base leading-[1.6] text-muted-foreground sm:mt-4">
                Four straightforward steps built around truck-stop handoffs
                along active highway routes.
              </p>

              {/* PACKAGE JOURNEY FLOW graphic card */}
              <div className="relative mt-7 overflow-hidden rounded-2xl border border-[#00E676]/20 bg-[#0d1210]/90 p-4 shadow-[0_0_40px_-16px_rgba(0,230,118,0.18)] sm:p-5">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-10 -right-10 size-36 rounded-full bg-[#00E676]/10 blur-2xl"
                />

                {/* Isometric/vector 4-stage connected journey illustration */}
                <div className="relative">
                  <svg
                    viewBox="0 0 460 154"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                    className="h-auto w-full overflow-hidden"
                  >
                    <defs>
                      <linearGradient
                        id="pp-flow-line"
                        x1="48"
                        y1="62"
                        x2="412"
                        y2="62"
                        gradientUnits="userSpaceOnUse"
                      >
                        <stop
                          offset="0%"
                          stopColor="#00E676"
                          stopOpacity="0.45"
                        />
                        <stop
                          offset="50%"
                          stopColor="#00E676"
                          stopOpacity="1"
                        />
                        <stop
                          offset="100%"
                          stopColor="#00E676"
                          stopOpacity="0.6"
                        />
                      </linearGradient>
                    </defs>

                    {/* Subtle dark map-grid roads in background */}
                    <path
                      d="M 10 120 L 450 28 M 60 14 L 180 142 M 260 12 L 380 142 M 16 48 L 444 96"
                      stroke="rgba(255,255,255,0.04)"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M 195 142 L 370 10"
                      stroke="rgba(255,255,255,0.06)"
                      strokeWidth="12"
                      strokeLinecap="round"
                    />

                    {/* Dashed & glowing connected route spline */}
                    <path
                      d="M 58 64 C 102 36, 134 36, 174 62 C 214 88, 246 88, 286 62 C 326 36, 362 38, 402 64"
                      stroke="rgba(0,230,118,0.22)"
                      strokeWidth="3"
                      strokeDasharray="5 5"
                      strokeLinecap="round"
                    />
                    <motion.path
                      d="M 58 64 C 102 36, 134 36, 174 62 C 214 88, 246 88, 286 62 C 326 36, 362 38, 402 64"
                      stroke="url(#pp-flow-line)"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      initial={
                        shouldReduceMotion
                          ? { pathLength: 1 }
                          : { pathLength: 0 }
                      }
                      whileInView={{ pathLength: 1 }}
                      viewport={{ once: true, amount: 0.4 }}
                      transition={{
                        duration: shouldReduceMotion ? 0 : 1.1,
                        ease: REVEAL_EASE,
                      }}
                    />

                    {!shouldReduceMotion ? (
                      <circle r="3.5" fill="#00E676">
                        <animateMotion
                          dur="4s"
                          repeatCount="indefinite"
                          path="M 58 64 C 102 36, 134 36, 174 62 C 214 88, 246 88, 286 62 C 326 36, 362 38, 402 64"
                        />
                      </circle>
                    ) : null}

                    {/* Node 01: Truck Stop A (Isometric pad + parcel + green pin) */}
                    <g transform="translate(58, 64)">
                      <polygon
                        points="0,-16 28,0 0,16 -28,0"
                        fill="#171f1b"
                        stroke="rgba(0,230,118,0.35)"
                        strokeWidth="1.2"
                      />
                      {/* Parcel box */}
                      <rect
                        x="-10"
                        y="-16"
                        width="20"
                        height="16"
                        rx="2"
                        fill="#b88a58"
                        stroke="#e2bc8e"
                        strokeWidth="1"
                      />
                      <line
                        x1="-10"
                        y1="-9"
                        x2="10"
                        y2="-9"
                        stroke="#7a5632"
                        strokeWidth="1.2"
                      />
                      {/* Green location pin */}
                      <path
                        d="M 0 -36 C -5 -36 -9 -32 -9 -27 C -9 -21 0 -14 0 -14 C 0 -14 9 -21 9 -27 C 9 -32 5 -36 0 -36 Z"
                        fill="#00E676"
                      />
                      <circle cx="0" cy="-27" r="3" fill="#08120c" />
                    </g>

                    {/* Node 02: Driver Accepts (Semi-truck + incoming green arrow) */}
                    <g transform="translate(174, 62)">
                      <polygon
                        points="0,-16 28,0 0,16 -28,0"
                        fill="#171f1b"
                        stroke="rgba(255,255,255,0.12)"
                        strokeWidth="1"
                      />
                      {/* Trailer + green cab */}
                      <rect
                        x="-20"
                        y="-18"
                        width="24"
                        height="14"
                        rx="2"
                        fill="#d5ddd9"
                      />
                      <rect
                        x="5"
                        y="-15"
                        width="12"
                        height="11"
                        rx="2"
                        fill="#00E676"
                      />
                      <circle
                        cx="-13"
                        cy="-2"
                        r="3.2"
                        fill="#0d1210"
                        stroke="#9ca8a1"
                        strokeWidth="1"
                      />
                      <circle
                        cx="11"
                        cy="-2"
                        r="3.2"
                        fill="#0d1210"
                        stroke="#9ca8a1"
                        strokeWidth="1"
                      />
                      {/* Incoming accept arrow */}
                      <path
                        d="M -26 -24 L -12 -24 M -16 -28 L -11 -24 L -16 -20"
                        stroke="#00E676"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </g>

                    {/* Node 03: On the Road (Truck moving on glowing highway lane) */}
                    <g transform="translate(286, 62)">
                      <polygon
                        points="-26,10 18,-14 28,-6 -16,18"
                        fill="#16211c"
                        stroke="#00E676"
                        strokeOpacity="0.45"
                        strokeWidth="1"
                      />
                      <rect
                        x="-16"
                        y="-16"
                        width="22"
                        height="12"
                        rx="2"
                        fill="#cfd8d3"
                      />
                      <rect
                        x="7"
                        y="-13"
                        width="10"
                        height="9"
                        rx="1.5"
                        fill="#00E676"
                      />
                      <circle
                        cx="-10"
                        cy="-2"
                        r="2.8"
                        fill="#0d1210"
                        stroke="#9ca8a1"
                        strokeWidth="1"
                      />
                      <circle
                        cx="12"
                        cy="-2"
                        r="2.8"
                        fill="#0d1210"
                        stroke="#9ca8a1"
                        strokeWidth="1"
                      />
                    </g>

                    {/* Node 04: Destination Handoff (Two figures + parcel at Stop B) */}
                    <g transform="translate(402, 64)">
                      <polygon
                        points="0,-16 28,0 0,16 -28,0"
                        fill="#171f1b"
                        stroke="rgba(0,230,118,0.35)"
                        strokeWidth="1.2"
                      />
                      {/* Shipper/Receiver + Driver silhouettes */}
                      <circle cx="-11" cy="-20" r="3.8" fill="#8fb8a0" />
                      <rect
                        x="-15"
                        y="-15"
                        width="8"
                        height="13"
                        rx="3"
                        fill="#2c3e35"
                      />
                      <circle cx="11" cy="-20" r="3.8" fill="#00E676" />
                      <rect
                        x="7"
                        y="-15"
                        width="8"
                        height="13"
                        rx="3"
                        fill="#185c37"
                      />
                      {/* Parcel between hands */}
                      <rect
                        x="-5"
                        y="-14"
                        width="10"
                        height="9"
                        rx="1.5"
                        fill="#c89a64"
                        stroke="#f0cfa0"
                        strokeWidth="0.8"
                      />
                    </g>

                    {/* Step badges [01]..[04] and labels */}
                    {[
                      { x: 58, num: "01", label: "Truck Stop A" },
                      { x: 174, num: "02", label: "Driver Accepts" },
                      { x: 286, num: "03", label: "On the Road" },
                      { x: 396, num: "04", label: "Stop B Handoff" },
                    ].map((node) => (
                      <g key={node.num} transform={`translate(${node.x}, 102)`}>
                        <rect
                          x="-15"
                          y="0"
                          width="30"
                          height="16"
                          rx="4"
                          fill="rgba(0,230,118,0.14)"
                          stroke="rgba(0,230,118,0.45)"
                          strokeWidth="1"
                        />
                        <text
                          x="0"
                          y="11"
                          textAnchor="middle"
                          fill="#00E676"
                          fontSize="9.5"
                          fontWeight="700"
                          fontFamily="var(--font-public-sans), sans-serif"
                        >
                          {node.num}
                        </text>
                        <text
                          x="0"
                          y="32"
                          textAnchor="middle"
                          fill="#d6e0da"
                          fontSize="10.5"
                          fontWeight="600"
                          fontFamily="var(--font-public-sans), sans-serif"
                        >
                          {node.label}
                        </text>
                      </g>
                    ))}
                  </svg>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Right column: 4 numbered steps with icons */}
          <div className="lg:col-span-7">
            <ol className="divide-y divide-border/60 border-b border-border md:grid md:grid-cols-2 md:gap-4 md:divide-y-0 md:border-b-0 lg:block lg:divide-y lg:border-b">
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
                    className="group flex items-start gap-4 py-5 sm:py-6 md:rounded-2xl md:border md:border-border md:bg-surface-1/60 md:p-5 lg:gap-5 lg:rounded-none lg:border-0 lg:bg-transparent lg:px-0 lg:py-6"
                  >
                    <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-1 text-signal transition-colors duration-150 group-hover:border-signal/40">
                      <Icon className="size-4.5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-4">
                        <h3 className="font-display text-lg font-semibold leading-snug tracking-[-0.015em] text-foreground sm:text-[1.1875rem]">
                          {title}
                        </h3>
                      </div>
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

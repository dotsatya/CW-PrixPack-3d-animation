"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Reveal } from "@/components/Reveal";

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

/**
 * Populate with client-supplied FAQ questions and answers once provided.
 * Kept empty during prelaunch so no unapproved answers are published.
 */
export const CLIENT_FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: "demo-1",
    question: "Demo question 1 — Placeholder FAQ title?",
    answer:
      "Demo answer 1 — This is a placeholder demo answer that will be replaced with client-approved details.",
  },
  {
    id: "demo-2",
    question: "Demo question 2 — Placeholder FAQ title?",
    answer:
      "Demo answer 2 — This is a placeholder demo answer that will be replaced with client-approved details.",
  },
  {
    id: "demo-3",
    question: "Demo question 3 — Placeholder FAQ title?",
    answer:
      "Demo answer 3 — This is a placeholder demo answer that will be replaced with client-approved details.",
  },
  {
    id: "demo-4",
    question: "Demo question 4 — Placeholder FAQ title?",
    answer:
      "Demo answer 4 — This is a placeholder demo answer that will be replaced with client-approved details.",
  },
  {
    id: "demo-5",
    question: "Demo question 5 — Placeholder FAQ title?",
    answer:
      "Demo answer 5 — This is a placeholder demo answer that will be replaced with client-approved details.",
  },
  {
    id: "demo-6",
    question: "Demo question 6 — Placeholder FAQ title?",
    answer:
      "Demo answer 6 — This is a placeholder demo answer that will be replaced with client-approved details.",
  },
  {
    id: "demo-7",
    question: "Demo question 7 — Placeholder FAQ title?",
    answer:
      "Demo answer 7 — This is a placeholder demo answer that will be replaced with client-approved details.",
  },
  {
    id: "demo-8",
    question: "Demo question 8 — Placeholder FAQ title?",
    answer:
      "Demo answer 8 — This is a placeholder demo answer that will be replaced with client-approved details.",
  },
];

const SUGGESTED_FAQ_TOPICS = [
  "Current availability",
  "How it works",
  "Driver eligibility",
  "Pickup & drop-off locations",
  "Package types",
  "Shipper interest",
  "The PrixTrip relationship",
] as const;

interface FaqSectionProps {
  items?: readonly FaqItem[];
}

export function FaqSection({ items = CLIENT_FAQ_ITEMS }: FaqSectionProps) {
  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="scroll-mt-20 overflow-x-clip border-b border-border"
    >
      <div className="mx-auto max-w-[1440px] py-12 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-8 sm:py-16 lg:px-12 lg:py-22">
        <div className="grid grid-cols-1 gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <Reveal y={12} duration={0.44} className="lg:sticky lg:top-24">
              <h2
                id="faq-heading"
                className="font-display text-[1.625rem] font-semibold leading-[1.15] tracking-[-0.025em] text-foreground sm:text-[2rem] lg:text-[2.375rem]"
              >
                FAQ
              </h2>
              <p className="mt-2.5 max-w-[46ch] text-[0.9375rem] leading-[1.6] text-muted-foreground sm:mt-3.5 sm:text-base sm:leading-[1.62]">
                Answers on how PrixPack works for drivers and shippers will be
                published here using client-approved details ahead of launch.
              </p>

              {/* Seamless front-view illustration: driver seated behind windshield thinking with "?" */}
              <div className="mx-auto mt-6 w-full max-w-[460px] lg:mx-0">
                <svg
                  viewBox="0 0 460 260"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                  className="h-auto w-full"
                >
                  <defs>
                    <radialGradient
                      id="pp-faq-glow"
                      cx="50%"
                      cy="48%"
                      r="50%"
                    >
                      <stop offset="0%" stopColor="#27d968" stopOpacity="0.14" />
                      <stop offset="68%" stopColor="#27d968" stopOpacity="0.03" />
                      <stop offset="100%" stopColor="#080A09" stopOpacity="0" />
                    </radialGradient>
                    <linearGradient
                      id="pp-faq-bottom-fade"
                      x1="0"
                      y1="190"
                      x2="0"
                      y2="260"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop offset="0%" stopColor="#080A09" stopOpacity="0" />
                      <stop offset="100%" stopColor="#080A09" stopOpacity="1" />
                    </linearGradient>
                  </defs>

                  {/* Soft ambient glow blending into page background */}
                  <rect width="460" height="260" fill="url(#pp-faq-glow)" />

                  {/* Front-view semi-truck cab roof + aero cap */}
                  <path
                    d="M 108 72 C 114 48 134 40 230 40 C 326 40 346 48 352 72 Z"
                    fill="#1a221e"
                    stroke="#2d3832"
                    strokeWidth="1.5"
                  />
                  {/* Roof amber clearance lights */}
                  {[196, 214, 230, 246, 264].map((mx) => (
                    <rect
                      key={mx}
                      x={mx - 4}
                      y="52"
                      width="8"
                      height="4"
                      rx="1.5"
                      fill="#f5a524"
                    />
                  ))}

                  {/* Side mirrors (left & right) */}
                  <g>
                    <line x1="88" y1="98" x2="104" y2="98" stroke="#6c7871" strokeWidth="3" />
                    <line x1="88" y1="142" x2="104" y2="142" stroke="#6c7871" strokeWidth="3" />
                    <rect x="74" y="92" width="16" height="56" rx="4" fill="#18201c" stroke="#5c6862" strokeWidth="1.5" />

                    <line x1="356" y1="98" x2="372" y2="98" stroke="#6c7871" strokeWidth="3" />
                    <line x1="356" y1="142" x2="372" y2="142" stroke="#6c7871" strokeWidth="3" />
                    <rect x="370" y="92" width="16" height="56" rx="4" fill="#18201c" stroke="#5c6862" strokeWidth="1.5" />
                  </g>

                  {/* Main cab body front face */}
                  <rect
                    x="102"
                    y="70"
                    width="256"
                    height="152"
                    rx="12"
                    fill="#171f1b"
                    stroke="#2f3b34"
                    strokeWidth="1.6"
                  />

                  {/* Large front windshield glass */}
                  <rect
                    x="118"
                    y="82"
                    width="224"
                    height="94"
                    rx="8"
                    fill="#0b100e"
                    stroke="#3b4841"
                    strokeWidth="1.6"
                  />

                  {/* Passenger seat (right side inside cab, dimmed) */}
                  <rect x="266" y="106" width="44" height="58" rx="8" fill="#141b17" />

                  {/* Driver seat (left side inside cab) */}
                  <rect
                    x="148"
                    y="98"
                    width="54"
                    height="68"
                    rx="10"
                    fill="#1e2822"
                    stroke="#2e3b34"
                    strokeWidth="1.2"
                  />
                  {/* Seat headrest */}
                  <rect x="160" y="92" width="30" height="14" rx="5" fill="#232e28" />

                  {/* Driver sitting in the driver seat, thinking */}
                  <g transform="translate(175, 114)">
                    {/* Shoulders / jacket + emerald hi-vis vest stripes */}
                    <rect x="-22" y="20" width="44" height="36" rx="10" fill="#1c2520" />
                    <rect x="-14" y="22" width="4.5" height="32" rx="1.5" fill="#4ade80" />
                    <rect x="9.5" y="22" width="4.5" height="32" rx="1.5" fill="#4ade80" />
                    {/* Left arm resting, right arm raised to chin in thinking pose */}
                    <path
                      d="M 16 32 L 24 44 L 8 18"
                      stroke="#2a3830"
                      strokeWidth="7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle cx="7" cy="16" r="4" fill="#b99379" />
                    {/* Driver head & cap */}
                    <circle cx="0" cy="4" r="12" fill="#b99379" />
                    <path d="M -13 1 C -13 -9 13 -9 13 1 Z" fill="#121714" />
                    <rect x="-14" y="-1" width="28" height="4.5" rx="2" fill="#1a221d" />
                    <rect x="-3" y="-6" width="6" height="3" rx="1" fill="#27d968" />
                  </g>

                  {/* Steering wheel in front of seated driver */}
                  <ellipse
                    cx="175"
                    cy="158"
                    rx="22"
                    ry="11"
                    fill="none"
                    stroke="#75827b"
                    strokeWidth="3.5"
                  />
                  <line x1="175" y1="158" x2="175" y2="174" stroke="#5d6862" strokeWidth="4" />

                  {/* Center windshield mullion & wiper blades */}
                  <line x1="230" y1="83" x2="230" y2="175" stroke="#222b26" strokeWidth="3.5" />
                  <line x1="138" y1="174" x2="188" y2="152" stroke="#2c3731" strokeWidth="2.5" strokeLinecap="round" />
                  <line x1="248" y1="174" x2="298" y2="152" stroke="#2c3731" strokeWidth="2.5" strokeLinecap="round" />
                  {/* Subtle diagonal glass sheen */}
                  <polygon
                    points="126,84 162,84 126,136"
                    fill="#ffffff"
                    fillOpacity="0.03"
                  />
                  <polygon
                    points="238,84 268,84 238,128"
                    fill="#ffffff"
                    fillOpacity="0.025"
                  />

                  {/* Subtle green hood accent & front grille hint */}
                  <rect x="118" y="184" width="224" height="3" rx="1.5" fill="#27d968" fillOpacity="0.8" />
                  <rect x="176" y="196" width="108" height="32" rx="4" fill="#111714" stroke="#45524b" strokeWidth="1.4" />
                  {[203, 211, 219].map((gy) => (
                    <line key={gy} x1="184" y1={gy} x2="276" y2={gy} stroke="#5d6962" strokeWidth="2" />
                  ))}
                  {/* Headlights */}
                  <rect x="118" y="200" width="28" height="14" rx="3" fill="#fff4d6" />
                  <rect x="314" y="200" width="28" height="14" rx="3" fill="#fff4d6" />

                  {/* Soft bottom fade into page background */}
                  <rect x="60" y="190" width="340" height="70" fill="url(#pp-faq-bottom-fade)" />

                  {/* Thought bubble dots rising from driver's side to glowing "?" */}
                  <circle cx="196" cy="70" r="3.2" fill="#15201a" stroke="#00E676" strokeOpacity="0.55" strokeWidth="1.2" />
                  <circle cx="212" cy="54" r="5" fill="#15201a" stroke="#00E676" strokeOpacity="0.65" strokeWidth="1.2" />
                  <g transform="translate(262, 32)">
                    <rect
                      x="-32"
                      y="-24"
                      width="64"
                      height="46"
                      rx="18"
                      fill="#101814"
                      stroke="#00E676"
                      strokeOpacity="0.75"
                      strokeWidth="1.8"
                    />
                    <text
                      x="0"
                      y="9"
                      textAnchor="middle"
                      fill="#00E676"
                      fontSize="28"
                      fontWeight="700"
                      fontFamily="var(--font-bricolage), sans-serif"
                    >
                      ?
                    </text>
                  </g>
                </svg>
              </div>
            </Reveal>
          </div>

          <Reveal y={12} delay={0.06} duration={0.44} className="lg:col-span-7">
            {items.length > 0 ? (
              <Accordion>
                {items.map((item) => (
                  <AccordionItem
                    key={item.id}
                    value={item.id}
                    className="border-border"
                  >
                    <AccordionTrigger className="min-h-[52px] items-center gap-4 py-4 text-left font-display text-[0.9375rem] font-medium leading-snug text-foreground hover:no-underline hover:text-signal sm:py-5 sm:text-[1.0625rem]">
                      {item.question}
                    </AccordionTrigger>
                    <AccordionContent className="pb-4 text-[0.9375rem] leading-[1.62] text-muted-foreground sm:pb-5 sm:text-base">
                      {item.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            ) : (
              <div className="rounded-2xl border border-border bg-surface-1 p-5 sm:p-7">
                <p className="font-display text-lg font-medium text-foreground">
                  Frequently asked questions are being finalized.
                </p>
                <p className="mt-2 text-[0.9375rem] leading-[1.6] text-muted-foreground sm:text-base">
                  Approved answers covering the topics below will appear here
                  once confirmed with the client:
                </p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {SUGGESTED_FAQ_TOPICS.map((topic) => (
                    <li
                      key={topic}
                      className="rounded-full border border-border bg-surface-2 px-3 py-1 text-xs font-medium text-muted-foreground"
                    >
                      {topic}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  );
}

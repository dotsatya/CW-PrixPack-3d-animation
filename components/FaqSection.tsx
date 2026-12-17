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

              {/* Seamless realistic front-view illustration: driver seated behind windshield thinking with "?" */}
              <div className="mx-auto mt-6 w-full max-w-[460px] lg:mx-0">
                <svg
                  viewBox="0 0 460 272"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                  className="h-auto w-full"
                >
                  <defs>
                    <radialGradient
                      id="pp-faq-glow"
                      cx="50%"
                      cy="46%"
                      r="50%"
                    >
                      <stop offset="0%" stopColor="#27d968" stopOpacity="0.14" />
                      <stop offset="68%" stopColor="#27d968" stopOpacity="0.03" />
                      <stop offset="100%" stopColor="#080A09" stopOpacity="0" />
                    </radialGradient>
                    <linearGradient
                      id="pp-faq-cab-body"
                      x1="230"
                      y1="56"
                      x2="230"
                      y2="245"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop offset="0%" stopColor="#222c26" />
                      <stop offset="55%" stopColor="#171f1a" />
                      <stop offset="100%" stopColor="#0e1411" />
                    </linearGradient>
                    <linearGradient
                      id="pp-faq-glass"
                      x1="120"
                      y1="96"
                      x2="340"
                      y2="184"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop offset="0%" stopColor="#131c18" />
                      <stop offset="45%" stopColor="#090e0c" />
                      <stop offset="100%" stopColor="#0e1512" />
                    </linearGradient>
                    <linearGradient
                      id="pp-faq-chrome"
                      x1="0"
                      y1="0"
                      x2="1"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#aeb9b3" />
                      <stop offset="50%" stopColor="#65706a" />
                      <stop offset="100%" stopColor="#9aa59f" />
                    </linearGradient>
                    <linearGradient
                      id="pp-faq-bottom-fade"
                      x1="0"
                      y1="204"
                      x2="0"
                      y2="272"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop offset="0%" stopColor="#080A09" stopOpacity="0" />
                      <stop offset="100%" stopColor="#080A09" stopOpacity="1" />
                    </linearGradient>
                  </defs>

                  {/* Soft ambient glow blending into page background */}
                  <rect width="460" height="272" fill="url(#pp-faq-glow)" />

                  {/* Sculpted aero roof cap & sun visor (clean top, no colliding orange lights) */}
                  <path
                    d="M 116 86 C 122 58 148 50 230 50 C 312 50 338 58 344 86 Z"
                    fill="#1b241f"
                    stroke="#334039"
                    strokeWidth="1.4"
                  />
                  <path
                    d="M 106 86 L 354 86 L 348 94 L 112 94 Z"
                    fill="#121915"
                    stroke="#3d4b43"
                    strokeWidth="1.2"
                  />

                  {/* Dual-arm West Coast side mirrors */}
                  <g>
                    <path d="M 86 106 L 106 102 M 86 154 L 106 156" stroke="#6f7c75" strokeWidth="2.6" strokeLinecap="round" />
                    <rect x="70" y="98" width="18" height="62" rx="5" fill="#171f1b" stroke="#5c6862" strokeWidth="1.4" />
                    <rect x="73" y="102" width="12" height="54" rx="3" fill="#0b100e" />

                    <path d="M 354 102 L 374 106 M 354 156 L 374 154" stroke="#6f7c75" strokeWidth="2.6" strokeLinecap="round" />
                    <rect x="372" y="98" width="18" height="62" rx="5" fill="#171f1b" stroke="#5c6862" strokeWidth="1.4" />
                    <rect x="375" y="102" width="12" height="54" rx="3" fill="#0b100e" />
                  </g>

                  {/* Main Class-8 cab front body */}
                  <path
                    d="M 104 92 L 356 92 L 362 232 C 362 238 357 242 350 242 L 110 242 C 103 242 98 238 98 232 Z"
                    fill="url(#pp-faq-cab-body)"
                    stroke="#334039"
                    strokeWidth="1.5"
                  />

                  {/* Recessed windshield frame & tinted glass */}
                  <rect
                    x="116"
                    y="98"
                    width="228"
                    height="92"
                    rx="10"
                    fill="url(#pp-faq-glass)"
                    stroke="#435249"
                    strokeWidth="1.6"
                  />

                  {/* Interior cab dashboard & subtle emerald instrument cluster glow */}
                  <path
                    d="M 122 174 L 338 174 L 338 186 L 122 186 Z"
                    fill="#111714"
                  />
                  <rect x="156" y="172" width="38" height="4" rx="2" fill="#27d968" fillOpacity="0.45" />

                  {/* Passenger seat (right side, subtly shaded) */}
                  <rect x="266" y="122" width="44" height="54" rx="9" fill="#131a16" stroke="#222c26" strokeWidth="1" />
                  <rect x="275" y="114" width="26" height="12" rx="5" fill="#161f1a" />

                  {/* Driver seat (left side) */}
                  <rect
                    x="146"
                    y="116"
                    width="56"
                    height="62"
                    rx="11"
                    fill="#1d2721"
                    stroke="#313f37"
                    strokeWidth="1.2"
                  />
                  <rect x="158" y="106" width="32" height="14" rx="6" fill="#222e27" stroke="#313f37" strokeWidth="1" />

                  {/* Seated driver inside cab in thoughtful hand-on-chin pose */}
                  <g transform="translate(174, 128)">
                    {/* Shoulders & jacket */}
                    <path
                      d="M -22 46 C -22 28 -14 20 0 20 C 14 20 22 28 22 46 Z"
                      fill="#1a241f"
                    />
                    {/* Emerald vest accents */}
                    <rect x="-12" y="23" width="3.5" height="23" rx="1.5" fill="#4ade80" fillOpacity="0.85" />
                    <rect x="8.5" y="23" width="3.5" height="23" rx="1.5" fill="#4ade80" fillOpacity="0.85" />
                    {/* Thoughtful bent arm resting toward chin */}
                    <path
                      d="M 13 33 L 20 42 L 6 19"
                      stroke="#2a3830"
                      strokeWidth="6.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle cx="5.5" cy="17" r="3.6" fill="#c29b80" />
                    {/* Neck & contoured head */}
                    <rect x="-4" y="12" width="8" height="9" rx="3" fill="#a88268" />
                    <circle cx="0" cy="5" r="11" fill="#c29b80" />
                    {/* Driver cap with visor */}
                    <path d="M -12 2 C -12 -8 12 -8 12 2 Z" fill="#111613" />
                    <path d="M -13 1 C -6 4 6 4 13 1 L 12 4 C 5 6 -5 6 -12 4 Z" fill="#1c2520" />
                    <rect x="-2.5" y="-4.5" width="5" height="2.4" rx="1" fill="#27d968" />
                  </g>

                  {/* Realistic steering wheel rim & column */}
                  <ellipse
                    cx="174"
                    cy="168"
                    rx="23"
                    ry="10"
                    fill="none"
                    stroke="#75837b"
                    strokeWidth="3.2"
                  />
                  <line x1="154" y1="168" x2="194" y2="168" stroke="#535f58" strokeWidth="2.4" />
                  <line x1="174" y1="168" x2="174" y2="184" stroke="#47524c" strokeWidth="4" />

                  {/* Center windshield pillar, wipers & curved glass reflections */}
                  <line x1="230" y1="99" x2="230" y2="189" stroke="#1f2823" strokeWidth="4" />
                  <line x1="136" y1="188" x2="190" y2="166" stroke="#2c3731" strokeWidth="2.4" strokeLinecap="round" />
                  <line x1="246" y1="188" x2="300" y2="166" stroke="#2c3731" strokeWidth="2.4" strokeLinecap="round" />
                  <polygon points="122,100 166,100 122,158" fill="#ffffff" fillOpacity="0.035" />
                  <polygon points="236,100 272,100 236,148" fill="#ffffff" fillOpacity="0.025" />

                  {/* Sculpted hood lines, chrome grille & recessed headlights */}
                  <path d="M 156 192 L 172 242 M 304 192 L 288 242" stroke="#29342e" strokeWidth="1.5" />
                  <rect x="176" y="200" width="108" height="36" rx="5" fill="#101512" stroke="url(#pp-faq-chrome)" strokeWidth="1.6" />
                  {[207, 214, 221, 228].map((gy) => (
                    <line key={gy} x1="184" y1={gy} x2="276" y2={gy} stroke="#6c7871" strokeWidth="1.8" />
                  ))}
                  {/* Headlight housings */}
                  <rect x="114" y="204" width="34" height="16" rx="4" fill="#101512" stroke="#3c4942" strokeWidth="1.2" />
                  <rect x="118" y="208" width="26" height="8" rx="2.5" fill="#fff4d6" />
                  <rect x="312" y="204" width="34" height="16" rx="4" fill="#101512" stroke="#3c4942" strokeWidth="1.2" />
                  <rect x="316" y="208" width="26" height="8" rx="2.5" fill="#fff4d6" />

                  {/* Soft bottom fade into page background */}
                  <rect x="60" y="204" width="340" height="68" fill="url(#pp-faq-bottom-fade)" />

                  {/* Clean thought-bubble dots rising into clear space above roof to glowing "?" */}
                  <circle cx="192" cy="74" r="3" fill="#15201a" stroke="#00E676" strokeOpacity="0.55" strokeWidth="1.2" />
                  <circle cx="206" cy="56" r="4.8" fill="#15201a" stroke="#00E676" strokeOpacity="0.65" strokeWidth="1.2" />
                  <g transform="translate(248, 28)">
                    <rect
                      x="-32"
                      y="-22"
                      width="64"
                      height="44"
                      rx="18"
                      fill="#101814"
                      stroke="#00E676"
                      strokeOpacity="0.78"
                      strokeWidth="1.8"
                    />
                    <text
                      x="0"
                      y="9"
                      textAnchor="middle"
                      fill="#00E676"
                      fontSize="27"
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

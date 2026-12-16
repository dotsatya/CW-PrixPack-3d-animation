"use client";

import { motion, useReducedMotion } from "motion/react";

const RELAY_STAGES = [
  { id: "01", label: "Drop off" },
  { id: "02", label: "Driver pickup" },
  { id: "03", label: "On the road" },
  { id: "04", label: "Final handoff" },
] as const;

/**
 * Isometric 4-step truck-stop relay diagram for the "How it works" section.
 * Depicts package drop-off at Truck Stop A, driver acceptance, highway transit,
 * and final handoff at Truck Stop B along an active glowing corridor.
 */
export function HowItWorksGraphic() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="relative mx-auto mt-6 w-full max-w-[540px] sm:mt-8 lg:mx-0"
    >
      {/* Soft ambient emerald glow that blends into the section background */}
      <div className="pointer-events-none absolute -inset-4 bg-[radial-gradient(ellipse_at_50%_45%,rgba(39,217,104,0.10),transparent_68%)]" />

      <div className="relative">
        <svg
          viewBox="0 0 520 190"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-auto w-full select-none"
        >
          <defs>
            <linearGradient id="pp-route-line" x1="65" y1="95" x2="455" y2="95" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#27D968" stopOpacity="0.45" />
              <stop offset="50%" stopColor="#27D968" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#27D968" stopOpacity="0.55" />
            </linearGradient>
            <linearGradient id="pp-pad-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#16221B" />
              <stop offset="100%" stopColor="#0C120E" />
            </linearGradient>
            <linearGradient id="pp-box-top" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#D6A46D" />
              <stop offset="100%" stopColor="#B8834B" />
            </linearGradient>
            <filter id="pp-green-glow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Glowing S-curve highway route connecting all 4 stages */}
          <path
            d="M 72 98 C 118 68, 152 68, 198 96 C 244 124, 278 124, 326 96 C 374 68, 408 72, 448 96"
            stroke="#27D968"
            strokeOpacity="0.18"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M 72 98 C 118 68, 152 68, 198 96 C 244 124, 278 124, 326 96 C 374 68, 408 72, 448 96"
            stroke="url(#pp-route-line)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />

          {/* Animated pulse traveling along the relay corridor */}
          {!shouldReduceMotion && (
            <motion.path
              d="M 72 98 C 118 68, 152 68, 198 96 C 244 124, 278 124, 326 96 C 374 68, 408 72, 448 96"
              stroke="#6EE7A0"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="18 110"
              initial={{ strokeDashoffset: 128 }}
              animate={{ strokeDashoffset: 0 }}
              transition={{ duration: 3.2, repeat: Infinity, ease: "linear" }}
              filter="url(#pp-green-glow)"
            />
          )}

          {/* 01: Truck Stop A — Isometric pad + package + green pin */}
          <g transform="translate(72, 98)">
            <polygon
              points="0,-24 40,0 0,24 -40,0"
              fill="url(#pp-pad-fill)"
              stroke="#27D968"
              strokeOpacity="0.32"
              strokeWidth="1"
            />
            <polygon
              points="0,-17 28,0 0,17 -28,0"
              fill="#0E1712"
              stroke="#27D968"
              strokeOpacity="0.16"
              strokeWidth="0.8"
            />
            {/* Cardboard Package */}
            <g transform="translate(-11, -18)">
              <rect x="0" y="6" width="22" height="17" rx="2" fill="#B57E45" />
              <polygon points="0,6 11,1 22,6 11,11" fill="url(#pp-box-top)" />
              <rect x="9" y="6" width="4" height="8" fill="#E8C69A" opacity="0.85" />
            </g>
            {/* Map Pin */}
            <g transform="translate(0, -34)" filter="url(#pp-green-glow)">
              <path
                d="M0 14C0 14 8 6.5 8 1.5C8 -2.9 4.4 -6.5 0 -6.5C-4.4 -6.5 -8 -2.9 -8 1.5C-8 6.5 0 14 0 14Z"
                fill="#27D968"
              />
              <circle cx="0" cy="1.5" r="2.8" fill="#080C0A" />
            </g>
          </g>

          {/* 02: Driver Accepts — Isometric pad + sleek semi-truck + accept arrow */}
          <g transform="translate(198, 96)">
            <polygon
              points="0,-24 40,0 0,24 -40,0"
              fill="url(#pp-pad-fill)"
              stroke="#27D968"
              strokeOpacity="0.32"
              strokeWidth="1"
            />
            {/* Mini Semi-Truck */}
            <g transform="translate(-24, -19)">
              {/* Trailer */}
              <rect x="0" y="0" width="32" height="15" rx="2" fill="#E7ECE9" />
              <rect x="2" y="9" width="28" height="2.2" rx="1" fill="#27D968" />
              {/* Cab */}
              <path d="M33 4 H43 L47 9 V15 H33 Z" fill="#1C2620" stroke="#27D968" strokeOpacity="0.45" strokeWidth="0.8" />
              <rect x="37" y="6" width="6" height="3.5" rx="0.8" fill="#27D968" fillOpacity="0.7" />
              {/* Wheels */}
              <circle cx="7" cy="16" r="2.5" fill="#0B0F0D" stroke="#6F8076" strokeWidth="1" />
              <circle cx="14" cy="16" r="2.5" fill="#0B0F0D" stroke="#6F8076" strokeWidth="1" />
              <circle cx="40" cy="16" r="2.5" fill="#0B0F0D" stroke="#6F8076" strokeWidth="1" />
            </g>
            {/* Accept indicator arrow */}
            <path
              d="M-16 -28 H-4 M-8 -32 L-4 -28 L-8 -24"
              stroke="#27D968"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* 03: On the Road — Semi-truck cruising on highway curve */}
          <g transform="translate(326, 96)">
            <ellipse cx="0" cy="4" rx="34" ry="12" fill="#27D968" fillOpacity="0.08" />
            <g transform="translate(-24, -15)">
              <rect x="0" y="0" width="32" height="14" rx="2" fill="#DCE4DF" />
              <rect x="2" y="8.5" width="28" height="2" rx="1" fill="#27D968" />
              <path d="M33 3.5 H42 L46 8.5 V14 H33 Z" fill="#18221C" stroke="#27D968" strokeOpacity="0.5" strokeWidth="0.8" />
              <rect x="36.5" y="5.5" width="5.5" height="3" rx="0.8" fill="#27D968" fillOpacity="0.75" />
              {/* Headlight glow */}
              <polygon points="46,10 62,6 62,15 46,13" fill="#27D968" fillOpacity="0.22" />
              <circle cx="7" cy="15" r="2.3" fill="#0B0F0D" stroke="#6F8076" strokeWidth="1" />
              <circle cx="14" cy="15" r="2.3" fill="#0B0F0D" stroke="#6F8076" strokeWidth="1" />
              <circle cx="40" cy="15" r="2.3" fill="#0B0F0D" stroke="#6F8076" strokeWidth="1" />
            </g>
          </g>

          {/* 04: Stop B Handoff — Isometric pad + driver/receiver + package + check */}
          <g transform="translate(448, 96)">
            <polygon
              points="0,-24 40,0 0,24 -40,0"
              fill="url(#pp-pad-fill)"
              stroke="#27D968"
              strokeOpacity="0.38"
              strokeWidth="1"
            />
            <polygon
              points="0,-17 28,0 0,17 -28,0"
              fill="#0E1712"
              stroke="#27D968"
              strokeOpacity="0.2"
              strokeWidth="0.8"
            />
            {/* Receiver & Driver figures */}
            <circle cx="-13" cy="-16" r="3" fill="#5A6E63" />
            <rect x="-17" y="-12" width="8" height="11" rx="2.5" fill="#26332C" />
            <circle cx="13" cy="-16" r="3" fill="#89A696" />
            <rect x="9" y="-12" width="8" height="11" rx="2.5" fill="#1F2E26" />
            {/* Package between them */}
            <rect x="-5.5" y="-12" width="11" height="10" rx="1.5" fill="#C48D52" />
            <rect x="-1.5" y="-12" width="3" height="5" fill="#E8C69A" />
            {/* Verified check badge */}
            <g transform="translate(0, -28)" filter="url(#pp-green-glow)">
              <circle cx="0" cy="0" r="6.5" fill="#27D968" />
              <path
                d="M-2.8 0.2 L-0.8 2.2 L3.2 -2"
                stroke="#080C0A"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          </g>

          {/* Stage number pills & labels */}
          {RELAY_STAGES.map((stage, index) => {
            const xPositions = [72, 198, 326, 448];
            const x = xPositions[index];
            return (
              <g key={stage.id} transform={`translate(${x}, 148)`}>
                <rect
                  x="-16"
                  y="-10"
                  width="32"
                  height="16"
                  rx="4"
                  fill="#0D1912"
                  stroke="#27D968"
                  strokeOpacity="0.38"
                  strokeWidth="0.9"
                />
                <text
                  x="0"
                  y="1.5"
                  textAnchor="middle"
                  fill="#27D968"
                  fontSize="9"
                  fontFamily="var(--font-mono), monospace"
                  fontWeight="600"
                >
                  {stage.id}
                </text>
                <text
                  x="0"
                  y="21"
                  textAnchor="middle"
                  fill="#DCE3DE"
                  fontSize="10.5"
                  fontFamily="var(--font-display), sans-serif"
                  fontWeight="600"
                >
                  {stage.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

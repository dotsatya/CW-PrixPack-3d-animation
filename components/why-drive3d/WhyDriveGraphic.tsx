"use client";

import { motion, useReducedMotion } from "motion/react";

/**
 * Side-profile semi-truck & driver package handoff illustration for the
 * "Why drive with PrixPack" section.
 */
export function WhyDriveGraphic() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="relative mx-auto mt-6 w-full max-w-[540px] sm:mt-8 lg:mx-0"
    >
      {/* Soft ambient emerald glow that blends into the section background */}
      <div className="pointer-events-none absolute -inset-4 bg-[radial-gradient(ellipse_at_48%_45%,rgba(39,217,104,0.09),transparent_68%)]" />

      <div className="relative">
        <svg
          viewBox="0 0 520 210"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-auto w-full select-none"
        >
          <defs>
            <linearGradient id="pp-trailer-body" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1B231E" />
              <stop offset="55%" stopColor="#121814" />
              <stop offset="100%" stopColor="#0C110E" />
            </linearGradient>
            <linearGradient id="pp-cab-body" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#202A24" />
              <stop offset="100%" stopColor="#0E1410" />
            </linearGradient>
            <linearGradient id="pp-headlight-cone" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.32" />
              <stop offset="50%" stopColor="#27D968" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#27D968" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="pp-road-surface" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#0C120E" stopOpacity="0" />
              <stop offset="18%" stopColor="#0C120E" stopOpacity="0.65" />
              <stop offset="82%" stopColor="#0C120E" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#0C120E" stopOpacity="0" />
            </linearGradient>
            <linearGradient
              id="pp-horizon-fade"
              x1="0"
              y1="0"
              x2="520"
              y2="0"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#27D968" stopOpacity="0" />
              <stop offset="16%" stopColor="#27D968" stopOpacity="0.48" />
              <stop offset="84%" stopColor="#27D968" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#27D968" stopOpacity="0" />
            </linearGradient>
            <linearGradient
              id="pp-road-dash-fade"
              x1="0"
              y1="0"
              x2="520"
              y2="0"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#DCE4DF" stopOpacity="0" />
              <stop offset="16%" stopColor="#DCE4DF" stopOpacity="0.52" />
              <stop offset="84%" stopColor="#DCE4DF" stopOpacity="0.52" />
              <stop offset="100%" stopColor="#DCE4DF" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="pp-driver-aura" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#27D968" stopOpacity="0.24" />
              <stop offset="50%" stopColor="#27D968" stopOpacity="0.09" />
              <stop offset="100%" stopColor="#27D968" stopOpacity="0" />
            </radialGradient>
            <filter
              id="pp-truck-glow"
              x="-20%"
              y="-20%"
              width="140%"
              height="140%"
            >
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle horizon & highway asphalt fading seamlessly into background */}
          <rect
            x="0"
            y="152"
            width="520"
            height="44"
            fill="url(#pp-road-surface)"
          />
          {/* Solid road line directly under the truck & wheels */}
          <line
            x1="0"
            y1="159"
            x2="520"
            y2="159"
            stroke="url(#pp-horizon-fade)"
            strokeWidth="1.4"
          />

          {/* Dashed highway line (- - - -) animated right-to-left */}
          {shouldReduceMotion ? (
            <line
              x1="12"
              y1="176"
              x2="508"
              y2="176"
              stroke="url(#pp-road-dash-fade)"
              strokeWidth="2.2"
              strokeDasharray="16 14"
              strokeLinecap="round"
            />
          ) : (
            <motion.line
              x1="12"
              y1="176"
              x2="508"
              y2="176"
              stroke="url(#pp-road-dash-fade)"
              strokeWidth="2.2"
              strokeDasharray="16 14"
              strokeLinecap="round"
              initial={{ strokeDashoffset: 0 }}
              animate={{ strokeDashoffset: 30 }}
              transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
            />
          )}

          {/* Ground shadow under truck */}
          <ellipse
            cx="252"
            cy="156"
            rx="205"
            ry="9"
            fill="#030504"
            opacity="0.85"
          />

          {/* 53ft Semi-Trailer */}
          <g>
            {/* Outer trailer shell */}
            <rect
              x="44"
              y="34"
              width="292"
              height="100"
              rx="4"
              fill="url(#pp-trailer-body)"
              stroke="#FFFFFF"
              strokeOpacity="0.14"
              strokeWidth="1.2"
            />
            {/* Top roof highlight */}
            <line
              x1="48"
              y1="35.5"
              x2="332"
              y2="35.5"
              stroke="#27D968"
              strokeOpacity="0.25"
              strokeWidth="1"
            />
            {/* Vertical trailer panel seams */}
            <line
              x1="102"
              y1="36"
              x2="102"
              y2="132"
              stroke="#FFFFFF"
              strokeOpacity="0.06"
              strokeWidth="1"
            />
            <line
              x1="160"
              y1="36"
              x2="160"
              y2="132"
              stroke="#FFFFFF"
              strokeOpacity="0.06"
              strokeWidth="1"
            />
            <line
              x1="218"
              y1="36"
              x2="218"
              y2="132"
              stroke="#FFFFFF"
              strokeOpacity="0.06"
              strokeWidth="1"
            />
            <line
              x1="276"
              y1="36"
              x2="276"
              y2="132"
              stroke="#FFFFFF"
              strokeOpacity="0.06"
              strokeWidth="1"
            />

            {/* Signature PrixPack emerald stripe */}
            <rect
              x="45"
              y="95"
              width="290"
              height="4.5"
              fill="#27D968"
              filter="url(#pp-truck-glow)"
            />

            {/* Lower chassis rail & under-trailer bay frame */}
            <rect
              x="52"
              y="134"
              width="282"
              height="7"
              rx="1.5"
              fill="#18201B"
            />
            {/* Side marker lights */}
            <rect x="64" y="136" width="5" height="2" rx="1" fill="#F59E0B" />
            <rect x="190" y="136" width="5" height="2" rx="1" fill="#F59E0B" />
            <rect x="316" y="136" width="5" height="2" rx="1" fill="#F59E0B" />
          </g>

          {/* Fifth-wheel connector */}
          <rect
            x="336"
            y="124"
            width="22"
            height="10"
            rx="2"
            fill="#141B17"
            stroke="#2D3B33"
            strokeWidth="1"
          />

          {/* Sleeper Tractor Cab (facing right) */}
          <g>
            {/* Main sleeper & cab body */}
            <path
              d="M348 44 H396 C400 44 403 46 405 50 L417 82 L446 90 C451 91.5 454 96 454 101 V134 H348 Z"
              fill="url(#pp-cab-body)"
              stroke="#FFFFFF"
              strokeOpacity="0.16"
              strokeWidth="1.2"
            />
            {/* Windshield & side window */}
            <path
              d="M392 52 H401 L411 79 H392 Z"
              fill="#0B130F"
              stroke="#27D968"
              strokeOpacity="0.35"
              strokeWidth="1"
            />
            <rect
              x="362"
              y="54"
              width="20"
              height="16"
              rx="2.5"
              fill="#0B130F"
              stroke="#FFFFFF"
              strokeOpacity="0.14"
              strokeWidth="1"
            />
            {/* Emerald cab accent stripe */}
            <rect
              x="350"
              y="103"
              width="58"
              height="3.5"
              rx="1.5"
              fill="#27D968"
              filter="url(#pp-truck-glow)"
            />
            {/* Front grille */}
            <rect
              x="444"
              y="102"
              width="8"
              height="24"
              rx="2"
              fill="#111714"
              stroke="#47594F"
              strokeWidth="0.9"
            />
            {/* Front bumper */}
            <rect x="442" y="128" width="16" height="8" rx="2" fill="#28342D" />
            {/* Exhaust stack */}
            <rect x="343" y="28" width="4" height="72" rx="2" fill="#2A362F" />
            {/* Headlight & beam */}
            <circle
              cx="451"
              cy="117"
              r="3"
              fill="#FEF08A"
              filter="url(#pp-truck-glow)"
            />
            <polygon
              points="454,114 516,96 516,142 454,121"
              fill="url(#pp-headlight-cone)"
            />
          </g>

          {/* Truck Wheels (Tandem Trailer + Drive + Steer) */}
          {[82, 114, 366, 398, 434].map((cx) => (
            <g key={cx} transform={`translate(${cx}, 145)`}>
              <circle
                cx="0"
                cy="0"
                r="13"
                fill="#090C0A"
                stroke="#36443C"
                strokeWidth="1.5"
              />
              <circle
                cx="0"
                cy="0"
                r="7"
                fill="#1B241F"
                stroke="#74887D"
                strokeWidth="1.3"
              />
              <circle cx="0" cy="0" r="2.2" fill="#27D968" fillOpacity="0.7" />
            </g>
          ))}

          {/* Driver standing beside trailer holding cardboard package */}
          <g transform="translate(232, 86)">
            {/* Soft radial emerald glow behind driver */}
            <circle cx="14" cy="38" r="42" fill="url(#pp-driver-aura)" />
            {/* Legs */}
            <rect
              x="7"
              y="46"
              width="5.5"
              height="25"
              rx="2.5"
              fill="#19231E"
            />
            <rect
              x="15.5"
              y="46"
              width="5.5"
              height="25"
              rx="2.5"
              fill="#19231E"
            />
            {/* Torso / Hi-vis dark jacket */}
            <rect
              x="4"
              y="19"
              width="20"
              height="29"
              rx="5"
              fill="#1F2E26"
              stroke="#27D968"
              strokeOpacity="0.45"
              strokeWidth="1"
            />
            {/* Safety vest green stripe */}
            <rect
              x="6"
              y="21"
              width="3"
              height="22"
              rx="1"
              fill="#27D968"
              fillOpacity="0.75"
            />
            <rect
              x="19"
              y="21"
              width="3"
              height="22"
              rx="1"
              fill="#27D968"
              fillOpacity="0.75"
            />
            {/* Head & cap */}
            <circle cx="14" cy="10" r="6.2" fill="#D5A888" />
            <path
              d="M7.5 8.5 C7.5 4 10.5 2 14 2 C17.5 2 20.5 4 20.5 8.5 Z"
              fill="#27D968"
            />
            <rect x="14" y="7" width="9" height="2.2" rx="1" fill="#15803D" />

            {/* Cardboard Package held by driver */}
            <motion.g
              animate={shouldReduceMotion ? undefined : { y: [0, -1.5, 0] }}
              transition={
                shouldReduceMotion
                  ? undefined
                  : { duration: 2.8, repeat: Infinity, ease: "easeInOut" }
              }
            >
              <rect
                x="1"
                y="26"
                width="26"
                height="20"
                rx="2.5"
                fill="#C78F54"
                stroke="#E8C69A"
                strokeOpacity="0.45"
                strokeWidth="0.9"
              />
              <rect
                x="11.5"
                y="26"
                width="5"
                height="8"
                fill="#E9C79B"
                opacity="0.9"
              />
              <line
                x1="1"
                y1="35"
                x2="27"
                y2="35"
                stroke="#9F6D38"
                strokeWidth="0.9"
              />
            </motion.g>
          </g>
        </svg>
      </div>
    </div>
  );
}

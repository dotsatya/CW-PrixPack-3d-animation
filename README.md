# PrixPack — Prelaunch Web Experience

Scroll-driven 3D highway logistics experience and prelaunch landing page for **PrixPack** (*By PrixTrip*), built with Next.js, React Three Fiber, Three.js, GSAP ScrollTrigger, Motion, and Tailwind CSS.

## Tech Stack

- **Framework:** Next.js `16.5.1` (App Router, Turbopack, React `19.3.1`)
- **3D & Scroll Animation:** `@react-three/fiber`, `@react-three/drei`, `three`, `gsap` (`ScrollTrigger`), `motion`
- **UI & Styling:** Tailwind CSS v4, `shadcn` / `@base-ui/react`, `pulsoicon-react`
- **Typography:** `Bricolage Grotesque` (headings) and `Public Sans` (body & UI labels)

## Key Features

- **Scroll-Driven 3D Truck Journey (`components/HowItWorksJourney.tsx` & `components/journey3d/`):**
  - Sticky full-viewport 3D corridor driven by native document scroll via GSAP `ScrollTrigger`.
  - Procedural Class-8 articulated semi-truck (`SemiTruckModel.tsx`) with permanent **PrixPack** trailer branding, animated belly parcel bay door, and dynamic brake/headlight lighting.
  - Procedural night highway environment (`HighwayEnvironment.tsx` & `proceduralTextures.ts`) featuring an atmospheric sky dome, `FogExp2` distance mist, multi-tiered pine foliage, slate rock formations, galvanized steel guardrails, cantilevered streetlamps with halos and ground pools, and Truck Stops A & B.
  - Responsive camera framing for desktop, tablet, and portrait mobile (`journeyPath.ts`), plus automatic static fallback for `prefers-reduced-motion` or WebGL failure.
- **Content Sections:**
  - **How it works (`components/HowItWorksSection.tsx`):** 4-stage connected SVG journey illustration paired with numbered steps.
  - **Why drive with PrixPack (`components/WhyDriveSection.tsx`):** Driver value proposition with a custom static truck & driver illustration.
  - **What's coming (`components/WhatsComingSection.tsx`):** 4-phase launch roadmap SVG and prelaunch milestones.
  - **FAQ (`components/FaqSection.tsx`):** Expandable accordion with draft prelaunch questions.
  - **Driver List Route (`app/driver-list/page.tsx`):** Prelaunch driver onboarding destination.

## Project Structure

```text
app/
  layout.tsx            # Fonts (Bricolage Grotesque & Public Sans), metadata, viewport
  page.tsx              # Main landing page
  globals.css           # Theme tokens, scroll-cue keyframes, reduced-motion rules
  driver-list/page.tsx  # Driver onboarding route
components/
  Navbar.tsx
  HowItWorksJourney.tsx # ScrollTrigger + 3D canvas + HUD overlays
  HowItWorksSection.tsx
  WhyDriveSection.tsx
  WhatsComingSection.tsx
  FaqSection.tsx
  Footer.tsx
  journey3d/
    JourneySceneCanvas.tsx
    HighwayEnvironment.tsx
    SemiTruckModel.tsx
    DeliveryPackage.tsx
    journeyPath.ts
    proceduralTextures.ts
lib/
  prixpack-config.ts
  utils.ts
```

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Scripts

- `npm run dev` — Start the Next.js development server
- `npm run build` — Build the production bundle and run TypeScript checks
- `npm run start` — Start the production server
- `npm run lint` — Run ESLint

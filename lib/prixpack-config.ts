/**
 * PrixPack Prelaunch Configuration
 *
 * Centralizes navigation links, brand metadata, and the configurable driver
 * onboarding destination so updating to the final PrixTrip onboarding URL or
 * embedded form flow requires a single change.
 */

const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : undefined);

export const SITE_URL = new URL(rawSiteUrl || "http://localhost:3000").origin;

export const SITE_METADATA = {
  name: "PrixPack",
  parentBrand: "PrixTrip",
  tagline: "From anytime to anyplace",
  description:
    "Rush and after-hours package movement via truck drivers with truck-stop handoffs. From the team behind PrixTrip, the free trucker app. Coming soon.",
  ogImagePath: "/images/highway-night.jpg",
  ogImageWidth: 1344,
  ogImageHeight: 756,
  ogImageAlt: "Night highway freight corridor between truck stops",
} as const;

export interface DriverOnboardingDestination {
  /** Target URL or internal Next.js route for "Join the driver list" CTAs. */
  href: string;
  /** Set to `true` when pointing to an external PrixTrip domain URL. */
  isExternal: boolean;
  /** Default CTA button copy. */
  label: string;
  /** Prelaunch status note displayed on the fallback onboarding route. */
  statusNote: string;
}

/**
 * TODO (Client Confirmation — Driver Onboarding URL / Flow):
 * Replace `href` and set `isExternal: true` once the exact PrixTrip driver
 * onboarding URL (e.g. "https://prixtrip.com/drivers/join") is confirmed,
 * OR mount the finalized onboarding form directly at `/app/join-driver-list/page.tsx`.
 */
export const DRIVER_ONBOARDING_DESTINATION: DriverOnboardingDestination = {
  href: "/join-driver-list",
  isExternal: false,
  label: "Join the driver list",
  statusNote:
    "Prelaunch driver onboarding form — ready to connect to the PrixTrip database table.",
};

export const NAV_LINKS = [
  { label: "How it works", href: "/#how-it-works" },
  { label: "Why drive", href: "/#why-drive" },
  { label: "What's coming", href: "/#whats-coming" },
  { label: "FAQ", href: "/#faq" },
] as const;

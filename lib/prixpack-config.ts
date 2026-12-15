/**
 * PrixPack Prelaunch Configuration
 *
 * Centralizes navigation links, brand metadata, and the configurable driver
 * onboarding destination so updating to the final PrixTrip onboarding URL or
 * embedded form flow requires a single change.
 */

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
 * OR mount the finalized onboarding form directly at `/app/driver-list/page.tsx`.
 */
export const DRIVER_ONBOARDING_DESTINATION: DriverOnboardingDestination = {
  href: "/driver-list",
  isExternal: false,
  label: "Join the driver list",
  statusNote:
    "Prelaunch placeholder route — ready to connect to the finalized PrixTrip driver onboarding URL or form flow.",
};

export const NAV_LINKS = [
  { label: "How it works", href: "#how-it-works" },
  { label: "Why drive", href: "#why-drive" },
  { label: "What's coming", href: "#whats-coming" },
  { label: "FAQ", href: "#faq" },
] as const;

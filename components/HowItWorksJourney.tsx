"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  CirclePlay,
  Moon,
  ShieldCheck,
  Truck,
  Users,
  Zap,
} from "pulsoicon-react";
import { BrandMark } from "@/components/BrandMark";
import { DriverOnboardingLink } from "@/components/DriverOnboardingLink";
import {
  JOURNEY_STAGES,
  type JourneyStageId,
  getJourneyStageIndex,
} from "@/components/journey3d/journeyPath";
import highwayNightPhoto from "@/public/images/highway-night.jpg";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const LazyJourneySceneCanvas = dynamic(
  () =>
    import("@/components/journey3d/JourneySceneCanvas").then(
      (mod) => mod.JourneySceneCanvas,
    ),
  { ssr: false },
);

const HERO_PILLARS = [
  {
    title: "Fast & Flexible",
    subtitle: "After-hours & rush dispatch",
    Icon: Zap,
  },
  {
    title: "Truck-Stop Network",
    subtitle: "Drivers already on the move",
    Icon: Truck,
  },
  {
    title: "Reliable & Secure",
    subtitle: "Direct verified handoffs",
    Icon: ShieldCheck,
  },
  {
    title: "Built for Both Sides",
    subtitle: "For shippers and drivers",
    Icon: Users,
  },
] as const;

/**
 * Scroll-driven 3D Truck Journey (`#how-it-works`).
 * Uses native document scrolling over a 420vh sticky runway with GSAP ScrollTrigger
 * (no scroll-jacking), lazy WebGL mounting, viewport pause, mobile simplification,
 * and automatic static fallback for `prefers-reduced-motion` or WebGL failure.
 */
export function HowItWorksJourney() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const hudOverlayRef = useRef<HTMLDivElement>(null);
  const heroOverlayRef = useRef<HTMLDivElement>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const progressRef = useRef(0);

  const [isVisible, setIsVisible] = useState(true);
  const [isSceneReady, setIsSceneReady] = useState(false);
  const [activeStage, setActiveStage] = useState<JourneyStageId>(0);
  const [hasScrolled, setHasScrolled] = useState(false);
  const [heroRevealed, setHeroRevealed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isPhone, setIsPhone] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [statusOverride, setStatusOverride] = useState<boolean | null>(null);
  const isStatusExpanded = statusOverride ?? !isPhone;

  // Detect mobile/phone viewport & prefers-reduced-motion cleanly on client
  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 767px)");
    const phoneQuery = window.matchMedia("(max-width: 639px)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const syncPreferences = () => {
      setIsMobile(mobileQuery.matches);
      setIsPhone(phoneQuery.matches);
      setReduceMotion(motionQuery.matches);
    };

    syncPreferences();
    mobileQuery.addEventListener("change", syncPreferences);
    phoneQuery.addEventListener("change", syncPreferences);
    motionQuery.addEventListener("change", syncPreferences);

    return () => {
      mobileQuery.removeEventListener("change", syncPreferences);
      phoneQuery.removeEventListener("change", syncPreferences);
      motionQuery.removeEventListener("change", syncPreferences);
    };
  }, []);

  // Pause R3F render loop cleanly when scrolled below the hero/journey section
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const activeObserver = new IntersectionObserver(
      (entries) => {
        setIsVisible(entries.some((entry) => entry.isIntersecting));
      },
      { threshold: 0.01 },
    );

    activeObserver.observe(section);

    return () => {
      activeObserver.disconnect();
    };
  }, []);

  // Safety timeout so loader always clears cleanly if WebGL readiness callback is delayed
  useEffect(() => {
    if (isSceneReady || reduceMotion || webglFailed) return;
    const timer = window.setTimeout(() => setIsSceneReady(true), 4000);
    return () => window.clearTimeout(timer);
  }, [isSceneReady, reduceMotion, webglFailed]);

  // Drive scroll progress smoothly via GSAP ScrollTrigger without hijacking native scroll
  useGSAP(
    () => {
      if (reduceMotion || webglFailed || !trackRef.current) return;

      const trigger = ScrollTrigger.create({
        trigger: trackRef.current,
        start: "top 64px",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          progressRef.current = p;

          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleX(${p})`;
          }

          const hudFade = 1 - Math.min(1, Math.max(0, (p - 0.86) / 0.045));
          if (hudOverlayRef.current) {
            hudOverlayRef.current.style.opacity = String(hudFade);
          }

          const heroReveal = Math.min(1, Math.max(0, (p - 0.895) / 0.055));
          if (heroOverlayRef.current) {
            heroOverlayRef.current.style.opacity = String(heroReveal);
            heroOverlayRef.current.style.transform = `translate3d(0, ${(1 - heroReveal) * 18}px, 0)`;
          }

          const scrolled = p > 0.012;
          setHasScrolled((prev) => (prev === scrolled ? prev : scrolled));

          const isHeroActive = p >= 0.9;
          setHeroRevealed((prev) =>
            prev === isHeroActive ? prev : isHeroActive,
          );

          const nextStage = getJourneyStageIndex(p);
          setActiveStage((prev) => (prev === nextStage ? prev : nextStage));
        },
      });
      scrollTriggerRef.current = trigger;

      return () => {
        scrollTriggerRef.current = null;
        trigger.kill();
      };
    },
    { scope: trackRef, dependencies: [reduceMotion, webglFailed] },
  );

  const jumpToStage = (stage: (typeof JOURNEY_STAGES)[number]) => {
    if (reduceMotion || webglFailed || !trackRef.current) {
      setActiveStage(stage.id);
      return;
    }
    const trigger = scrollTriggerRef.current;
    if (trigger) {
      const targetY =
        trigger.start + (trigger.end - trigger.start) * stage.scrollTarget;
      window.scrollTo({ top: targetY, behavior: "smooth" });
      return;
    }
    const rect = trackRef.current.getBoundingClientRect();
    const trackTop = window.scrollY + rect.top;
    const scrollable = Math.max(1, rect.height - (window.innerHeight - 64));
    const targetY = trackTop - 64 + scrollable * stage.scrollTarget;
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  const currentStage = JOURNEY_STAGES[activeStage];
  const useStaticFallback = reduceMotion || webglFailed;

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      aria-labelledby="hero-headline"
      className="relative scroll-mt-16 border-b border-border bg-background"
    >
      {useStaticFallback ? (
        /* Reduced-motion / non-WebGL static Hero + interactive stepper fallback */
        <div className="mx-auto max-w-[1440px] pt-10 pb-14 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-8 sm:pt-14 sm:pb-16 lg:px-12 lg:pb-24">
          <div className="mb-8 max-w-2xl space-y-4 sm:mb-10">
            <div className="inline-flex w-fit items-center gap-2.5 rounded-full border border-signal-bright/30 bg-surface-2/90 px-3.5 py-1.5">
              <span
                className="size-2 rounded-full bg-signal"
                aria-hidden="true"
              />
              <span className="text-xs font-medium text-foreground">
                Coming soon - not live yet
              </span>
            </div>
            <h1
              id="hero-headline"
              className="font-display text-[2.15rem] font-semibold leading-[1.05] tracking-[-0.03em] text-foreground sm:text-[3rem] lg:text-[3.5rem]"
            >
              From anytime{" "}
              <span className="block text-signal-bright">to anyplace.</span>
            </h1>
            <p className="max-w-[56ch] text-[0.9375rem] leading-[1.6] text-[#C5D0C9] sm:text-[1.0625rem]">
              Rush and after-hours packages moving through active highway
              freight—handed off directly with verified truck drivers at truck
              stops, so urgent shipments keep rolling after traditional parcel
              cutoffs close.
            </p>
            <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:items-center sm:gap-3">
              <DriverOnboardingLink
                variant="primary"
                className="min-h-[48px] w-full sm:w-auto"
              />
            </div>
          </div>
          <div className="overflow-hidden rounded-2xl border border-border bg-surface-1">
            <div className="relative aspect-[16/9] w-full sm:aspect-[21/9]">
              <Image
                src={highwayNightPhoto}
                alt="Night highway freight corridor between truck stops"
                fill
                sizes="100vw"
                className="object-cover object-[50%_62%] opacity-80"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#080A09] via-[#080A09]/35 to-transparent"
              />
              <div className="absolute inset-x-4 bottom-4 sm:inset-x-8 sm:bottom-8">
                <div className="max-w-xl rounded-xl border border-border bg-[#080A09]/90 p-5">
                  <div className="flex items-center gap-2.5">
                    {currentStage.isFinal ? (
                      <span className="flex size-6 items-center justify-center rounded-full bg-signal/15 text-signal">
                        <Check
                          animated={false}
                          className="size-3.5"
                          aria-hidden="true"
                        />
                      </span>
                    ) : null}
                    <p className="font-display text-lg font-semibold text-foreground sm:text-xl">
                      {currentStage.title}
                    </p>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {currentStage.description}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-px border-t border-border bg-border sm:grid-cols-5">
              {JOURNEY_STAGES.map((stage) => {
                const isSelected = stage.id === activeStage;
                const isCompleted = stage.id < activeStage;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => jumpToStage(stage)}
                    className={cn(
                      "pp-pressable flex min-h-[56px] flex-col items-start justify-center gap-1 bg-surface-1 px-4 py-3 text-left transition-colors",
                      isSelected ? "bg-surface-2" : "hover:bg-surface-2/60",
                    )}
                  >
                    <span
                      className={cn(
                        "font-mono text-[11px] uppercase",
                        isSelected || isCompleted
                          ? "text-signal"
                          : "text-muted-foreground",
                      )}
                    >
                      {isCompleted
                        ? "Completed"
                        : isSelected
                          ? "Current status"
                          : "Pending"}
                    </span>
                    <span className="line-clamp-1 text-xs font-medium text-foreground">
                      {stage.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* Scroll-driven sticky 3D Hero + Logistics Journey runway */
        <div ref={trackRef} className="relative h-[460vh] md:h-[560vh]">
          <div className="sticky top-16 h-[calc(100dvh-4rem)] w-full overflow-hidden bg-[#080A09]">
            {/* Eager-mounted Three.js / R3F Hero Scene with smooth fade-in arrival */}
            <div
              className={cn(
                "absolute inset-0 transition-[opacity,transform] duration-700 ease-out",
                isSceneReady
                  ? "scale-100 opacity-100"
                  : "scale-[1.015] opacity-0",
              )}
            >
              <LazyJourneySceneCanvas
                progressRef={progressRef}
                isActive={isVisible}
                isMobile={isMobile}
                onWebGLError={() => setWebglFailed(true)}
                onReady={() => setIsSceneReady(true)}
              />
            </div>

            {/* Animated PrixPack Loader Overlay while 3D scene & textures initialize */}
            <div
              aria-hidden={isSceneReady}
              className={cn(
                "pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#080A09] px-6 transition-opacity duration-500 ease-out",
                isSceneReady ? "opacity-0" : "opacity-100",
              )}
            >
              <div className="flex flex-col items-center gap-5">
                <BrandMark />

                <div className="flex flex-col items-center gap-2 text-center">
                  <div className="flex items-center gap-2 text-xs font-medium tracking-[0.08em] text-foreground uppercase">
                    <Truck
                      className="size-3.5 text-signal"
                      aria-hidden="true"
                    />
                    <span>Preparing 3D corridor</span>
                  </div>
                  <div className="h-0.5 w-48 overflow-hidden rounded-full bg-white/[0.08]">
                    <div className="pp-loader-sweep h-full w-20 rounded-full bg-gradient-to-r from-transparent via-signal to-transparent" />
                  </div>
                </div>
              </div>
            </div>

            {/* Top & bottom subtle readable edge scrims (does not block scroll) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#080A09]/85 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#080A09]/95 via-[#080A09]/55 to-transparent"
            />

            {/* Minimal Delivery Status & Route Overlay (arrives with 3D scene, fades at Hero reveal) */}
            <div
              ref={hudOverlayRef}
              aria-hidden={heroRevealed || !isSceneReady}
              className={cn(
                "pointer-events-none relative z-10 mx-auto flex h-full max-w-[1440px] flex-col justify-between pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] transition-opacity duration-500 sm:px-8 sm:pt-6 sm:pb-7 lg:px-12",
                heroRevealed || !isSceneReady
                  ? "invisible opacity-0"
                  : "visible opacity-100",
              )}
            >
              {/* Top Row: Collapsible Delivery Status Milestone Stepper */}
              <div className="flex items-start justify-between gap-3 sm:gap-4">
                <div
                  aria-hidden={!hasScrolled || heroRevealed}
                  className={cn(
                    "w-full max-w-[260px] overflow-hidden rounded-xl border border-border bg-[#080A09]/92 shadow-lg transition-[opacity,transform] duration-500 ease-out sm:max-w-[304px]",
                    !hasScrolled || heroRevealed
                      ? "pointer-events-none -translate-y-2 opacity-0"
                      : "pointer-events-auto translate-y-0 opacity-100",
                  )}
                >
                  <button
                    type="button"
                    aria-expanded={isStatusExpanded}
                    onClick={() => setStatusOverride(!isStatusExpanded)}
                    className="flex min-h-[44px] w-full items-center justify-between gap-3 px-3.5 py-2 text-left transition-colors hover:bg-white/[0.03] sm:px-4 sm:py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium tracking-wide text-muted-foreground">
                        Delivery Status
                      </p>
                      <p className="truncate font-display text-sm font-semibold text-signal sm:text-[15px]">
                        {currentStage.title}
                      </p>
                    </div>
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground">
                      {isStatusExpanded ? (
                        <ChevronUp
                          animated={false}
                          className="size-4"
                          aria-hidden="true"
                        />
                      ) : (
                        <ChevronDown
                          animated={false}
                          className="size-4"
                          aria-hidden="true"
                        />
                      )}
                    </span>
                  </button>

                  {isStatusExpanded ? (
                    <div
                      role="tablist"
                      aria-label="Delivery status milestones"
                      className="border-t border-border/80 bg-[#111512]/88 px-4 py-2.5"
                    >
                      {JOURNEY_STAGES.map((stage, index) => {
                        const isCompleted =
                          stage.id < activeStage ||
                          (stage.isFinal === true && activeStage === 4);
                        const isCurrent =
                          stage.id === activeStage && !stage.isFinal;
                        const isFinalActive =
                          stage.isFinal === true && activeStage === 4;
                        const isLast = index === JOURNEY_STAGES.length - 1;

                        const stateLabel = isFinalActive
                          ? "Current status"
                          : isCompleted
                            ? "Completed"
                            : isCurrent
                              ? "Current status"
                              : "Pending";

                        return (
                          <button
                            key={stage.id}
                            type="button"
                            role="tab"
                            aria-selected={stage.id === activeStage}
                            onClick={() => jumpToStage(stage)}
                            className="group relative flex w-full items-start gap-3 py-1.5 text-left focus-visible:outline-none"
                          >
                            {/* Milestone node + connecting rail */}
                            <div className="relative flex w-5 shrink-0 flex-col items-center pt-0.5">
                              {isCompleted ? (
                                <span className="relative z-10 flex size-[18px] items-center justify-center rounded-full border border-signal bg-signal/15 text-signal">
                                  <Check
                                    animated={false}
                                    className="size-2.5"
                                    aria-hidden="true"
                                  />
                                </span>
                              ) : isCurrent ? (
                                <span className="relative z-10 flex size-[18px] items-center justify-center rounded-full border border-signal bg-[#080A09]">
                                  <span className="size-2 rounded-full bg-signal" />
                                </span>
                              ) : (
                                <span className="relative z-10 size-[18px] rounded-full bg-white/[0.16]" />
                              )}

                              {!isLast ? (
                                <span
                                  aria-hidden="true"
                                  className={cn(
                                    "mt-1 h-5 w-px",
                                    isCompleted
                                      ? "bg-signal/45"
                                      : "bg-white/[0.12]",
                                  )}
                                />
                              ) : null}
                            </div>

                            {/* Milestone label + status */}
                            <div className="min-w-0 flex-1 pb-0.5">
                              <p
                                className={cn(
                                  "truncate text-[13px] leading-tight transition-colors",
                                  isCurrent || isFinalActive
                                    ? "font-semibold text-signal"
                                    : isCompleted
                                      ? "font-medium text-foreground group-hover:text-signal"
                                      : "font-medium text-muted-foreground group-hover:text-foreground/80",
                                )}
                              >
                                {stage.title}
                              </p>
                              <p
                                className={cn(
                                  "mt-0.5 text-[11px] leading-tight",
                                  isCurrent || isFinalActive
                                    ? "text-signal/90"
                                    : "text-muted-foreground/85",
                                )}
                              >
                                {stateLabel}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              </div>

              {/* Bottom area: 1st-frame centered headline + scroll animation, transitioning to route caption on scroll */}
              <div className="relative flex flex-col gap-3">
                {/* 1st-frame bottom-center headline + animated scroll cue (fades out once scrolling begins) */}
                <div
                  aria-hidden={hasScrolled || heroRevealed}
                  className={cn(
                    "pointer-events-none absolute inset-x-0 bottom-3 flex flex-col items-center gap-2.5 px-3 text-center transition-[opacity,transform] duration-500 ease-out sm:bottom-5 sm:gap-3",
                    hasScrolled || heroRevealed
                      ? "translate-y-2 opacity-0"
                      : "translate-y-0 opacity-100",
                  )}
                >
                  <p className="mb-2 font-display text-[1.375rem] font-semibold leading-tight tracking-[-0.03em] text-foreground drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)] sm:mb-4 sm:text-4xl lg:text-[2.65rem]">
                    From Anytime{" "}
                    <span className="text-signal-bright">To Any Place</span>
                  </p>

                  {/* Pure visual scroll-down animation with label above */}
                  <div
                    aria-hidden="true"
                    className="flex flex-col items-center gap-1"
                  >
                    <span className="mb-1 font-sans text-xs font-medium tracking-wide text-muted-foreground">
                      Scroll to follow the journey
                    </span>
                    <div className="flex flex-col items-center -space-y-2 text-signal-bright">
                      <ChevronDown
                        animated={false}
                        className="pp-scroll-chevron-1 size-4"
                      />
                      <ChevronDown
                        animated={false}
                        className="pp-scroll-chevron-2 size-4"
                      />
                    </div>
                  </div>
                </div>

                {/* Stage caption box (hidden on 1st frame, fades in once user scrolls) */}
                <div
                  aria-hidden={!hasScrolled || heroRevealed}
                  className={cn(
                    "max-w-xl rounded-lg border border-border/80 bg-[#080A09]/90 px-4 py-2.5 transition-[opacity,transform] duration-500 ease-out sm:px-5 sm:py-3",
                    !hasScrolled || heroRevealed
                      ? "pointer-events-none translate-y-2 opacity-0"
                      : "translate-y-0 opacity-100",
                  )}
                >
                  <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    <span className="font-medium text-foreground">
                      {currentStage.title}:
                    </span>{" "}
                    {currentStage.description}
                  </p>
                </div>

                {/* Hairline route progress bar (mutated directly by ScrollTrigger) */}
                <div
                  aria-hidden="true"
                  className="h-0.5 w-full overflow-hidden rounded-full bg-white/[0.08]"
                >
                  <div
                    ref={progressBarRef}
                    style={{
                      transform: "scaleX(0)",
                      transformOrigin: "left center",
                    }}
                    className="h-full w-full bg-signal"
                  />
                </div>
              </div>
            </div>

            {/* Final-moment Hero Text Reveal on the left while 3D truck rests on the right */}
            <div
              ref={heroOverlayRef}
              aria-hidden={!heroRevealed}
              style={{ opacity: 0, transform: "translate3d(0, 18px, 0)" }}
              className={cn(
                "absolute inset-0 z-20 flex items-end lg:items-center",
                heroRevealed ? "pointer-events-auto" : "pointer-events-none",
              )}
            >
              {/* Subtle obsidian gradient scrim behind left/bottom copy (keeps 3D truck luminous) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060807] via-[#060807]/88 via-48% to-transparent lg:bg-gradient-to-r lg:from-[#060807]/92 lg:via-[#060807]/68 lg:via-46% lg:to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none hidden absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#060807] via-[#060807]/70 to-transparent lg:block"
              />

              <div className="relative mx-auto flex w-full max-w-[1440px] flex-col gap-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:gap-6 sm:px-8 sm:pb-7 lg:gap-8 lg:px-12 lg:py-8">
                <div className="grid grid-cols-1 items-end gap-5 sm:grid-cols-12 sm:gap-6 lg:gap-10">
                  <div className="flex max-w-[540px] flex-col gap-2.5 sm:col-span-7 sm:gap-3.5 lg:col-span-6 lg:gap-5">
                    {/* Prelaunch status indicator */}
                    <div className="inline-flex w-fit items-center gap-2 rounded-full border border-signal-bright/30 bg-surface-2/90 px-3 py-1 backdrop-blur-sm sm:gap-2.5 sm:px-3.5 sm:py-1.5">
                      <span className="relative flex size-2" aria-hidden="true">
                        <span className="pp-live-ring absolute inline-flex size-full rounded-full bg-signal-bright" />
                        <span className="relative inline-flex size-2 rounded-full bg-signal" />
                      </span>
                      <span className="text-[11px] font-medium tracking-[0.01em] text-foreground sm:text-xs">
                        Coming soon - not live yet
                      </span>
                    </div>

                    {/* Approved hero headline */}
                    <h1
                      id="hero-headline"
                      className="font-display text-[1.85rem] font-semibold leading-[1.06] tracking-[-0.03em] text-balance text-foreground sm:text-[2.75rem] lg:text-[3.5rem]"
                    >
                      From anytime{" "}
                      <span className="block text-signal-bright">
                        to anyplace.
                      </span>
                    </h1>

                    {/* Mount point: inject client-supplied shipper qualification questions here once supplied */}

                    {/* Service explanation */}
                    <p className="max-w-[54ch] text-[0.875rem] leading-[1.52] text-[#C5D0C9] sm:text-[1rem] sm:leading-[1.6] lg:text-[1.0625rem]">
                      Rush and after-hours packages moving through active
                      highway freight—handed off directly with verified truck
                      drivers at truck stops, so urgent shipments keep rolling
                      after traditional parcel cutoffs close.
                    </p>

                    {/* Primary & Secondary CTAs */}
                    <div className="grid grid-cols-1 gap-2.5 pt-0.5 min-[430px]:grid-cols-2 sm:flex sm:flex-row sm:flex-wrap sm:items-center sm:gap-3 sm:pt-1">
                      <DriverOnboardingLink
                        variant="primary"
                        className="min-h-[44px] w-full text-[13px] sm:min-h-[48px] sm:w-auto sm:text-sm"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          window.scrollTo({ top: 0, behavior: "smooth" })
                        }
                        className="pp-pressable group inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 text-[13px] font-medium text-foreground backdrop-blur-sm active:bg-white/[0.09] hover:border-signal-bright/45 hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal-bright sm:min-h-[48px] sm:w-auto sm:px-6 sm:text-sm"
                      >
                        <CirclePlay
                          className="size-4 text-signal-bright transition-colors"
                          aria-hidden="true"
                        />
                        <span>See how it works</span>
                      </button>
                    </div>

                    {/* PrixTrip attribution */}
                    <div className="flex items-center gap-2 pt-0.5 text-xs text-muted-foreground sm:gap-2.5 sm:pt-1 sm:text-sm">
                      <span className="flex size-5 shrink-0 items-center justify-center rounded-md border border-white/10 bg-surface-2/80 text-signal-bright sm:size-6">
                        <Truck
                          className="size-3 sm:size-3.5"
                          aria-hidden="true"
                        />
                      </span>
                      <span>
                        From the team behind PrixTrip, the free trucker app.
                      </span>
                    </div>
                  </div>

                  {/* Right bottom-anchored frosted-glass after-7pm badge over night asphalt */}
                  <div className="hidden sm:col-span-5 sm:flex sm:justify-end lg:col-span-6">
                    <div className="pointer-events-none max-w-md select-none">
                      <div className="flex items-start gap-3 rounded-xl border border-white/15 bg-[#070B09]/76 px-4 py-3.5 backdrop-blur-md shadow-[0_14px_36px_-12px_rgba(0,0,0,0.85)]">
                        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-signal-bright/30 bg-signal/15 text-signal-bright">
                          <Moon
                            animated={false}
                            className="size-4"
                            aria-hidden="true"
                          />
                        </span>
                        <p className="font-display text-sm font-medium leading-snug tracking-[-0.01em] text-foreground sm:text-[0.9375rem]">
                          Handed off after 7pm?{" "}
                          <span className="text-signal-bright">
                            It can start moving that same night.
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Docked 4-column feature strip across bottom on tablet & desktop */}
                <div className="hidden overflow-hidden rounded-2xl border border-white/10 bg-[#0B100D]/88 backdrop-blur-md shadow-[0_24px_60px_-28px_rgba(0,0,0,0.9)] sm:block">
                  <ul className="grid grid-cols-2 gap-px bg-white/[0.08] lg:grid-cols-4">
                    {HERO_PILLARS.map(({ title, subtitle, Icon }) => (
                      <li
                        key={title}
                        data-icon-trigger=""
                        className="flex items-center gap-3 bg-[#0B100D] px-4 py-3.5 lg:gap-3.5 lg:px-6 lg:py-4"
                      >
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-signal-bright/20 bg-signal/10 text-signal-bright lg:size-10">
                          <Icon
                            className="size-4 lg:size-4.5"
                            aria-hidden="true"
                          />
                        </span>
                        <div className="min-w-0">
                          <p className="font-display text-sm font-semibold tracking-[-0.01em] text-foreground">
                            {title}
                          </p>
                          <p className="mt-0.5 text-xs leading-snug text-muted-foreground">
                            {subtitle}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

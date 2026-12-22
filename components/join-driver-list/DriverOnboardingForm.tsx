"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "pulsoicon-react";
import { cn } from "@/lib/utils";
import {
  buildOnboardingPayload,
  hasFieldErrors,
  INITIAL_ONBOARDING_STATE,
  validateProfilePhotoDimensions,
  validateProfilePhotoFile,
  validateProfileStep,
  validateRoutesStep,
  type DriverOnboardingPayload,
  type OnboardingFieldErrors,
  type OnboardingFormState,
} from "@/lib/driver-onboarding-validation";
import { ProfileFields } from "./ProfileFields";
import { RouteFields } from "./RouteFields";

interface DriverOnboardingFormProps {
  step?: "profile" | "routes";
  onStepChange?: (step: "profile" | "routes") => void;
}

export function DriverOnboardingForm({
  step: controlledStep,
  onStepChange,
}: DriverOnboardingFormProps = {}) {
  const [internalStep, setInternalStep] = useState<"profile" | "routes">(
    "profile",
  );
  const step = controlledStep ?? internalStep;
  const setStep = (next: "profile" | "routes") => {
    setInternalStep(next);
    onStepChange?.(next);
  };
  const [form, setForm] = useState<OnboardingFormState>(INITIAL_ONBOARDING_STATE);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<OnboardingFieldErrors>({});
  const [submittedPayload, setSubmittedPayload] =
    useState<DriverOnboardingPayload | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  function updateField<K extends keyof OnboardingFormState>(
    key: K,
    value: OnboardingFormState[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key] || (key === "driverType" && value !== "Other" && fieldErrors.driverTypeOther)) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        if (key === "driverType" && value !== "Other") delete next.driverTypeOther;
        return next;
      });
    }
  }

  function handlePhotoChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const typeError = validateProfilePhotoFile(file);
    if (typeError) {
      setPhotoError(typeError);
      e.target.value = "";
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      const dimensionError = validateProfilePhotoDimensions(
        img.naturalWidth,
        img.naturalHeight,
      );
      if (dimensionError) {
        URL.revokeObjectURL(objectUrl);
        setPhotoError(dimensionError);
        if (fileInputRef.current) fileInputRef.current.value = "";
        return;
      }
      if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
      setPhotoError(null);
      setPhotoFile(file);
      setPhotoPreviewUrl(objectUrl);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      setPhotoError("Could not read image file. Please try another JPG or PNG.");
    };
    img.src = objectUrl;
  }

  function clearPhoto() {
    if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    setPhotoFile(null);
    setPhotoPreviewUrl(null);
    setPhotoError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function scrollFormTop() {
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function goToRoutes() {
    const profileErrors = validateProfileStep(form);
    if (hasFieldErrors(profileErrors)) {
      setFieldErrors(profileErrors);
      return;
    }
    setFieldErrors({});
    setStep("routes");
    scrollFormTop();
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (step === "profile") {
      goToRoutes();
      return;
    }

    const profileErrors = validateProfileStep(form);
    if (hasFieldErrors(profileErrors)) {
      setStep("profile");
      setFieldErrors(profileErrors);
      scrollFormTop();
      return;
    }

    const routesErrors = validateRoutesStep(form);
    if (hasFieldErrors(routesErrors)) {
      setFieldErrors(routesErrors);
      return;
    }

    setFieldErrors({});
    setSubmittedPayload(buildOnboardingPayload(form, photoFile));
  }

  if (submittedPayload) {
    return (
      <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 flex flex-col items-center rounded-2xl border border-signal/35 bg-surface-1 px-5 py-10 text-center sm:px-8 sm:py-14 lg:p-16">
        <span className="flex size-12 items-center justify-center rounded-full bg-signal/15 text-signal sm:size-14">
          <CheckCircle2 className="size-6 sm:size-7" aria-hidden="true" />
        </span>
        <h2 className="mt-4 font-display text-xl font-semibold tracking-[-0.02em] text-foreground sm:text-2xl">
          Application submitted
        </h2>
        <p className="mt-2 max-w-[38ch] text-xs leading-relaxed text-muted-foreground sm:text-[0.9375rem]">
          Thanks for joining the PrixPack driver list. We&apos;ll keep you
          updated as routes open up.
        </p>

        <button
          type="button"
          onClick={() => {
            clearPhoto();
            setSubmittedPayload(null);
            setStep("profile");
            setForm(INITIAL_ONBOARDING_STATE);
          }}
          className="pp-pressable mt-6 inline-flex min-h-[38px] items-center justify-center rounded-full border border-white/15 bg-white/[0.04] px-5 text-xs font-medium text-foreground transition-colors hover:border-signal-bright/45 hover:bg-white/[0.08] sm:mt-7 sm:min-h-[48px] sm:px-6 sm:text-sm"
        >
          Submit another response
        </button>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      className="scroll-mt-20 space-y-5 rounded-2xl border border-border bg-surface-1 p-5 sm:space-y-7 sm:p-8 lg:p-10"
    >
      {/* 2-Phase Step Indicator */}
      <div
        aria-label="Onboarding steps"
        className="flex items-center justify-center gap-2.5 sm:gap-4"
      >
        <button
          type="button"
          onClick={() => {
            setFieldErrors({});
            setStep("profile");
          }}
          aria-label="Step 1: Personal details"
          aria-current={step === "profile" ? "step" : undefined}
          className={cn(
            "flex size-7 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold transition-colors sm:size-9 sm:text-sm",
            step === "profile"
              ? "border-signal bg-signal text-primary-foreground"
              : "border-signal/60 bg-signal/15 text-signal hover:bg-signal/25",
          )}
        >
          1
        </button>
        <div
          aria-hidden="true"
          className={cn(
            "h-px w-12 transition-colors sm:w-24",
            step === "routes" ? "bg-signal/70" : "bg-border",
          )}
        />
        <button
          type="button"
          onClick={() => {
            if (step === "profile") goToRoutes();
          }}
          aria-label="Step 2: Driving details"
          aria-current={step === "routes" ? "step" : undefined}
          className={cn(
            "flex size-7 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold transition-colors sm:size-9 sm:text-sm",
            step === "routes"
              ? "border-signal bg-signal text-primary-foreground"
              : "border-border bg-surface-2 text-muted-foreground hover:border-white/25 hover:text-foreground",
          )}
        >
          2
        </button>
      </div>

      <div
        key={step}
        className="animate-in fade-in slide-in-from-bottom-1 duration-250"
      >
        <ProfileFields
          form={form}
          fieldErrors={fieldErrors}
          updateField={updateField}
          photoPreviewUrl={photoPreviewUrl}
          photoError={photoError}
          fileInputRef={fileInputRef}
          onPhotoChange={handlePhotoChange}
          onClearPhoto={clearPhoto}
          hidden={step !== "profile"}
        />

        <RouteFields
          form={form}
          fieldErrors={fieldErrors}
          updateField={updateField}
          hidden={step !== "routes"}
        />
      </div>

      {/* Footer Actions */}
      <div
        className={cn(
          "flex items-center gap-2.5 border-t border-border pt-3.5 sm:gap-3 sm:pt-6",
          step === "routes" ? "justify-between" : "justify-end",
        )}
      >
        {step === "routes" ? (
          <button
            type="button"
            onClick={() => {
              setFieldErrors({});
              setStep("profile");
              scrollFormTop();
            }}
            className="pp-pressable inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 text-xs font-medium text-foreground transition-colors hover:border-signal-bright/45 hover:bg-white/[0.08] sm:min-h-[48px] sm:gap-2 sm:px-6 sm:text-sm"
          >
            <ArrowLeft className="size-3.5 shrink-0 sm:size-4" aria-hidden="true" />
            <span>Back</span>
          </button>
        ) : null}

        {step === "profile" ? (
          <button
            type="button"
            onClick={goToRoutes}
            className="pp-pressable inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-full bg-signal px-4 text-xs font-semibold whitespace-nowrap text-primary-foreground shadow-[0_10px_24px_-10px_rgba(34,197,94,0.55)] transition-colors hover:bg-signal-bright sm:min-h-[48px] sm:gap-2 sm:px-7 sm:text-[0.9375rem]"
          >
            <span>Save &amp; continue</span>
            <ArrowRight className="size-3.5 shrink-0 sm:size-4" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="submit"
            className="pp-pressable inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-full bg-signal px-4 text-xs font-semibold whitespace-nowrap text-primary-foreground shadow-[0_10px_24px_-10px_rgba(34,197,94,0.55)] transition-colors hover:bg-signal-bright sm:min-h-[48px] sm:gap-2 sm:px-7 sm:text-[0.9375rem]"
          >
            <span>Submit application</span>
            <ArrowRight className="size-3.5 shrink-0 sm:size-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </form>
  );
}

"use client";

import type { ChangeEvent, RefObject } from "react";
import { Camera, ShieldCheck, X } from "pulsoicon-react";
import { cn } from "@/lib/utils";
import {
  GENDERS,
  type OnboardingFieldErrors,
  type OnboardingFormState,
} from "@/lib/driver-onboarding-validation";
import {
  ERROR_TEXT_CLASS,
  INPUT_CLASS,
  INPUT_ERROR_CLASS,
  LABEL_CLASS,
} from "./formStyles";

interface ProfileFieldsProps {
  form: OnboardingFormState;
  fieldErrors: OnboardingFieldErrors;
  updateField: <K extends keyof OnboardingFormState>(
    key: K,
    value: OnboardingFormState[K],
  ) => void;
  photoPreviewUrl: string | null;
  photoError: string | null;
  fileInputRef: RefObject<HTMLInputElement | null>;
  onPhotoChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onClearPhoto: () => void;
  hidden: boolean;
}

export function ProfileFields({
  form,
  fieldErrors,
  updateField,
  photoPreviewUrl,
  photoError,
  fileInputRef,
  onPhotoChange,
  onClearPhoto,
  hidden,
}: ProfileFieldsProps) {
  return (
    <fieldset className={cn("space-y-4 sm:space-y-5", hidden && "hidden")}>
      <div className="flex items-center gap-2 border-b border-border pb-3 sm:pb-4">
        <ShieldCheck
          className="size-4 text-signal sm:size-5"
          aria-hidden="true"
        />
        <legend className="font-display text-[0.9375rem] font-semibold tracking-[-0.015em] text-foreground sm:text-xl">
          Personal details
        </legend>
      </div>

      {/* Profile Photo Upload */}
      <div className="flex flex-col items-center gap-2.5 py-2 sm:flex-row sm:items-center sm:gap-4 sm:py-2.5">
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            aria-label={
              photoPreviewUrl ? "Update profile photo" : "Upload profile photo"
            }
            className="group relative flex size-16 items-center justify-center overflow-hidden rounded-full border border-dashed border-white/25 bg-surface-2 transition-colors hover:border-signal sm:size-24"
          >
            {photoPreviewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photoPreviewUrl}
                alt="Profile preview"
                className="size-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center gap-0.5 text-muted-foreground group-hover:text-foreground">
                <Camera className="size-5 sm:size-6" aria-hidden="true" />
              </div>
            )}
          </button>

          {photoPreviewUrl ? (
            <button
              type="button"
              onClick={onClearPhoto}
              aria-label="Remove profile photo"
              className="absolute -top-0.5 -right-0.5 flex size-5 items-center justify-center rounded-full border border-border bg-surface-1 text-foreground transition-colors hover:border-destructive hover:text-destructive sm:size-6"
            >
              <X className="size-3 sm:size-3.5" aria-hidden="true" />
            </button>
          ) : (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-0.5 bottom-0 flex size-6 items-center justify-center rounded-full border-2 border-surface-1 bg-signal text-primary-foreground sm:bottom-0.5 sm:size-7"
            >
              <Camera className="size-3 sm:size-3.5" />
            </span>
          )}
        </div>

        <div className="text-center sm:text-left">
          <p className="text-xs font-medium text-foreground sm:text-sm">
            Profile photo
          </p>
          <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground sm:text-xs">
            Allowed: JPG, PNG • Min 300 × 300 px
          </p>
          <p className="mt-1 text-[11px] leading-snug text-signal/90">
            {photoPreviewUrl
              ? "Click photo to update"
              : "Click photo to upload"}
          </p>
          {photoError ? (
            <p className={ERROR_TEXT_CLASS}>{photoError}</p>
          ) : null}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png"
          onChange={onPhotoChange}
          className="hidden"
        />
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-5">
        <div>
          <label htmlFor="firstName" className={LABEL_CLASS}>
            First name <span className="text-signal">*</span>
          </label>
          <input
            id="firstName"
            name="firstName"
            type="text"
            autoComplete="given-name"
            required
            placeholder="e.g. Cindy Ann or Cindy-Ann"
            value={form.firstName}
            onChange={(e) => updateField("firstName", e.target.value)}
            className={cn(
              INPUT_CLASS,
              "mt-1.5 sm:mt-2",
              fieldErrors.firstName && INPUT_ERROR_CLASS,
            )}
          />
          {fieldErrors.firstName ? (
            <p className={ERROR_TEXT_CLASS}>{fieldErrors.firstName}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="lastName" className={LABEL_CLASS}>
            Last name <span className="text-signal">*</span>
          </label>
          <input
            id="lastName"
            name="lastName"
            type="text"
            autoComplete="family-name"
            required
            placeholder="e.g. Franklin-Dune"
            value={form.lastName}
            onChange={(e) => updateField("lastName", e.target.value)}
            className={cn(
              INPUT_CLASS,
              "mt-1.5 sm:mt-2",
              fieldErrors.lastName && INPUT_ERROR_CLASS,
            )}
          />
          {fieldErrors.lastName ? (
            <p className={ERROR_TEXT_CLASS}>{fieldErrors.lastName}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="username" className={LABEL_CLASS}>
            Username <span className="text-signal">*</span>
          </label>
          <input
            id="username"
            name="username"
            type="text"
            autoComplete="username"
            required
            placeholder="e.g. abcdef"
            value={form.username}
            onChange={(e) => updateField("username", e.target.value)}
            className={cn(
              INPUT_CLASS,
              "mt-1.5 sm:mt-2",
              fieldErrors.username && INPUT_ERROR_CLASS,
            )}
          />
          {fieldErrors.username ? (
            <p className={ERROR_TEXT_CLASS}>{fieldErrors.username}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="dateOfBirth" className={LABEL_CLASS}>
            Date of birth <span className="text-signal">*</span>
          </label>
          <input
            id="dateOfBirth"
            name="dateOfBirth"
            type="date"
            autoComplete="bday"
            required
            value={form.dateOfBirth}
            onChange={(e) => updateField("dateOfBirth", e.target.value)}
            className={cn(
              INPUT_CLASS,
              "mt-1.5 sm:mt-2",
              fieldErrors.dateOfBirth && INPUT_ERROR_CLASS,
            )}
          />
          {fieldErrors.dateOfBirth ? (
            <p className={ERROR_TEXT_CLASS}>{fieldErrors.dateOfBirth}</p>
          ) : null}
        </div>
      </div>

      {/* Gender */}
      <div>
        <span className={LABEL_CLASS}>Gender</span>
        <div className="mt-1.5 grid grid-cols-1 divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface-2 sm:mt-2.5 sm:grid-cols-3 sm:gap-3 sm:divide-y-0 sm:overflow-visible sm:rounded-none sm:border-0 sm:bg-transparent">
          {GENDERS.map((gender) => {
            const selected = form.gender === gender;
            return (
              <label
                key={gender}
                className={cn(
                  "flex min-h-[40px] cursor-pointer items-center gap-2.5 px-3 py-2 text-xs font-medium transition-colors sm:min-h-[48px] sm:gap-3 sm:rounded-xl sm:border sm:px-4 sm:py-3 sm:text-sm",
                  selected
                    ? "bg-signal/12 text-foreground sm:border-signal"
                    : "text-muted-foreground hover:text-foreground sm:border-border sm:bg-surface-2 sm:hover:border-white/20",
                )}
              >
                <input
                  type="radio"
                  name="gender"
                  value={gender}
                  checked={selected}
                  onChange={() => updateField("gender", gender)}
                  className="size-3.5 accent-[#27d968] sm:size-4"
                />
                <span>{gender}</span>
              </label>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-5">
        <div>
          <label htmlFor="city" className={LABEL_CLASS}>
            City  <span className="text-signal">*</span>
          </label>
          <input
            id="city"
            name="city"
            type="text"
            autoComplete="address-level2"
            required
            placeholder="Letters and spaces"
            value={form.city}
            onChange={(e) => updateField("city", e.target.value)}
            className={cn(
              INPUT_CLASS,
              "mt-1.5 sm:mt-2",
              fieldErrors.city && INPUT_ERROR_CLASS,
            )}
          />
          {fieldErrors.city ? (
            <p className={ERROR_TEXT_CLASS}>{fieldErrors.city}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="state" className={LABEL_CLASS}>
            State  <span className="text-signal">*</span>
          </label>
          <input
            id="state"
            name="state"
            type="text"
            autoComplete="address-level1"
            required
            placeholder="e.g. California or West Bengal"
            value={form.state}
            onChange={(e) => updateField("state", e.target.value)}
            className={cn(
              INPUT_CLASS,
              "mt-1.5 sm:mt-2",
              fieldErrors.state && INPUT_ERROR_CLASS,
            )}
          />
          {fieldErrors.state ? (
            <p className={ERROR_TEXT_CLASS}>{fieldErrors.state}</p>
          ) : null}
        </div>
      </div>
    </fieldset>
  );
}

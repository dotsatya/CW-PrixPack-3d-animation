"use client";

import { Truck } from "pulsoicon-react";
import { cn } from "@/lib/utils";
import {
  DRIVER_CATEGORIES,
  DRIVER_TYPES,
  type OnboardingFieldErrors,
  type OnboardingFormState,
} from "@/lib/driver-onboarding-validation";
import {
  ERROR_TEXT_CLASS,
  INPUT_CLASS,
  INPUT_ERROR_CLASS,
  LABEL_CLASS,
} from "./formStyles";

interface RouteFieldsProps {
  form: OnboardingFormState;
  fieldErrors: OnboardingFieldErrors;
  updateField: <K extends keyof OnboardingFormState>(
    key: K,
    value: OnboardingFormState[K],
  ) => void;
  hidden: boolean;
}

export function RouteFields({
  form,
  fieldErrors,
  updateField,
  hidden,
}: RouteFieldsProps) {
  return (
    <fieldset className={cn("space-y-4 sm:space-y-6", hidden && "hidden")}>
      <div className="flex items-center gap-2 border-b border-border pb-3 sm:gap-2.5 sm:pb-4">
        <Truck className="size-4 text-signal sm:size-5" aria-hidden="true" />
        <legend className="font-display text-[0.9375rem] font-semibold tracking-[-0.015em] text-foreground sm:text-xl">
          Driving details
        </legend>
      </div>

      {/* Driver category */}
      <div>
        <span className={LABEL_CLASS}>
          Driver category <span className="text-signal">*</span>
        </span>
        <div className="mt-1.5 grid grid-cols-1 divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface-2 sm:mt-2.5 sm:grid-cols-3 sm:gap-3 sm:divide-y-0 sm:overflow-visible sm:rounded-none sm:border-0 sm:bg-transparent">
          {DRIVER_CATEGORIES.map((category) => {
            const selected = form.driverCategory === category;
            return (
              <label
                key={category}
                className={cn(
                  "flex min-h-[40px] cursor-pointer items-center gap-2.5 px-3 py-2 text-xs font-medium transition-colors sm:min-h-[48px] sm:gap-3 sm:rounded-xl sm:border sm:px-4 sm:py-3 sm:text-sm",
                  selected
                    ? "bg-signal/12 text-foreground sm:border-signal"
                    : "text-muted-foreground hover:text-foreground sm:border-border sm:bg-surface-2 sm:hover:border-white/20",
                )}
              >
                <input
                  type="radio"
                  name="driverCategory"
                  value={category}
                  checked={selected}
                  onChange={() => updateField("driverCategory", category)}
                  className="size-3.5 accent-[#27d968] sm:size-4"
                />
                <span>{category}</span>
              </label>
            );
          })}
        </div>
        {fieldErrors.driverCategory ? (
          <p className={ERROR_TEXT_CLASS}>{fieldErrors.driverCategory}</p>
        ) : null}
      </div>

      {/* Type of driver */}
      <div>
        <label htmlFor="driverType" className={LABEL_CLASS}>
          Type of driver <span className="text-signal">*</span>
        </label>
        <select
          id="driverType"
          name="driverType"
          required
          value={form.driverType}
          onChange={(e) =>
            updateField(
              "driverType",
              e.target.value as OnboardingFormState["driverType"],
            )
          }
          className={cn(
            INPUT_CLASS,
            "mt-1.5 sm:mt-2",
            !form.driverType && "text-muted-foreground/70",
            fieldErrors.driverType && INPUT_ERROR_CLASS,
          )}
        >
          <option value="" disabled>
            Select an option
          </option>
          {DRIVER_TYPES.map((type) => (
            <option
              key={type}
              value={type}
              className="bg-surface-2 text-foreground"
            >
              {type}
            </option>
          ))}
        </select>
        {fieldErrors.driverType ? (
          <p className={ERROR_TEXT_CLASS}>{fieldErrors.driverType}</p>
        ) : null}

        {form.driverType === "Other" ? (
          <div className="mt-2.5 sm:mt-3">
            <label htmlFor="driverTypeOther" className="sr-only">
              Specify other driver type
            </label>
            <input
              id="driverTypeOther"
              name="driverTypeOther"
              type="text"
              placeholder="Please specify trailer or vehicle type"
              value={form.driverTypeOther}
              onChange={(e) => updateField("driverTypeOther", e.target.value)}
              className={cn(
                INPUT_CLASS,
                fieldErrors.driverTypeOther && INPUT_ERROR_CLASS,
              )}
            />
            {fieldErrors.driverTypeOther ? (
              <p className={ERROR_TEXT_CLASS}>{fieldErrors.driverTypeOther}</p>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Average miles driven in a day / week */}
      <div className="grid grid-cols-2 gap-3 sm:gap-5">
        <div>
          <label htmlFor="avgMilesPerDay" className={LABEL_CLASS}>
            Avg miles / day <span className="text-signal">*</span>
          </label>
          <input
            id="avgMilesPerDay"
            name="avgMilesPerDay"
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            required
            placeholder="e.g. 450"
            value={form.avgMilesPerDay}
            onChange={(e) => updateField("avgMilesPerDay", e.target.value)}
            className={cn(
              INPUT_CLASS,
              "mt-1.5 sm:mt-2",
              fieldErrors.avgMilesPerDay && INPUT_ERROR_CLASS,
            )}
          />
          {fieldErrors.avgMilesPerDay ? (
            <p className={ERROR_TEXT_CLASS}>{fieldErrors.avgMilesPerDay}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="avgMilesPerWeek" className={LABEL_CLASS}>
            Avg miles / week <span className="text-signal">*</span>
          </label>
          <input
            id="avgMilesPerWeek"
            name="avgMilesPerWeek"
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            required
            placeholder="e.g. 2500"
            value={form.avgMilesPerWeek}
            onChange={(e) => updateField("avgMilesPerWeek", e.target.value)}
            className={cn(
              INPUT_CLASS,
              "mt-1.5 sm:mt-2",
              fieldErrors.avgMilesPerWeek && INPUT_ERROR_CLASS,
            )}
          />
          {fieldErrors.avgMilesPerWeek ? (
            <p className={ERROR_TEXT_CLASS}>{fieldErrors.avgMilesPerWeek}</p>
          ) : null}
        </div>
      </div>

      {/* Usual routes */}
      <div>
        <label htmlFor="usualRoutes" className={LABEL_CLASS}>
          <span>
            Usual routes <span className="text-signal">*</span>
          </span>
        </label>
        <input
          id="usualRoutes"
          name="usualRoutes"
          type="text"
          required
          placeholder="e.g. East Coast, Midwest or 48 States"
          value={form.usualRoutes}
          onChange={(e) => updateField("usualRoutes", e.target.value)}
          className={cn(
            INPUT_CLASS,
            "mt-1.5 sm:mt-2",
            fieldErrors.usualRoutes && INPUT_ERROR_CLASS,
          )}
        />
        {fieldErrors.usualRoutes ? (
          <p className={ERROR_TEXT_CLASS}>{fieldErrors.usualRoutes}</p>
        ) : null}
      </div>
    </fieldset>
  );
}

export const GENDERS = ["Male", "Female", "Prefer not to say"] as const;

export const DRIVER_CATEGORIES = [
  "OTR driver",
  "Regional driver",
  "Local driver",
] as const;

export const DRIVER_TYPES = [
  "Dry Van",
  "Reefer",
  "Flatbed",
  "Conestoga",
  "Tanker",
  "Hot Shot",
  "Box Truck",
  "Stinger",
  "Other",
] as const;

export const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png"] as const;
export const MIN_PHOTO_DIMENSION = 300;

export type Gender = (typeof GENDERS)[number];
export type DriverCategory = (typeof DRIVER_CATEGORIES)[number];
export type DriverType = (typeof DRIVER_TYPES)[number];

export interface OnboardingFormState {
  // Phase 1: Complete Profile
  firstName: string;
  lastName: string;
  username: string;
  gender: Gender | "";
  dateOfBirth: string;
  city: string;
  state: string;
  // Phase 2: Equipment & Route Details
  driverCategory: DriverCategory | "";
  driverType: DriverType | "";
  driverTypeOther: string;
  avgMilesPerDay: string;
  avgMilesPerWeek: string;
  usualRoutes: string;
}

export type OnboardingFieldErrors = Partial<
  Record<keyof OnboardingFormState, string>
>;

export interface DriverOnboardingPayload {
  profile: {
    photoFileName: string | null;
    firstName: string;
    lastName: string;
    username: string;
    gender: Gender | null;
    dateOfBirth: string;
    city: string;
    state: string;
  };
  additionalQuestions: {
    driverCategory: DriverCategory;
    driverType: string;
    avgMilesPerDay: number;
    avgMilesPerWeek: number;
    usualRoutes: string;
  };
  submittedAt: string;
}

export const INITIAL_ONBOARDING_STATE: OnboardingFormState = {
  firstName: "",
  lastName: "",
  username: "",
  gender: "",
  dateOfBirth: "",
  city: "",
  state: "",
  driverCategory: "",
  driverType: "",
  driverTypeOther: "",
  avgMilesPerDay: "",
  avgMilesPerWeek: "",
  usualRoutes: "",
};

const CITY_PATTERN = /^[A-Za-z\s]+$/;

export function validateProfilePhotoFile(file: File): string | null {
  if (!(ALLOWED_PHOTO_TYPES as readonly string[]).includes(file.type)) {
    return "Allowed formats: JPG or PNG only.";
  }
  return null;
}

export function validateProfilePhotoDimensions(
  width: number,
  height: number,
): string | null {
  if (width < MIN_PHOTO_DIMENSION || height < MIN_PHOTO_DIMENSION) {
    return `Image must be at least ${MIN_PHOTO_DIMENSION} × ${MIN_PHOTO_DIMENSION} px.`;
  }
  return null;
}

export function validateProfileStep(
  form: OnboardingFormState,
): OnboardingFieldErrors {
  const errors: OnboardingFieldErrors = {};

  if (!form.firstName.trim()) {
    errors.firstName = "First name is required.";
  }
  if (!form.lastName.trim()) {
    errors.lastName = "Last name is required.";
  }
  if (!form.username.trim()) {
    errors.username = "Username is required.";
  }
  if (!form.dateOfBirth.trim()) {
    errors.dateOfBirth = "Date of birth is required.";
  }
  if (!form.city.trim()) {
    errors.city = "City is required.";
  } else if (!CITY_PATTERN.test(form.city.trim())) {
    errors.city = "Use letters and spaces only.";
  }
  if (!form.state.trim()) {
    errors.state = "State is required.";
  }

  return errors;
}

export function validateRoutesStep(
  form: OnboardingFormState,
): OnboardingFieldErrors {
  const errors: OnboardingFieldErrors = {};

  if (!form.driverCategory) {
    errors.driverCategory = "Select a driver category.";
  }
  if (!form.driverType) {
    errors.driverType = "Select a driver type.";
  } else if (form.driverType === "Other" && !form.driverTypeOther.trim()) {
    errors.driverTypeOther = "Please specify your equipment type.";
  }

  const dailyMiles = Number(form.avgMilesPerDay);
  if (
    !form.avgMilesPerDay.trim() ||
    Number.isNaN(dailyMiles) ||
    dailyMiles < 0
  ) {
    errors.avgMilesPerDay = "Enter a valid number.";
  }

  const weeklyMiles = Number(form.avgMilesPerWeek);
  if (
    !form.avgMilesPerWeek.trim() ||
    Number.isNaN(weeklyMiles) ||
    weeklyMiles < 0
  ) {
    errors.avgMilesPerWeek = "Enter a valid number.";
  }

  if (!form.usualRoutes.trim()) {
    errors.usualRoutes = "Usual routes are required.";
  }

  return errors;
}

export function hasFieldErrors(errors: OnboardingFieldErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function buildOnboardingPayload(
  form: OnboardingFormState,
  photoFile: File | null,
): DriverOnboardingPayload {
  return {
    profile: {
      photoFileName: photoFile?.name ?? null,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      username: form.username.trim(),
      gender: form.gender || null,
      dateOfBirth: form.dateOfBirth.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
    },
    additionalQuestions: {
      driverCategory: form.driverCategory as DriverCategory,
      driverType:
        form.driverType === "Other"
          ? `Other: ${form.driverTypeOther.trim()}`
          : (form.driverType as DriverType),
      avgMilesPerDay: Number(form.avgMilesPerDay),
      avgMilesPerWeek: Number(form.avgMilesPerWeek),
      usualRoutes: form.usualRoutes.trim(),
    },
    submittedAt: new Date().toISOString(),
  };
}

export type JourneyStageId = 0 | 1 | 2 | 3 | 4;

export interface JourneyStageInfo {
  id: JourneyStageId;
  title: string;
  description: string;
  scrollTarget: number;
  isFinal?: boolean;
}

export const JOURNEY_STAGES: readonly JourneyStageInfo[] = [
  {
    id: 0,
    title: "Job accepted",
    description:
      "A driver already running this highway corridor accepts the urgent shipment.",
    scrollTarget: 0.03,
  },
  {
    id: 1,
    title: "Travelling toward pickup",
    description:
      "The truck routes along the highway toward the origin truck stop.",
    scrollTarget: 0.13,
  },
  {
    id: 2,
    title: "Picked up",
    description: "Your shipment meets the driver at the first truck stop.",
    scrollTarget: 0.24,
  },
  {
    id: 3,
    title: "In transit",
    description: "Your package moves along an active highway route.",
    scrollTarget: 0.52,
  },
  {
    id: 4,
    title: "Delivered",
    description:
      "Delivered at the receiving truck stop before the driver continues along the route.",
    scrollTarget: 0.83,
    isFinal: true,
  },
] as const;

export function getJourneyStageIndex(progress: number): JourneyStageId {
  if (progress < 0.07) return 0;
  if (progress < 0.16) return 1;
  if (progress < 0.36) return 2;
  if (progress < 0.8) return 3;
  return 4;
}

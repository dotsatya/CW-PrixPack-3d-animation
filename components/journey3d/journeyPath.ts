import * as THREE from "three";

/**
 * Highway + Truck-Stop Corridor Spline
 *
 * Designed with razor-straight parallel segments through both Truck Stop A and
 * Truck Stop B bays (z = -2.5) so the tractor and 53ft trailer park cleanly
 * inside the painted stalls, connected by a sweeping highway S-curve.
 */
export const CORRIDOR_CONTROL_POINTS = [
  new THREE.Vector3(-68, 0, -27), // Extended left-side highway horizon for 1st frame
  new THREE.Vector3(-56, 0, -20),
  new THREE.Vector3(-44, 0, -13), // Upper-left entry approach
  new THREE.Vector3(-33, 0, -6.5),
  new THREE.Vector3(-24, 0, -2.5), // Straight approach into Truck Stop A
  new THREE.Vector3(-19, 0, -2.5),
  new THREE.Vector3(-12, 0, -2.5), // Truck Stop A straight bay exit
  new THREE.Vector3(-3, 0, 1.0), // Highway S-curve starts
  new THREE.Vector3(7, 0, 3.2),
  new THREE.Vector3(18, 0, 0.8),
  new THREE.Vector3(26, 0, -2.5), // Straight approach into Truck Stop B
  new THREE.Vector3(32, 0, -2.5),
  new THREE.Vector3(40, 0, -2.5), // Truck Stop B straight bay exit
  new THREE.Vector3(49, 0, -3.2),
  new THREE.Vector3(59, 0, -5.8), // Continuing freight highway route
];

export const CORRIDOR_CURVE = new THREE.CatmullRomCurve3(
  CORRIDOR_CONTROL_POINTS,
  false,
  "catmullrom",
  0.35,
);

export const CORRIDOR_LENGTH = CORRIDOR_CURVE.getLength();

/**
 * Find exact normalized `s` values corresponding to x = -14.5 (Truck Stop A)
 * and x = +34.5 (Truck Stop B) on the straight bay segments.
 */
export function findSplineSAtX(targetX: number): number {
  let bestS = 0;
  let bestDist = Infinity;
  const pt = new THREE.Vector3();
  const samples = 400;
  for (let i = 0; i <= samples; i++) {
    const s = i / samples;
    CORRIDOR_CURVE.getPointAt(s, pt);
    const d = Math.abs(pt.x - targetX);
    if (d < bestDist) {
      bestDist = d;
      bestS = s;
    }
  }
  return bestS;
}

export const START_POSE_S = findSplineSAtX(-36.4);
export const TRUCK_STOP_A_S = findSplineSAtX(-14.2);
export const TRUCK_STOP_B_S = findSplineSAtX(34.8);

export const HERO_POSE_S = findSplineSAtX(55.2);

export const TRUCK_STOP_A = {
  bayOrigin: CORRIDOR_CURVE.getPointAt(TRUCK_STOP_A_S),
  canopyPos: new THREE.Vector3(-16.2, 0, -7.8),
  buildingPos: new THREE.Vector3(-16.2, 0, -13.2),
  // Tractor parks at x = -14.2, so trailer side cargo bay sits at x ≈ -17.7, z ≈ -1.62
  // Shipper & Driver stand on the concrete island (z = -0.95..+0.45) clear of the bay & each other
  shipperPos: new THREE.Vector3(-16.6, 0.08, 0.25),
  driverPos: new THREE.Vector3(-17.05, 0.08, -0.92),
} as const;

export const TRUCK_STOP_B = {
  bayOrigin: CORRIDOR_CURVE.getPointAt(TRUCK_STOP_B_S),
  canopyPos: new THREE.Vector3(32.8, 0, -7.8),
  buildingPos: new THREE.Vector3(32.8, 0, -13.2),
  // Tractor parks at x = +34.8, so trailer side cargo bay sits at x ≈ +31.3, z ≈ -1.62
  receiverPos: new THREE.Vector3(32.4, 0.08, 0.25),
  driverPos: new THREE.Vector3(31.95, 0.08, -0.92),
} as const;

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
    title: "Job Accepted",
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
    title: "Picked Up",
    description:
      "Your shipment meets the driver at the first truck stop.",
    scrollTarget: 0.24,
  },
  {
    id: 3,
    title: "In Transit",
    description:
      "Your package moves along an active highway route.",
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

export const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

export function getJourneyStageIndex(progress: number): JourneyStageId {
  if (progress < 0.07) return 0;
  if (progress < 0.16) return 1;
  if (progress < 0.36) return 2;
  if (progress < 0.8) return 3;
  return 4;
}

/** Maps unified damped progress [0..1] to the truck's exact spline position `s`. */
export function getTruckSplineProgress(progress: number): number {
  const p = THREE.MathUtils.clamp(progress, 0, 1);

  if (p <= 0.15) {
    const t = smoothstep(0, 0.15, p);
    return THREE.MathUtils.lerp(START_POSE_S, TRUCK_STOP_A_S, t);
  }
  if (p <= 0.36) {
    return TRUCK_STOP_A_S;
  }
  if (p <= 0.67) {
    const t = smoothstep(0.36, 0.67, p);
    return THREE.MathUtils.lerp(TRUCK_STOP_A_S, TRUCK_STOP_B_S, t);
  }
  if (p <= 0.89) {
    return TRUCK_STOP_B_S;
  }
  if (p <= 0.938) {
    const t = smoothstep(0.89, 0.938, p);
    return THREE.MathUtils.lerp(TRUCK_STOP_B_S, HERO_POSE_S, t);
  }
  // Truck stops cleanly on the right-side hero spot while driver presents a parcel
  return HERO_POSE_S;
}

/** Returns cargo bay door open ratio [0..1] during Stop A, Stop B, and final hero showcase. */
export function getCargoDoorOpenFactor(progress: number): number {
  const p = THREE.MathUtils.clamp(progress, 0, 1);
  // 1st-frame showcase: compartment hatch starts open so the storage bay is visible, then closes on scroll
  if (p < 0.065) {
    return 0.78 * (1 - smoothstep(0.015, 0.065, p));
  }
  // Stop A door opens 0.19..0.225, closes 0.295..0.325
  if (p >= 0.19 && p <= 0.325) {
    if (p < 0.225) return smoothstep(0.19, 0.225, p);
    if (p > 0.295) return 1 - smoothstep(0.295, 0.325, p);
    return 1;
  }
  // Stop B door opens 0.70..0.735, closes 0.81..0.84
  if (p >= 0.7 && p <= 0.84) {
    if (p < 0.735) return smoothstep(0.7, 0.735, p);
    if (p > 0.81) return 1 - smoothstep(0.81, 0.84, p);
    return 1;
  }
  // Final hero showcase door opens 0.952..0.972, closes gently 0.988..1.0
  if (p >= 0.952) {
    if (p < 0.972) return smoothstep(0.952, 0.972, p);
    if (p > 0.988) return 1 - smoothstep(0.988, 1.0, p);
    return 1;
  }
  return 0;
}

/** Returns passenger-side cab pilot door open ratio [0..1] synced with driver exit/entry. */
export function getCabDoorOpenFactor(progress: number): number {
  const p = THREE.MathUtils.clamp(progress, 0, 1);
  // Stop A: opens 0.15..0.17 before driver exits, closes 0.345..0.36 after driver sits back in seat
  if (p >= 0.15 && p <= 0.36) {
    if (p < 0.17) return smoothstep(0.15, 0.17, p);
    if (p > 0.345) return 1 - smoothstep(0.345, 0.36, p);
    return 1;
  }
  // Stop B: opens 0.67..0.69 before driver exits, closes 0.87..0.888 after driver sits back in seat
  if (p >= 0.67 && p <= 0.888) {
    if (p < 0.69) return smoothstep(0.67, 0.69, p);
    if (p > 0.87) return 1 - smoothstep(0.87, 0.888, p);
    return 1;
  }
  // Final hero showcase: opens 0.935..0.95 as driver exits, closes gently 0.965..0.982
  if (p >= 0.935 && p <= 0.982) {
    if (p < 0.95) return smoothstep(0.935, 0.95, p);
    if (p > 0.965) return 1 - smoothstep(0.965, 0.982, p);
    return 1;
  }
  return 0;
}

export function getBrakeIntensity(progress: number): number {
  const p = THREE.MathUtils.clamp(progress, 0, 1);
  if (p >= 0.12 && p <= 0.355) return 0.95;
  if (p >= 0.64 && p <= 0.885) return 0.95;
  if (p >= 0.922) return 0.95;
  return 0.18;
}

export function getRouteFillProgress(progress: number): number {
  return smoothstep(0.36, 0.67, progress);
}

interface CameraOffsetKeyframe {
  at: number;
  /** Offset relative to the live truck tractor position (guarantees truck stays framed!). */
  posOffset: THREE.Vector3;
  lookOffset: THREE.Vector3;
}

const TRUCK_RELATIVE_CAMERA_KEYS: readonly CameraOffsetKeyframe[] = [
  {
    // Scene 1 (1st frame): Full broadside / slight 3/4 hero shot showing the entire truck,
    // PrixPack trailer branding, open storage compartment, and cab driver gate
    at: 0.0,
    posOffset: new THREE.Vector3(-6.9, 2.05, 9.6),
    lookOffset: new THREE.Vector3(-3.85, 1.55, -2.25),
  },
  {
    // Smooth pull-out from broadside truck profile into the highway corridor
    at: 0.07,
    posOffset: new THREE.Vector3(7.5, 5.2, 13.5),
    lookOffset: new THREE.Vector3(-3.0, 1.2, 0.2),
  },
  {
    // Approaching Truck Stop A
    at: 0.15,
    posOffset: new THREE.Vector3(13.0, 6.8, 15.0),
    lookOffset: new THREE.Vector3(-2.8, 1.0, 0.8),
  },
  {
    // Scene 2: Balanced wide 3/4 view of Truck Stop A bay, shipper, driver, and package
    at: 0.25,
    posOffset: new THREE.Vector3(6.5, 5.2, 13.5),
    lookOffset: new THREE.Vector3(-3.2, 1.0, 1.4),
  },
  {
    // Pulling out onto highway
    at: 0.37,
    posOffset: new THREE.Vector3(-14.5, 7.8, 16.5),
    lookOffset: new THREE.Vector3(1.8, 1.1, 0.0),
  },
  {
    // Scene 3: Sweeping wide highway chase showing compact truck, curved road, and surroundings
    at: 0.52,
    posOffset: new THREE.Vector3(-16.0, 8.6, 18.0),
    lookOffset: new THREE.Vector3(3.2, 1.0, 0.0),
  },
  {
    // Approaching Truck Stop B
    at: 0.66,
    posOffset: new THREE.Vector3(-13.5, 7.2, 15.5),
    lookOffset: new THREE.Vector3(0.6, 1.1, 0.4),
  },
  {
    // Scene 4: Balanced 3/4 view of Truck Stop B unloading & customer handoff
    at: 0.79,
    posOffset: new THREE.Vector3(6.5, 5.2, 13.5),
    lookOffset: new THREE.Vector3(-3.2, 1.0, 1.4),
  },
  {
    // Driver climbing back into cab seat before departure
    at: 0.88,
    posOffset: new THREE.Vector3(2.5, 5.5, 14.5),
    lookOffset: new THREE.Vector3(-2.5, 1.0, 0.2),
  },
  {
    // Scene 5: Closer front-3/4 automotive hero angle on the right while Hero text reveals on the left
    at: 0.94,
    posOffset: new THREE.Vector3(5.6, 2.35, 7.6),
    lookOffset: new THREE.Vector3(-2.75, 1.05, 1.95),
  },
  {
    // Final showcase pose closer to truck & driver while driver presents box toward viewer
    at: 1.0,
    posOffset: new THREE.Vector3(5.2, 2.15, 7.0),
    lookOffset: new THREE.Vector3(-2.75, 1.05, 2.1),
  },
];

const tempPosOffset = new THREE.Vector3();
const tempLookOffset = new THREE.Vector3();

/**
 * Computes camera position & lookAt relative to the LIVE truck position so the
 * truck, handoff, and truck stop stay centered and unobstructed at any scroll speed.
 */
export function sampleTruckTrackingCamera(
  dampedProgress: number,
  tractorPos: THREE.Vector3,
  aspect: number,
  outPos: THREE.Vector3,
  outLook: THREE.Vector3,
) {
  const p = THREE.MathUtils.clamp(dampedProgress, 0, 1);

  let idx = 0;
  while (
    idx < TRUCK_RELATIVE_CAMERA_KEYS.length - 2 &&
    p > TRUCK_RELATIVE_CAMERA_KEYS[idx + 1].at
  ) {
    idx++;
  }

  const a = TRUCK_RELATIVE_CAMERA_KEYS[idx];
  const b = TRUCK_RELATIVE_CAMERA_KEYS[idx + 1];
  const localT = smoothstep(a.at, b.at, p);

  tempPosOffset.copy(a.posOffset).lerp(b.posOffset, localT);
  tempLookOffset.copy(a.lookOffset).lerp(b.lookOffset, localT);

  const heroT = smoothstep(0.86, 0.96, p);

  if (aspect < 0.85) {
    // Portrait smartphone / portrait tablet: pull back for highway, then drop lower & zoom in on driver + box for hero
    tempPosOffset.x *= THREE.MathUtils.lerp(0.65, 0.72, heroT);
    tempPosOffset.y += THREE.MathUtils.lerp(2.3, -0.15, heroT);
    tempPosOffset.z += THREE.MathUtils.lerp(5.8, 2.2, heroT);
    tempLookOffset.x = THREE.MathUtils.lerp(
      tempLookOffset.x * 0.45,
      -0.35,
      heroT,
    );
    tempLookOffset.z = THREE.MathUtils.lerp(tempLookOffset.z * 0.5, 0.65, heroT);
    tempLookOffset.y -= 0.75 * heroT;
  } else if (aspect < 1.35) {
    // Tablet / compact landscape: drop slightly lower & zoom in on driver + box during hero
    tempPosOffset.y += THREE.MathUtils.lerp(1.0, -0.1, heroT);
    tempPosOffset.z += THREE.MathUtils.lerp(2.8, 1.0, heroT);
    tempLookOffset.x = THREE.MathUtils.lerp(
      tempLookOffset.x * 0.72,
      -1.85,
      heroT,
    );
    tempLookOffset.z = THREE.MathUtils.lerp(
      tempLookOffset.z * 0.72,
      1.6,
      heroT,
    );
    tempLookOffset.y -= 0.3 * heroT;
  }

  outPos.copy(tractorPos).add(tempPosOffset);
  outLook.copy(tractorPos).add(tempLookOffset);
}

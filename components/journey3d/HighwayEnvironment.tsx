"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  CORRIDOR_CURVE,
  HERO_POSE_S,
  TRUCK_STOP_A,
  TRUCK_STOP_B,
  smoothstep,
} from "./journeyPath";
import {
  type PBRTextureSet,
  createAsphaltPBRTextures,
  createConcretePBRTextures,
  createContactShadowTexture,
  createGravelPBRTextures,
  createGroundPBRTextures,
  createHighwaySignTexture,
  createNightSkyTexture,
  createRoadLightPoolTexture,
} from "./proceduralTextures";

interface HighwayEnvironmentProps {
  dampedProgressRef: React.MutableRefObject<number>;
  driverHandsWorldPosRef: React.MutableRefObject<THREE.Vector3>;
  isMobile?: boolean;
}

/** Builds a flat extruded road ribbon BufferGeometry along a 3D curve. */
function buildRoadRibbonGeometry(
  curve: THREE.CatmullRomCurve3,
  width: number,
  segments: number,
  yOffset = 0.01
): THREE.BufferGeometry {
  const halfW = width / 2;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const pt = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    curve.getPointAt(t, pt);
    curve.getTangentAt(t, tangent).normalize();
    normal.crossVectors(tangent, up).normalize();

    const lx = pt.x - normal.x * halfW;
    const lz = pt.z - normal.z * halfW;
    const rx = pt.x + normal.x * halfW;
    const rz = pt.z + normal.z * halfW;

    positions.push(lx, pt.y + yOffset, lz, rx, pt.y + yOffset, rz);
    uvs.push(0, t * 20, 1, t * 20);

    if (i < segments) {
      const base = i * 2;
      indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  );
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Architectural person standing cleanly on the truck-stop handoff island,
 * with forward-angled forearms so parcels sit in front of hands (no clipping).
 */
function StationPerson({
  position,
  rotationY = 0,
  coatColor = "#1f2723",
  pantsColor = "#161a18",
  accentVest = false,
  showCap = true,
  hairColor = "#241d18",
  contactShadowTex = null,
}: {
  position: [number, number, number];
  rotationY?: number;
  coatColor?: string;
  pantsColor?: string;
  accentVest?: boolean;
  showCap?: boolean;
  hairColor?: string;
  contactShadowTex?: THREE.CanvasTexture | null;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Soft foot contact AO decal on curb */}
      {contactShadowTex ? (
        <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.72, 0.72]} />
          <meshBasicMaterial
            map={contactShadowTex}
            transparent
            depthWrite={false}
            opacity={0.72}
          />
        </mesh>
      ) : null}
      {/* Boots / legs */}
      <mesh position={[-0.085, 0.42, 0]} castShadow>
        <capsuleGeometry args={[0.068, 0.66, 4, 8]} />
        <meshStandardMaterial color={pantsColor} roughness={0.86} />
      </mesh>
      <mesh position={[0.085, 0.42, 0]} castShadow>
        <capsuleGeometry args={[0.068, 0.66, 4, 8]} />
        <meshStandardMaterial color={pantsColor} roughness={0.86} />
      </mesh>

      {/* Torso / jacket */}
      <mesh position={[0, 1.08, 0]} castShadow>
        <capsuleGeometry args={[0.155, 0.44, 6, 10]} />
        <meshStandardMaterial color={coatColor} roughness={0.78} />
      </mesh>

      {/* Subtle hi-vis stripe on driver / station vest */}
      {accentVest ? (
        <mesh position={[0, 1.1, 0]}>
          <cylinderGeometry args={[0.162, 0.162, 0.13, 12]} />
          <meshStandardMaterial
            color="#27d968"
            emissive="#27d968"
            emissiveIntensity={0.18}
            roughness={0.55}
          />
        </mesh>
      ) : null}

      {/* Articulated left & right arms extended slightly forward (+Z local) for handoff */}
      {[-0.21, 0.21].map((armX, i) => (
        <group key={i} position={[armX, 1.24, 0.04]} rotation={[-0.55, 0, 0]}>
          <mesh position={[0, -0.18, 0.06]} castShadow>
            <capsuleGeometry args={[0.052, 0.34, 4, 8]} />
            <meshStandardMaterial color={coatColor} roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.37, 0.16]}>
            <sphereGeometry args={[0.048, 8, 8]} />
            <meshStandardMaterial color="#b99379" roughness={0.75} />
          </mesh>
        </group>
      ))}

      {/* Head */}
      <mesh position={[0, 1.56, 0]} castShadow>
        <sphereGeometry args={[0.112, 12, 10]} />
        <meshStandardMaterial color="#b99379" roughness={0.7} />
      </mesh>
      {/* Driver cap OR casual hair for everyday customers */}
      {showCap ? (
        <mesh position={[0, 1.63, 0.02]}>
          <cylinderGeometry args={[0.112, 0.118, 0.06, 12]} />
          <meshStandardMaterial color="#121614" roughness={0.8} />
        </mesh>
      ) : (
        <mesh position={[0, 1.615, -0.015]}>
          <sphereGeometry args={[0.112, 12, 10]} />
          <meshStandardMaterial color={hairColor} roughness={0.88} />
        </mesh>
      )}
    </group>
  );
}

const CAB_SEAT_A = new THREE.Vector3(
  TRUCK_STOP_A.bayOrigin.x + 0.25,
  0.96,
  TRUCK_STOP_A.bayOrigin.z + 0.45
);
const CAB_STEP_A = new THREE.Vector3(
  TRUCK_STOP_A.bayOrigin.x + 0.25,
  0.08,
  -0.96
);
const BAY_HANDOFF_A = new THREE.Vector3(
  TRUCK_STOP_A.driverPos.x,
  TRUCK_STOP_A.driverPos.y,
  TRUCK_STOP_A.driverPos.z
);

const CAB_SEAT_B = new THREE.Vector3(
  TRUCK_STOP_B.bayOrigin.x + 0.25,
  0.96,
  TRUCK_STOP_B.bayOrigin.z + 0.45
);
const CAB_STEP_B = new THREE.Vector3(
  TRUCK_STOP_B.bayOrigin.x + 0.25,
  0.08,
  -0.96
);
const BAY_HANDOFF_B = new THREE.Vector3(
  TRUCK_STOP_B.driverPos.x,
  TRUCK_STOP_B.driverPos.y,
  TRUCK_STOP_B.driverPos.z
);

const HERO_TRACTOR_POS = CORRIDOR_CURVE.getPointAt(HERO_POSE_S);
const HERO_FWD = CORRIDOR_CURVE.getTangentAt(HERO_POSE_S).normalize();
const HERO_CURB = new THREE.Vector3()
  .crossVectors(HERO_FWD, new THREE.Vector3(0, 1, 0))
  .normalize();

const HERO_CAB_SEAT = HERO_TRACTOR_POS.clone()
  .addScaledVector(HERO_FWD, 0.25)
  .addScaledVector(HERO_CURB, 0.45)
  .setY(0.96);
const HERO_CAB_STEP = HERO_TRACTOR_POS.clone()
  .addScaledVector(HERO_FWD, 0.25)
  .addScaledVector(HERO_CURB, 1.48)
  .setY(0.02);
const HERO_BAY_SPOT = HERO_TRACTOR_POS.clone()
  .addScaledVector(HERO_FWD, -3.15)
  .addScaledVector(HERO_CURB, 1.55)
  .setY(0.02);
const HERO_SHOWCASE_POS = HERO_TRACTOR_POS.clone()
  .addScaledVector(HERO_FWD, -1.55)
  .addScaledVector(HERO_CURB, 1.85)
  .setY(0.02);

const HERO_BACK_YAW = Math.atan2(-HERO_FWD.x, -HERO_FWD.z);
const HERO_INTO_BAY_YAW = Math.atan2(
  -HERO_CURB.x - HERO_FWD.x * 0.35,
  -HERO_CURB.z - HERO_FWD.z * 0.35
);
const HERO_FWD_YAW = Math.atan2(HERO_FWD.x, HERO_FWD.z);
const HERO_VISITOR_YAW = Math.atan2(
  HERO_FWD.x * 0.45 + HERO_CURB.x * 0.9,
  HERO_FWD.z * 0.45 + HERO_CURB.z * 0.9
);

const HERO_KEY_LIGHT_POS = HERO_TRACTOR_POS.clone()
  .addScaledVector(HERO_FWD, 0.6)
  .addScaledVector(HERO_CURB, 5.2)
  .setY(4.7);

function lerpAngle(a: number, b: number, t: number): number {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

const driverPosScratch = new THREE.Vector3();

/**
 * Single PrixPack truck driver animated seamlessly across the journey:
 * exits the tractor cab pilot seat at Stop A, walks back to receive the box
 * from the shipper, loads it into the trailer bay, returns to the cab for transit,
 * then exits the cab at Stop B to unload the box and hand it to the customer.
 */
function AnimatedDriver({
  dampedProgressRef,
  driverHandsWorldPosRef,
  contactShadowTex = null,
}: {
  dampedProgressRef: React.MutableRefObject<number>;
  driverHandsWorldPosRef: React.MutableRefObject<THREE.Vector3>;
  contactShadowTex?: THREE.CanvasTexture | null;
}) {
  const driverRef = useRef<THREE.Group>(null);
  const handAnchorRef = useRef<THREE.Object3D>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);

  useFrame(() => {
    const driver = driverRef.current;
    if (!driver) return;

    const p = THREE.MathUtils.clamp(dampedProgressRef.current, 0, 1);
    let visible = false;
    let scale = 1;
    let rotY = 0;
    let walkSwing = 0;
    let armLift = -0.45;

    if (p >= 0.155 && p <= 0.358) {
      visible = true;
      if (p < 0.185) {
        const t = smoothstep(0.155, 0.185, p);
        driverPosScratch.lerpVectors(CAB_SEAT_A, CAB_STEP_A, t);
        scale = THREE.MathUtils.lerp(0.25, 1, t);
        rotY = lerpAngle(0.15, -Math.PI / 2, t);
        armLift = -0.25;
      } else if (p < 0.222) {
        const t = smoothstep(0.185, 0.222, p);
        driverPosScratch.lerpVectors(CAB_STEP_A, BAY_HANDOFF_A, t);
        walkSwing = Math.sin(t * Math.PI * 5) * 0.36;
        rotY = lerpAngle(-Math.PI / 2, 0.36, smoothstep(0.62, 1.0, t));
        armLift = THREE.MathUtils.lerp(-0.25, -0.68, smoothstep(0.55, 1.0, t));
      } else if (p < 0.256) {
        driverPosScratch.copy(BAY_HANDOFF_A);
        rotY = 0.36;
        armLift = -0.68;
      } else if (p < 0.285) {
        driverPosScratch.copy(BAY_HANDOFF_A);
        rotY = lerpAngle(0.36, -2.42, smoothstep(0.256, 0.282, p));
        armLift = -0.68;
      } else if (p < 0.31) {
        driverPosScratch.copy(BAY_HANDOFF_A);
        rotY = -2.42;
        armLift = THREE.MathUtils.lerp(-0.68, -0.35, smoothstep(0.295, 0.31, p));
      } else if (p < 0.342) {
        const t = smoothstep(0.31, 0.342, p);
        driverPosScratch.lerpVectors(BAY_HANDOFF_A, CAB_STEP_A, t);
        walkSwing = Math.sin(t * Math.PI * 5) * 0.36;
        rotY = lerpAngle(-2.42, Math.PI / 2, smoothstep(0.0, 0.3, t));
        armLift = -0.22;
      } else {
        const t = smoothstep(0.342, 0.358, p);
        driverPosScratch.lerpVectors(CAB_STEP_A, CAB_SEAT_A, t);
        scale = THREE.MathUtils.lerp(1, 0.25, t);
        rotY = lerpAngle(Math.PI / 2, Math.PI, t);
        armLift = -0.22;
      }
    } else if (p >= 0.675 && p <= 0.888) {
      visible = true;
      if (p < 0.705) {
        const t = smoothstep(0.675, 0.705, p);
        driverPosScratch.lerpVectors(CAB_SEAT_B, CAB_STEP_B, t);
        scale = THREE.MathUtils.lerp(0.25, 1, t);
        rotY = lerpAngle(0.15, -Math.PI / 2, t);
        armLift = -0.25;
      } else if (p < 0.742) {
        const t = smoothstep(0.705, 0.742, p);
        driverPosScratch.lerpVectors(CAB_STEP_B, BAY_HANDOFF_B, t);
        walkSwing = Math.sin(t * Math.PI * 5) * 0.36;
        rotY = lerpAngle(-Math.PI / 2, -2.42, smoothstep(0.65, 1.0, t));
        armLift = THREE.MathUtils.lerp(-0.25, -0.68, smoothstep(0.55, 1.0, t));
      } else if (p < 0.778) {
        driverPosScratch.copy(BAY_HANDOFF_B);
        rotY = -2.42;
        armLift = -0.68;
      } else if (p < 0.805) {
        driverPosScratch.copy(BAY_HANDOFF_B);
        rotY = lerpAngle(-2.42, 0.36, smoothstep(0.778, 0.805, p));
        armLift = -0.68;
      } else if (p < 0.835) {
        driverPosScratch.copy(BAY_HANDOFF_B);
        rotY = 0.36;
        armLift = THREE.MathUtils.lerp(-0.68, -0.35, smoothstep(0.815, 0.835, p));
      } else if (p < 0.868) {
        const t = smoothstep(0.835, 0.868, p);
        driverPosScratch.lerpVectors(BAY_HANDOFF_B, CAB_STEP_B, t);
        walkSwing = Math.sin(t * Math.PI * 5) * 0.36;
        rotY = lerpAngle(0.36, Math.PI / 2, smoothstep(0.0, 0.3, t));
        armLift = -0.22;
      } else {
        const t = smoothstep(0.868, 0.888, p);
        driverPosScratch.lerpVectors(CAB_STEP_B, CAB_SEAT_B, t);
        scale = THREE.MathUtils.lerp(1, 0.25, t);
        rotY = lerpAngle(Math.PI / 2, Math.PI, t);
        armLift = -0.22;
      }
    } else if (p >= 0.938) {
      // Final Hero showcase: truck stops on the right, driver exits cab & takes another box to show visitor
      visible = true;
      if (p < 0.954) {
        const t = smoothstep(0.938, 0.954, p);
        driverPosScratch.lerpVectors(HERO_CAB_SEAT, HERO_CAB_STEP, t);
        scale = THREE.MathUtils.lerp(0.25, 1, t);
        rotY = lerpAngle(0.1, HERO_BACK_YAW, t);
        armLift = -0.24;
      } else if (p < 0.97) {
        const t = smoothstep(0.954, 0.97, p);
        driverPosScratch.lerpVectors(HERO_CAB_STEP, HERO_BAY_SPOT, t);
        walkSwing = Math.sin(t * Math.PI * 4) * 0.34;
        rotY = lerpAngle(HERO_BACK_YAW, HERO_INTO_BAY_YAW, smoothstep(0.6, 1.0, t));
        armLift = THREE.MathUtils.lerp(-0.24, -0.68, smoothstep(0.5, 1.0, t));
      } else if (p < 0.984) {
        driverPosScratch.copy(HERO_BAY_SPOT);
        rotY = HERO_INTO_BAY_YAW;
        armLift = -0.68;
      } else {
        // Steps slightly forward beside the truck & turns toward the website visitor holding the box
        const t = smoothstep(0.984, 0.997, p);
        driverPosScratch.lerpVectors(HERO_BAY_SPOT, HERO_SHOWCASE_POS, t);
        walkSwing = Math.sin(t * Math.PI * 2) * 0.22 * (1 - t);
        rotY = lerpAngle(
          HERO_INTO_BAY_YAW,
          lerpAngle(HERO_FWD_YAW, HERO_VISITOR_YAW, smoothstep(0.35, 1.0, t)),
          smoothstep(0.0, 0.95, t)
        );
        armLift = -0.7;
      }
    }

    driver.visible = visible;
    if (!visible) return;

    driver.position.copy(driverPosScratch);
    driver.rotation.y = rotY;
    driver.scale.setScalar(scale);

    if (leftLegRef.current) leftLegRef.current.rotation.x = walkSwing;
    if (rightLegRef.current) rightLegRef.current.rotation.x = -walkSwing;
    const armBase = armLift + 0.42;
    if (leftArmRef.current) leftArmRef.current.rotation.x = armBase - walkSwing * 0.6;
    if (rightArmRef.current) rightArmRef.current.rotation.x = armBase + walkSwing * 0.6;

    driver.updateMatrixWorld(true);
    if (handAnchorRef.current) {
      handAnchorRef.current.getWorldPosition(driverHandsWorldPosRef.current);
    }
  });

  return (
    <group ref={driverRef} visible={false}>
      {/* Soft contact AO shadow directly under driver boots */}
      {contactShadowTex ? (
        <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.76, 0.76]} />
          <meshBasicMaterial
            map={contactShadowTex}
            transparent
            depthWrite={false}
            opacity={0.74}
          />
        </mesh>
      ) : null}

      {/* Legs pivoted at hip height (y = 0.84) in indigo-slate work jeans + leather work boots */}
      <group ref={leftLegRef} position={[-0.09, 0.84, 0]}>
        <mesh position={[0, -0.35, 0]} castShadow>
          <capsuleGeometry args={[0.068, 0.58, 4, 8]} />
          <meshStandardMaterial color="#25313e" roughness={0.88} />
        </mesh>
        {/* Work boot */}
        <mesh position={[0, -0.71, 0.028]} castShadow>
          <boxGeometry args={[0.115, 0.12, 0.22]} />
          <meshStandardMaterial color="#2c1f16" roughness={0.82} />
        </mesh>
        <mesh position={[0, -0.78, 0.03]}>
          <boxGeometry args={[0.12, 0.035, 0.23]} />
          <meshStandardMaterial color="#121211" roughness={0.9} />
        </mesh>
      </group>
      <group ref={rightLegRef} position={[0.09, 0.84, 0]}>
        <mesh position={[0, -0.35, 0]} castShadow>
          <capsuleGeometry args={[0.068, 0.58, 4, 8]} />
          <meshStandardMaterial color="#25313e" roughness={0.88} />
        </mesh>
        {/* Work boot */}
        <mesh position={[0, -0.71, 0.028]} castShadow>
          <boxGeometry args={[0.115, 0.12, 0.22]} />
          <meshStandardMaterial color="#2c1f16" roughness={0.82} />
        </mesh>
        <mesh position={[0, -0.78, 0.03]}>
          <boxGeometry args={[0.12, 0.035, 0.23]} />
          <meshStandardMaterial color="#121211" roughness={0.9} />
        </mesh>
      </group>

      {/* Waist belt */}
      <mesh position={[0, 0.89, 0]} scale={[1, 1, 0.68]}>
        <cylinderGeometry args={[0.15, 0.15, 0.06, 12]} />
        <meshStandardMaterial color="#1a1410" roughness={0.75} />
      </mesh>

      {/* Tapered trucker work jacket torso (wider shoulders, natural waist) */}
      <mesh position={[0, 1.15, 0]} scale={[1.05, 1, 0.68]} castShadow>
        <cylinderGeometry args={[0.185, 0.15, 0.48, 12]} />
        <meshStandardMaterial color="#293530" roughness={0.78} />
      </mesh>

      {/* Jacket collar & inner shirt */}
      <mesh position={[0, 1.39, 0]} scale={[1, 1, 0.78]}>
        <cylinderGeometry args={[0.088, 0.11, 0.06, 12]} />
        <meshStandardMaterial color="#1d2622" roughness={0.8} />
      </mesh>

      {/* Subtle hi-vis reflective shoulder/chest stripes visible above parcel */}
      {[-0.105, 0.105].map((sx, i) => (
        <mesh key={i} position={[sx, 1.27, 0.095]} rotation={[-0.12, 0, 0]}>
          <boxGeometry args={[0.036, 0.22, 0.03]} />
          <meshStandardMaterial
            color="#27d968"
            emissive="#27d968"
            emissiveIntensity={0.22}
            roughness={0.5}
          />
        </mesh>
      ))}

      {/* Articulated two-segment arms (shoulder -> upper arm -> bent forearm -> hands holding box sides) */}
      <group ref={leftArmRef} position={[-0.205, 1.32, 0.0]}>
        {/* Shoulder cap */}
        <mesh castShadow>
          <sphereGeometry args={[0.058, 8, 8]} />
          <meshStandardMaterial color="#293530" roughness={0.78} />
        </mesh>
        {/* Upper arm */}
        <mesh position={[0, -0.12, 0.02]} rotation={[-0.18, 0, 0]} castShadow>
          <capsuleGeometry args={[0.048, 0.2, 4, 8]} />
          <meshStandardMaterial color="#293530" roughness={0.8} />
        </mesh>
        {/* Forearm angled cleanly forward & slightly inward */}
        <group position={[0, -0.24, 0.05]} rotation={[-1.08, 0, 0.14]}>
          <mesh position={[0, -0.12, 0]} castShadow>
            <capsuleGeometry args={[0.044, 0.2, 4, 8]} />
            <meshStandardMaterial color="#293530" roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.25, 0]}>
            <sphereGeometry args={[0.046, 8, 8]} />
            <meshStandardMaterial color="#c0987c" roughness={0.72} />
          </mesh>
        </group>
      </group>

      <group ref={rightArmRef} position={[0.205, 1.32, 0.0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.058, 8, 8]} />
          <meshStandardMaterial color="#293530" roughness={0.78} />
        </mesh>
        <mesh position={[0, -0.12, 0.02]} rotation={[-0.18, 0, 0]} castShadow>
          <capsuleGeometry args={[0.048, 0.2, 4, 8]} />
          <meshStandardMaterial color="#293530" roughness={0.8} />
        </mesh>
        <group position={[0, -0.24, 0.05]} rotation={[-1.08, 0, -0.14]}>
          <mesh position={[0, -0.12, 0]} castShadow>
            <capsuleGeometry args={[0.044, 0.2, 4, 8]} />
            <meshStandardMaterial color="#293530" roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.25, 0]}>
            <sphereGeometry args={[0.046, 8, 8]} />
            <meshStandardMaterial color="#c0987c" roughness={0.72} />
          </mesh>
        </group>
      </group>

      {/* Live hand anchor in front of driver forearms (guarantees zero box clipping) */}
      <object3D ref={handAnchorRef} position={[0, 1.07, 0.42]} />

      {/* Neck */}
      <mesh position={[0, 1.44, 0]}>
        <cylinderGeometry args={[0.048, 0.056, 0.1, 10]} />
        <meshStandardMaterial color="#b99074" roughness={0.75} />
      </mesh>

      {/* Natural head + back hair */}
      <mesh position={[0, 1.56, 0]} scale={[0.92, 1.06, 0.96]} castShadow>
        <sphereGeometry args={[0.106, 14, 12]} />
        <meshStandardMaterial color="#c0987c" roughness={0.72} />
      </mesh>
      <mesh position={[0, 1.56, -0.022]} scale={[0.94, 1.02, 0.9]}>
        <sphereGeometry args={[0.104, 12, 10]} />
        <meshStandardMaterial color="#231c17" roughness={0.9} />
      </mesh>

      {/* Full baseball/trucker cap dome + forward visor brim (no crown poking through) */}
      <mesh position={[0, 1.59, 0]} scale={[0.96, 0.95, 1.02]}>
        <sphereGeometry args={[0.112, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
        <meshStandardMaterial color="#141916" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.592, 0.115]} rotation={[0.18, 0, 0]}>
        <boxGeometry args={[0.175, 0.018, 0.12]} />
        <meshStandardMaterial color="#141916" roughness={0.78} />
      </mesh>
      {/* Tiny green cap patch */}
      <mesh position={[0, 1.635, 0.1]}>
        <boxGeometry args={[0.042, 0.028, 0.014]} />
        <meshStandardMaterial
          color="#27d968"
          emissive="#27d968"
          emissiveIntensity={0.22}
        />
      </mesh>
    </group>
  );
}

function sampleRoadCurveXZ(samples = 120): Float32Array {
  const arr = new Float32Array((samples + 1) * 2);
  const pt = new THREE.Vector3();
  for (let i = 0; i <= samples; i++) {
    CORRIDOR_CURVE.getPointAt(i / samples, pt);
    arr[i * 2] = pt.x;
    arr[i * 2 + 1] = pt.z;
  }
  return arr;
}

/** Deterministic terrain elevation: strictly flat on roadways & stops, rolling berms beyond shoulders. */
function sampleTerrainHeight(
  wx: number,
  wz: number,
  roadSamples: Float32Array
): number {
  const inStopA = wx > -29.5 && wx < 1.5 && wz > -18.5 && wz < 4.5;
  const inStopB = wx > 15.5 && wx < 45.5 && wz > -18.5 && wz < 4.5;
  if (inStopA || inStopB) return 0;

  let minDistSq = Infinity;
  let nearestZ = wz;
  for (let i = 0; i < roadSamples.length; i += 2) {
    const dx = wx - roadSamples[i];
    const dz = wz - roadSamples[i + 1];
    const dSq = dx * dx + dz * dz;
    if (dSq < minDistSq) {
      minDistSq = dSq;
      nearestZ = roadSamples[i + 1];
    }
  }

  if (minDistSq < 4.4 * 4.4) return 0;

  const dist = Math.sqrt(minDistSq);
  const blend = smoothstep(4.4, 15.5, dist);
  const ridge =
    1.75 +
    Math.sin(wx * 0.08 + 0.5) * 1.15 +
    Math.cos(wz * 0.11 - 0.3) * 0.95 +
    Math.sin((wx + wz) * 0.045) * 1.1;

  // Rolling evergreen ridges behind north (-Z) corridor; subtle low verge on south camera side
  if (wz <= nearestZ) {
    return Math.max(0, ridge) * blend;
  }
  return Math.min(0.45, Math.max(0, ridge) * 0.15) * blend;
}

/** Builds undulating roadside terrain BufferGeometry while keeping roads & aprons level. */
function buildUndulatingTerrainGeometry(
  roadSamples: Float32Array,
  segX = 88,
  segZ = 56
): THREE.BufferGeometry {
  const width = 220;
  const depth = 150;
  const centerX = 6;
  const centerZ = -8;
  const geo = new THREE.PlaneGeometry(width, depth, segX, segZ);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const wx = pos.getX(i) + centerX;
    const wz = pos.getZ(i) + centerZ;
    const h = sampleTerrainHeight(wx, wz, roadSamples);
    pos.setXYZ(i, wx, h, wz);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Finds curve points across an X range and extrudes a W-beam guardrail + collects post transforms. */
function buildGuardrailRun(
  xMin: number,
  xMax: number,
  sideSign: 1 | -1,
  offsetDist: number,
  railY: number
): {
  railGeo: THREE.BufferGeometry | null;
  posts: Array<{ x: number; z: number; yaw: number }>;
} {
  const curveSamples = 180;
  const pt = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);

  const railPts: THREE.Vector3[] = [];
  const posts: Array<{ x: number; z: number; yaw: number }> = [];
  let postCounter = 0;

  for (let i = 0; i <= curveSamples; i++) {
    const s = i / curveSamples;
    CORRIDOR_CURVE.getPointAt(s, pt);
    if (pt.x < xMin || pt.x > xMax) continue;

    CORRIDOR_CURVE.getTangentAt(s, tangent).normalize();
    normal.crossVectors(up, tangent).normalize();

    const gx = pt.x + normal.x * sideSign * offsetDist;
    const gz = pt.z + normal.z * sideSign * offsetDist;
    railPts.push(new THREE.Vector3(gx, railY, gz));

    if (postCounter % 5 === 0) {
      posts.push({ x: gx, z: gz, yaw: Math.atan2(tangent.x, tangent.z) });
    }
    postCounter++;
  }

  if (railPts.length < 3) return { railGeo: null, posts: [] };

  const railCurve = new THREE.CatmullRomCurve3(railPts);
  const railGeo = new THREE.TubeGeometry(railCurve, railPts.length * 2, 0.065, 5, false);
  railGeo.scale(1, 1.8, 1); // Flatten slightly into W-beam profile horizontally
  return { railGeo, posts };
}

/** Background parked dry-van trailer nestled safely on auxiliary lot pad. */
function ParkedAuxTrailer({
  position,
  rotationY = 0,
  contactShadowTex = null,
}: {
  position: [number, number, number];
  rotationY?: number;
  contactShadowTex?: THREE.CanvasTexture | null;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {contactShadowTex ? (
        <mesh position={[0, 0.024, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.5, 7.6]} />
          <meshBasicMaterial
            map={contactShadowTex}
            transparent
            depthWrite={false}
            opacity={0.78}
          />
        </mesh>
      ) : null}
      {/* Dry-van container body */}
      <mesh position={[0, 2.08, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.76, 2.28, 6.8]} />
        <meshStandardMaterial color="#1f2522" roughness={0.56} metalness={0.28} />
      </mesh>
      {/* Roof aluminum cap */}
      <mesh position={[0, 3.24, 0]}>
        <boxGeometry args={[1.79, 0.06, 6.84]} />
        <meshStandardMaterial color="#87908b" roughness={0.38} metalness={0.62} />
      </mesh>
      {/* Subtle trim strip */}
      <mesh position={[-0.89, 2.0, 0]}>
        <boxGeometry args={[0.015, 0.06, 5.2]} />
        <meshStandardMaterial
          color="#27d968"
          emissive="#27d968"
          emissiveIntensity={0.14}
          roughness={0.5}
        />
      </mesh>
      {/* Landing gear legs */}
      {[-0.65, 0.65].map((lx, i) => (
        <mesh key={i} position={[lx, 0.45, 2.1]}>
          <boxGeometry args={[0.1, 0.9, 0.1]} />
          <meshStandardMaterial color="#141816" metalness={0.6} roughness={0.45} />
        </mesh>
      ))}
      {/* Rear tandem tires */}
      {[-2.1, -2.95].map((tz, zi) =>
        [-0.82, 0.82].map((tx, xi) => (
          <mesh
            key={`${zi}-${xi}`}
            position={[tx, 0.42, tz]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.42, 0.42, 0.24, 14]} />
            <meshStandardMaterial color="#131514" roughness={0.9} />
          </mesh>
        ))
      )}
    </group>
  );
}

/** Realistic Truck-Stop Architecture (Canopy, Building, Fuel Islands, Pylon Sign, Aux Lot). */
function TruckStopStation({
  buildingPos,
  canopyPos,
  bayOrigin,
  concreteTextures,
  contactShadowTex,
  auxTrailerPos,
  auxTrailerYaw = Math.PI / 2,
  pylonPos,
  isDestination = false,
  isMobile = false,
}: {
  buildingPos: THREE.Vector3;
  canopyPos: THREE.Vector3;
  bayOrigin: THREE.Vector3;
  concreteTextures: PBRTextureSet | null;
  contactShadowTex: THREE.CanvasTexture | null;
  auxTrailerPos: [number, number, number];
  auxTrailerYaw?: number;
  pylonPos: [number, number, number];
  isDestination?: boolean;
  isMobile?: boolean;
}) {
  return (
    <group>
      {/* Main Concrete Apron with subtle slab patina */}
      <mesh
        position={[canopyPos.x, 0.018, canopyPos.z + 3.6]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[24.5, 14.5]} />
        <meshStandardMaterial
          color={concreteTextures ? "#ffffff" : "#1e2420"}
          map={concreteTextures?.map ?? null}
          roughnessMap={concreteTextures?.roughnessMap ?? null}
          bumpMap={concreteTextures?.bumpMap ?? null}
          bumpScale={0.018}
          roughness={0.9}
          metalness={0.05}
        />
      </mesh>

      {/* Auxiliary Parking Apron Extension beside station for background trailer */}
      <mesh
        position={[auxTrailerPos[0], 0.017, auxTrailerPos[2]]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[9.6, 5.2]} />
        <meshStandardMaterial
          color={concreteTextures ? "#ffffff" : "#1b201d"}
          map={concreteTextures?.map ?? null}
          roughness={0.92}
        />
      </mesh>

      {/* Raised concrete passenger-side handoff island right beside the parked truck */}
      <mesh position={[canopyPos.x + 0.6, 0.04, -0.15]} receiveShadow>
        <boxGeometry args={[10.5, 0.08, 1.75]} />
        <meshStandardMaterial
          color={concreteTextures ? "#d8deda" : "#242b27"}
          map={concreteTextures?.map ?? null}
          roughness={0.86}
          metalness={0.05}
        />
      </mesh>
      {/* Safety bollards at ends of handoff island with safety-yellow tops */}
      {[-4.6, 4.6].map((bx, i) => (
        <group key={i} position={[canopyPos.x + 0.6 + bx, 0, -0.15]}>
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.075, 0.085, 0.78, 10]} />
            <meshStandardMaterial color="#303832" metalness={0.5} roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.82, 0]}>
            <cylinderGeometry args={[0.078, 0.078, 0.09, 10]} />
            <meshStandardMaterial
              color={isDestination ? "#27d968" : "#d9a441"}
              roughness={0.4}
            />
          </mesh>
        </group>
      ))}

      {/* Painted parking bay lines + concrete wheel stop around main bay (z = -2.5) */}
      {[-1.35, 1.35].map((zOff, i) => (
        <mesh
          key={i}
          position={[bayOrigin.x - 2.0, 0.025, bayOrigin.z + zOff]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[12.4, 0.1]} />
          <meshStandardMaterial
            color={isDestination ? "#27d968" : "#c7ceca"}
            emissive={isDestination ? "#27d968" : "#000000"}
            emissiveIntensity={isDestination ? 0.18 : 0}
            roughness={0.75}
          />
        </mesh>
      ))}

      {/* Illuminated Vertical Highway Pylon / Travel Plaza Sign Totem */}
      <group position={pylonPos}>
        <mesh position={[0, 3.0, 0]} castShadow={!isMobile}>
          <boxGeometry args={[0.42, 6.0, 0.34]} />
          <meshStandardMaterial color="#181e1a" metalness={0.62} roughness={0.38} />
        </mesh>
        {/* Top backlit sign header box */}
        <mesh position={[0, 5.45, 0.08]}>
          <boxGeometry args={[1.65, 1.05, 0.38]} />
          <meshStandardMaterial color="#121a15" metalness={0.35} roughness={0.4} />
        </mesh>
        <mesh position={[0, 5.45, 0.28]}>
          <boxGeometry args={[1.45, 0.84, 0.02]} />
          <meshStandardMaterial
            color="#e8efe9"
            emissive="#cde8d6"
            emissiveIntensity={0.85}
            roughness={0.25}
          />
        </mesh>
        <mesh position={[0, 5.45, 0.295]}>
          <boxGeometry args={[1.28, 0.16, 0.02]} />
          <meshStandardMaterial
            color="#27d968"
            emissive="#27d968"
            emissiveIntensity={0.7}
          />
        </mesh>
        {/* Lower station availability price-style amber glow bars */}
        <mesh position={[0, 4.3, 0.2]}>
          <boxGeometry args={[1.2, 0.6, 0.16]} />
          <meshStandardMaterial
            color="#1c221e"
            emissive="#d99a4e"
            emissiveIntensity={0.22}
          />
        </mesh>
      </group>

      {/* Overhead illuminated fuel/handoff canopy */}
      <group position={[canopyPos.x, 0, canopyPos.z]}>
        <mesh position={[0, 4.15, 0]} castShadow={!isMobile} receiveShadow>
          <boxGeometry args={[14.0, 0.44, 5.4]} />
          <meshStandardMaterial color="#171d19" roughness={0.52} metalness={0.42} />
        </mesh>
        <mesh position={[0, 4.16, 2.715]}>
          <boxGeometry args={[14.02, 0.085, 0.03]} />
          <meshStandardMaterial
            color="#27d968"
            emissive="#27d968"
            emissiveIntensity={0.35}
            roughness={0.38}
          />
        </mesh>
        {[-4.0, 0, 4.0].map((xOff, i) => (
          <mesh key={i} position={[xOff, 3.92, 0]}>
            <boxGeometry args={[2.2, 0.02, 1.0]} />
            <meshStandardMaterial
              color="#fff6e6"
              emissive="#ffefd2"
              emissiveIntensity={2.0}
            />
          </mesh>
        ))}

        {/* Steel columns, concrete pump islands, diesel dispensers & screens */}
        {[-4.2, 0, 4.2].map((cx, i) => (
          <group key={i} position={[cx, 0, 0]}>
            {contactShadowTex ? (
              <mesh position={[0, 0.022, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[1.8, 1.4]} />
                <meshBasicMaterial
                  map={contactShadowTex}
                  transparent
                  depthWrite={false}
                  opacity={0.68}
                />
              </mesh>
            ) : null}
            <mesh position={[0, 2.0, 0]} castShadow={!isMobile}>
              <boxGeometry args={[0.26, 4.0, 0.26]} />
              <meshStandardMaterial color="#252c28" metalness={0.62} roughness={0.36} />
            </mesh>
            <mesh position={[0, 0.1, 0]}>
              <boxGeometry args={[1.2, 0.2, 0.78]} />
              <meshStandardMaterial color="#242a26" roughness={0.85} />
            </mesh>
            <mesh position={[0.38, 0.78, 0]}>
              <boxGeometry args={[0.44, 1.18, 0.46]} />
              <meshStandardMaterial color="#1b221e" metalness={0.42} roughness={0.46} />
            </mesh>
            {/* Glowing pump UI display screen */}
            <mesh position={[0.38, 0.96, 0.236]}>
              <boxGeometry args={[0.24, 0.18, 0.01]} />
              <meshStandardMaterial
                color="#9ce4b8"
                emissive="#47c47a"
                emissiveIntensity={0.65}
              />
            </mesh>
            {/* Coiled black fueling hose */}
            <mesh position={[0.62, 0.72, 0]} rotation={[0, 0, 0.18]}>
              <torusGeometry args={[0.16, 0.022, 6, 12, Math.PI * 1.1]} />
              <meshStandardMaterial color="#0d0f0e" roughness={0.85} />
            </mesh>
          </group>
        ))}

        {/* Warm canopy downlight illuminating truck & handoff island */}
        <pointLight
          position={[0, 3.8, 3.4]}
          color="#ffedd0"
          intensity={isMobile ? 18 : 26}
          distance={21}
          decay={2}
        />
      </group>

      {/* Architectural Truck-Stop Station Building */}
      <group position={[buildingPos.x, 0, buildingPos.z]}>
        {contactShadowTex ? (
          <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[14.8, 6.0]} />
            <meshBasicMaterial
              map={contactShadowTex}
              transparent
              depthWrite={false}
              opacity={0.72}
            />
          </mesh>
        ) : null}

        <mesh position={[0, 1.9, 0]} castShadow={!isMobile} receiveShadow>
          <boxGeometry args={[13.2, 3.8, 4.4]} />
          <meshStandardMaterial color="#131815" roughness={0.84} metalness={0.14} />
        </mesh>
        <mesh position={[0, 3.88, 0]}>
          <boxGeometry args={[13.5, 0.18, 4.7]} />
          <meshStandardMaterial color="#1d2420" roughness={0.55} metalness={0.38} />
        </mesh>

        {/* Rooftop industrial HVAC units */}
        {[-3.8, 3.4].map((hx, i) => (
          <group key={i} position={[hx, 4.22, -0.3]}>
            <mesh castShadow={!isMobile}>
              <boxGeometry args={[1.6, 0.52, 1.25]} />
              <meshStandardMaterial color="#252c28" metalness={0.45} roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.27, 0]}>
              <cylinderGeometry args={[0.42, 0.42, 0.04, 10]} />
              <meshStandardMaterial color="#111512" roughness={0.7} />
            </mesh>
          </group>
        ))}

        {/* Recessed glass storefront bay with dark steel mullions */}
        <mesh position={[0, 1.45, 2.21]}>
          <boxGeometry args={[9.2, 1.9, 0.04]} />
          <meshStandardMaterial
            color="#3d3528"
            emissive="#d99a4e"
            emissiveIntensity={0.52}
            roughness={0.22}
            metalness={0.15}
          />
        </mesh>
        {[-4.6, -2.3, 0, 2.3, 4.6].map((mx, i) => (
          <mesh key={i} position={[mx, 1.45, 2.24]}>
            <boxGeometry args={[0.1, 1.96, 0.06]} />
            <meshStandardMaterial color="#141916" metalness={0.5} roughness={0.4} />
          </mesh>
        ))}
        <mesh position={[0, 1.95, 2.24]}>
          <boxGeometry args={[9.3, 0.08, 0.06]} />
          <meshStandardMaterial color="#141916" metalness={0.5} roughness={0.4} />
        </mesh>

        {/* Warm architectural exterior wall-pack sconces flanking storefront */}
        {[-5.5, 5.5].map((sx, i) => (
          <mesh key={i} position={[sx, 2.8, 2.22]}>
            <boxGeometry args={[0.22, 0.16, 0.1]} />
            <meshStandardMaterial
              color="#ffe9c2"
              emissive="#ffd699"
              emissiveIntensity={1.6}
            />
          </mesh>
        ))}

        {/* Exterior ice chest & stacked wooden shipping pallets beside storefront */}
        <mesh position={[5.4, 0.55, 2.68]}>
          <boxGeometry args={[1.3, 1.05, 0.72]} />
          <meshStandardMaterial color="#27302b" metalness={0.3} roughness={0.5} />
        </mesh>
        <group position={[-5.6, 0, 2.65]}>
          {[0.08, 0.24].map((py, i) => (
            <mesh key={i} position={[0, py, 0]}>
              <boxGeometry args={[1.05, 0.12, 0.95]} />
              <meshStandardMaterial color="#594530" roughness={0.88} />
            </mesh>
          ))}
        </group>

        {/* Entrance canopy overhang */}
        <mesh position={[0, 2.55, 2.72]}>
          <boxGeometry args={[9.8, 0.14, 1.05]} />
          <meshStandardMaterial color="#1c231f" metalness={0.48} roughness={0.4} />
        </mesh>
      </group>

      {/* Parked background sleeper/freight trailer tucked in auxiliary stall */}
      <ParkedAuxTrailer
        position={auxTrailerPos}
        rotationY={auxTrailerYaw}
        contactShadowTex={contactShadowTex}
      />
    </group>
  );
}

/**
 * Full 3D Highway Environment:
 * Atmospheric horizon dome, undulating woodland terrain berms, PBR damp asphalt
 * with worn tire tracks, galvanized steel guardrails, interstate highway signage,
 * cantilevered lamp posts with road pools, multi-scale conifers, and detailed Truck Stops A & B.
 */
export function HighwayEnvironment({
  dampedProgressRef,
  driverHandsWorldPosRef,
  isMobile = false,
}: HighwayEnvironmentProps) {
  const laneDashRef = useRef<THREE.InstancedMesh>(null);
  const treeTrunkRef = useRef<THREE.InstancedMesh>(null);
  const treeLowerRef = useRef<THREE.InstancedMesh>(null);
  const treeUpperRef = useRef<THREE.InstancedMesh>(null);
  const boulderRef = useRef<THREE.InstancedMesh>(null);
  const guardPostRef = useRef<THREE.InstancedMesh>(null);
  const reflectorRef = useRef<THREE.InstancedMesh>(null);

  const roadSamples = useMemo(() => sampleRoadCurveXZ(120), []);

  const textures = useMemo(() => {
    if (typeof document === "undefined") {
      return {
        asphalt: null,
        gravel: null,
        ground: null,
        concrete: null,
        contactShadow: null,
        sky: null,
        roadPool: null,
        signA: null,
        signB: null,
      };
    }
    return {
      asphalt: createAsphaltPBRTextures(),
      gravel: createGravelPBRTextures(),
      ground: createGroundPBRTextures(),
      concrete: createConcretePBRTextures(),
      contactShadow: createContactShadowTexture(),
      sky: createNightSkyTexture(),
      roadPool: createRoadLightPoolTexture(),
      signA: createHighwaySignTexture(
        "TRUCK STOP A",
        "HANDOFF BAY · AHEAD",
        "HUB A"
      ),
      signB: createHighwaySignTexture(
        "TRUCK STOP B",
        "DESTINATION BAY · RIGHT",
        "EXIT 42"
      ),
    };
  }, []);

  const lampPosts = useMemo(() => {
    const items: Array<{
      x: number;
      z: number;
      yaw: number;
      hasPointLight: boolean;
    }> = [];
    const totalCandidates = isMobile ? 12 : 17;
    const pt = new THREE.Vector3();
    const tangent = new THREE.Vector3();
    const normal = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);

    let activeIdx = 0;
    for (let i = 0; i < totalCandidates; i++) {
      const s = 0.04 + (i / (totalCandidates - 1)) * 0.92;
      CORRIDOR_CURVE.getPointAt(s, pt);

      // Keep clear of Truck Stop A & B illuminated canopies/buildings
      if (
        Math.abs(pt.x - TRUCK_STOP_A.canopyPos.x) < 10.5 ||
        Math.abs(pt.x - TRUCK_STOP_B.canopyPos.x) < 10.5
      ) {
        continue;
      }

      CORRIDOR_CURVE.getTangentAt(s, tangent).normalize();
      normal.crossVectors(up, tangent).normalize();

      const offset = 3.7;
      items.push({
        x: pt.x + normal.x * offset,
        z: pt.z + normal.z * offset,
        yaw: Math.atan2(-normal.x, -normal.z),
        hasPointLight: isMobile ? activeIdx % 3 === 0 : activeIdx % 2 === 0,
      });
      activeIdx++;
    }
    return items;
  }, [isMobile]);

  const signAnchors = useMemo(() => {
    const calcSign = (s: number) => {
      const pt = CORRIDOR_CURVE.getPointAt(s);
      const tangent = CORRIDOR_CURVE.getTangentAt(s).normalize();
      const up = new THREE.Vector3(0, 1, 0);
      const normal = new THREE.Vector3().crossVectors(up, tangent).normalize();
      const x = pt.x + normal.x * 5.2;
      const z = pt.z + normal.z * 5.2;
      const y = sampleTerrainHeight(x, z, roadSamples);
      return {
        x,
        y,
        z,
        // Face slightly toward south-west so camera and oncoming traffic read signage clearly
        yaw: Math.atan2(-tangent.x * 0.5 - normal.x * 0.85, -tangent.z * 0.5 - normal.z * 0.85),
      };
    };
    return {
      signA: calcSign(0.11),
      signB: calcSign(0.65),
    };
  }, [roadSamples]);

  const terrainGeo = useMemo(
    () =>
      buildUndulatingTerrainGeometry(
        roadSamples,
        isMobile ? 64 : 92,
        isMobile ? 42 : 58
      ),
    [roadSamples, isMobile]
  );

  const roadGeo = useMemo(
    () => buildRoadRibbonGeometry(CORRIDOR_CURVE, 4.8, isMobile ? 96 : 160, 0.015),
    [isMobile]
  );
  const shoulderGeo = useMemo(
    () => buildRoadRibbonGeometry(CORRIDOR_CURVE, 6.8, isMobile ? 80 : 128, 0.005),
    [isMobile]
  );

  const guardrails = useMemo(() => {
    const runs = [
      buildGuardrailRun(-41, -26.5, 1, 3.25, 0.58),
      buildGuardrailRun(-4.5, 21.5, 1, 3.25, 0.58),
      buildGuardrailRun(43.5, 57.5, 1, 3.25, 0.58),
      buildGuardrailRun(-3.0, 20.0, -1, 3.25, 0.5),
    ];
    const allPosts = runs.flatMap((r) => r.posts);
    const railGeos = runs
      .map((r) => r.railGeo)
      .filter((g): g is THREE.BufferGeometry => g !== null);
    return { railGeos, allPosts };
  }, []);

  const { leftEdgeTubeGeo, rightEdgeTubeGeo } = useMemo(() => {
    const leftPts: THREE.Vector3[] = [];
    const rightPts: THREE.Vector3[] = [];
    const steps = isMobile ? 56 : 96;
    const up = new THREE.Vector3(0, 1, 0);
    const tangent = new THREE.Vector3();
    const normal = new THREE.Vector3();
    const halfEdgeOffset = 2.38;

    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const center = CORRIDOR_CURVE.getPointAt(s);
      CORRIDOR_CURVE.getTangentAt(s, tangent).normalize();
      normal.crossVectors(up, tangent).normalize();

      leftPts.push(
        new THREE.Vector3(
          center.x + normal.x * halfEdgeOffset,
          center.y + 0.032,
          center.z + normal.z * halfEdgeOffset
        )
      );
      rightPts.push(
        new THREE.Vector3(
          center.x - normal.x * halfEdgeOffset,
          center.y + 0.032,
          center.z - normal.z * halfEdgeOffset
        )
      );
    }

    const leftCurve = new THREE.CatmullRomCurve3(leftPts);
    const rightCurve = new THREE.CatmullRomCurve3(rightPts);
    const segs = isMobile ? 64 : 112;
    return {
      leftEdgeTubeGeo: new THREE.TubeGeometry(leftCurve, segs, 0.022, 5, false),
      rightEdgeTubeGeo: new THREE.TubeGeometry(rightCurve, segs, 0.022, 5, false),
    };
  }, [isMobile]);

  const dashCount = isMobile ? 38 : 62;
  const treeCount = isMobile ? 34 : 64;
  const boulderCount = isMobile ? 16 : 28;
  const guardPostCount = guardrails.allPosts.length;

  useEffect(() => {
    const dummy = new THREE.Object3D();
    const pt = new THREE.Vector3();
    const tangent = new THREE.Vector3();
    const normal = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);

    if (laneDashRef.current) {
      for (let i = 0; i < dashCount; i++) {
        const s = (i + 0.5) / dashCount;
        CORRIDOR_CURVE.getPointAt(s, pt);
        CORRIDOR_CURVE.getTangentAt(s, tangent).normalize();
        dummy.position.set(pt.x, 0.025, pt.z);
        dummy.rotation.set(0, Math.atan2(tangent.x, tangent.z), 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        laneDashRef.current.setMatrixAt(i, dummy.matrix);
      }
      laneDashRef.current.instanceMatrix.needsUpdate = true;
    }

    if (guardPostRef.current && reflectorRef.current) {
      for (let i = 0; i < guardPostCount; i++) {
        const gp = guardrails.allPosts[i];
        dummy.position.set(gp.x, 0.34, gp.z);
        dummy.rotation.set(0, gp.yaw, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        guardPostRef.current.setMatrixAt(i, dummy.matrix);

        dummy.position.set(gp.x, 0.72, gp.z);
        dummy.updateMatrix();
        reflectorRef.current.setMatrixAt(i, dummy.matrix);
      }
      guardPostRef.current.instanceMatrix.needsUpdate = true;
      reflectorRef.current.instanceMatrix.needsUpdate = true;
    }

    if (treeTrunkRef.current && treeLowerRef.current && treeUpperRef.current) {
      let placed = 0;
      for (let i = 0; i < treeCount * 2 && placed < treeCount; i++) {
        const hashA = ((i * 73 + 19) % 100) / 100;
        const hashB = ((i * 41 + 7) % 100) / 100;
        const hashC = ((i * 59 + 13) % 100) / 100;
        const s = (i / (treeCount * 2)) * 0.96 + 0.02;
        CORRIDOR_CURVE.getPointAt(s, pt);
        CORRIDOR_CURVE.getTangentAt(s, tangent).normalize();
        normal.crossVectors(up, tangent).normalize();

        const depthDist = 7.4 + hashA * 22.0;
        const tx = pt.x + normal.x * depthDist + (hashB - 0.5) * 3.8;
        const tz = pt.z + normal.z * depthDist;

        // Clear station plazas, parked trailers, and buildings cleanly
        const nearStopA = tx > -29.5 && tx < 1.5 && tz > -18.5;
        const nearStopB = tx > 15.5 && tx < 45.5 && tz > -18.5;
        if (nearStopA || nearStopB) continue;

        const groundY = sampleTerrainHeight(tx, tz, roadSamples);
        const scale = 0.75 + hashC * 1.05;
        const yaw = hashA * Math.PI * 2;

        dummy.position.set(tx, groundY + 0.72 * scale, tz);
        dummy.rotation.set(0, yaw, 0);
        dummy.scale.set(scale, scale, scale);
        dummy.updateMatrix();
        treeTrunkRef.current.setMatrixAt(placed, dummy.matrix);

        dummy.position.set(tx, groundY + 2.08 * scale, tz);
        dummy.rotation.set(0, yaw + 0.4, 0);
        dummy.scale.set(scale, scale, scale);
        dummy.updateMatrix();
        treeLowerRef.current.setMatrixAt(placed, dummy.matrix);

        dummy.position.set(tx, groundY + 3.35 * scale, tz);
        dummy.rotation.set(0, yaw + 1.1, 0);
        dummy.scale.set(scale, scale, scale);
        dummy.updateMatrix();
        treeUpperRef.current.setMatrixAt(placed, dummy.matrix);

        placed++;
      }
      treeTrunkRef.current.count = placed;
      treeLowerRef.current.count = placed;
      treeUpperRef.current.count = placed;
      treeTrunkRef.current.instanceMatrix.needsUpdate = true;
      treeLowerRef.current.instanceMatrix.needsUpdate = true;
      treeUpperRef.current.instanceMatrix.needsUpdate = true;
    }

    if (boulderRef.current) {
      let bPlaced = 0;
      for (let i = 0; i < boulderCount * 2 && bPlaced < boulderCount; i++) {
        const hashA = ((i * 53 + 11) % 100) / 100;
        const hashB = ((i * 89 + 23) % 100) / 100;
        const s = (i / (boulderCount * 2)) * 0.94 + 0.03;
        CORRIDOR_CURVE.getPointAt(s, pt);
        CORRIDOR_CURVE.getTangentAt(s, tangent).normalize();
        normal.crossVectors(up, tangent).normalize();

        const sideOffset = 4.6 + hashA * 7.5;
        const bx = pt.x + normal.x * sideOffset;
        const bz = pt.z + normal.z * sideOffset;

        const nearStopA = bx > -29.5 && bx < 1.5 && bz > -18.5;
        const nearStopB = bx > 15.5 && bx < 45.5 && bz > -18.5;
        if (nearStopA || nearStopB) continue;

        const by = sampleTerrainHeight(bx, bz, roadSamples);
        const sx = 0.45 + hashB * 0.7;
        const sy = 0.25 + hashA * 0.35;

        dummy.position.set(bx, by + sy * 0.45, bz);
        dummy.rotation.set(hashA * 0.5, hashB * Math.PI * 2, 0);
        dummy.scale.set(sx, sy, sx * 0.85);
        dummy.updateMatrix();
        boulderRef.current.setMatrixAt(bPlaced, dummy.matrix);
        bPlaced++;
      }
      boulderRef.current.count = bPlaced;
      boulderRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [
    dashCount,
    treeCount,
    boulderCount,
    guardPostCount,
    guardrails,
    roadSamples,
  ]);

  useEffect(() => {
    return () => {
      terrainGeo.dispose();
      roadGeo.dispose();
      shoulderGeo.dispose();
      leftEdgeTubeGeo.dispose();
      rightEdgeTubeGeo.dispose();
      guardrails.railGeos.forEach((g) => g.dispose());
      textures.asphalt?.dispose();
      textures.gravel?.dispose();
      textures.ground?.dispose();
      textures.concrete?.dispose();
      textures.contactShadow?.dispose();
      textures.sky?.dispose();
      textures.roadPool?.dispose();
      textures.signA?.dispose();
      textures.signB?.dispose();
    };
  }, [
    terrainGeo,
    roadGeo,
    shoulderGeo,
    leftEdgeTubeGeo,
    rightEdgeTubeGeo,
    guardrails,
    textures,
  ]);

  return (
    <group>
      {/* Atmospheric night/dusk gradient sky dome eliminating flat black void */}
      {textures.sky ? (
        <mesh position={[8, -8, -4]} scale={[-1, 1, 1]}>
          <sphereGeometry args={[145, 24, 16]} />
          <meshBasicMaterial
            map={textures.sky}
            side={THREE.BackSide}
            depthWrite={false}
            fog={false}
          />
        </mesh>
      ) : null}

      {/* Undulating natural roadside terrain with ground PBR texture */}
      <mesh geometry={terrainGeo} receiveShadow>
        <meshStandardMaterial
          color={textures.ground ? "#ffffff" : "#101812"}
          map={textures.ground?.map ?? null}
          roughnessMap={textures.ground?.roughnessMap ?? null}
          bumpMap={textures.ground?.bumpMap ?? null}
          bumpScale={0.04}
          roughness={0.94}
          metalness={0.02}
        />
      </mesh>

      {/* Textured crushed-gravel highway shoulders */}
      <mesh geometry={shoulderGeo} receiveShadow>
        <meshStandardMaterial
          color={textures.gravel ? "#ffffff" : "#171b18"}
          map={textures.gravel?.map ?? null}
          roughnessMap={textures.gravel?.roughnessMap ?? null}
          bumpMap={textures.gravel?.bumpMap ?? null}
          bumpScale={0.035}
          roughness={0.92}
          metalness={0.02}
        />
      </mesh>

      {/* Damp worn asphalt highway surface with specular wheel-track sheen */}
      <mesh geometry={roadGeo} receiveShadow>
        <meshStandardMaterial
          color={textures.asphalt ? "#ffffff" : "#1c221e"}
          map={textures.asphalt?.map ?? null}
          roughnessMap={textures.asphalt?.roughnessMap ?? null}
          bumpMap={textures.asphalt?.bumpMap ?? null}
          bumpScale={0.025}
          roughness={0.9}
          metalness={0.12}
        />
      </mesh>

      {/* Continuous brushed galvanized steel highway guardrails */}
      {guardrails.railGeos.map((railGeo, i) => (
        <mesh key={i} geometry={railGeo} castShadow={!isMobile}>
          <meshStandardMaterial color="#4e5852" metalness={0.72} roughness={0.38} />
        </mesh>
      ))}
      <instancedMesh
        ref={guardPostRef}
        args={[undefined, undefined, Math.max(1, guardPostCount)]}
      >
        <boxGeometry args={[0.08, 0.72, 0.08]} />
        <meshStandardMaterial color="#2a312d" metalness={0.65} roughness={0.45} />
      </instancedMesh>
      <instancedMesh
        ref={reflectorRef}
        args={[undefined, undefined, Math.max(1, guardPostCount)]}
      >
        <boxGeometry args={[0.045, 0.06, 0.045]} />
        <meshStandardMaterial
          color="#f4f6f2"
          emissive="#d9e6dd"
          emissiveIntensity={0.48}
        />
      </instancedMesh>

      {/* Interstate green reflective highway signs approaching Stops A & B */}
      {[
        { anchor: signAnchors.signA, tex: textures.signA },
        { anchor: signAnchors.signB, tex: textures.signB },
      ].map(({ anchor, tex }, idx) => (
        <group
          key={idx}
          position={[anchor.x, anchor.y, anchor.z]}
          rotation={[0, anchor.yaw, 0]}
        >
          {[-0.95, 0.95].map((px, i) => (
            <mesh key={i} position={[px, 2.0, 0]} castShadow={!isMobile}>
              <cylinderGeometry args={[0.055, 0.065, 4.0, 8]} />
              <meshStandardMaterial color="#3c443f" metalness={0.7} roughness={0.38} />
            </mesh>
          ))}
          <mesh position={[0, 3.35, 0.06]} castShadow={!isMobile}>
            <boxGeometry args={[2.8, 1.24, 0.08]} />
            <meshStandardMaterial color="#0e3a23" metalness={0.2} roughness={0.5} />
          </mesh>
          {tex ? (
            <mesh position={[0, 3.35, 0.105]}>
              <planeGeometry args={[2.7, 1.18]} />
              <meshStandardMaterial
                map={tex}
                emissiveMap={tex}
                emissive="#ffffff"
                emissiveIntensity={0.22}
                roughness={0.35}
                metalness={0.1}
              />
            </mesh>
          ) : null}
        </group>
      ))}

      {/* Restrained green highway edge guides framing the corridor curve */}
      <mesh geometry={leftEdgeTubeGeo}>
        <meshStandardMaterial
          color="#27d968"
          emissive="#27d968"
          emissiveIntensity={0.28}
          transparent
          opacity={0.42}
          roughness={0.45}
        />
      </mesh>
      <mesh geometry={rightEdgeTubeGeo}>
        <meshStandardMaterial
          color="#27d968"
          emissive="#27d968"
          emissiveIntensity={0.28}
          transparent
          opacity={0.42}
          roughness={0.45}
        />
      </mesh>

      {/* Dashed highway lane markings */}
      <instancedMesh ref={laneDashRef} args={[undefined, undefined, dashCount]}>
        <boxGeometry args={[0.1, 0.01, 0.72]} />
        <meshStandardMaterial color="#b4bcb7" roughness={0.75} />
      </instancedMesh>

      {/* Cantilevered highway lamp posts along north shoulder + soft asphalt light pools */}
      {lampPosts.map((lamp, idx) => (
        <group
          key={idx}
          position={[lamp.x, 0, lamp.z]}
          rotation={[0, lamp.yaw, 0]}
        >
          <mesh position={[0, 0.08, 0]}>
            <cylinderGeometry args={[0.16, 0.2, 0.16, 10]} />
            <meshStandardMaterial color="#1f2522" metalness={0.65} roughness={0.42} />
          </mesh>
          <mesh position={[0, 2.7, 0]} castShadow={!isMobile}>
            <cylinderGeometry args={[0.052, 0.082, 5.25, 8]} />
            <meshStandardMaterial color="#272e2a" metalness={0.68} roughness={0.38} />
          </mesh>
          <mesh position={[0, 5.34, 0.72]} rotation={[-0.14, 0, 0]}>
            <boxGeometry args={[0.065, 0.065, 1.55]} />
            <meshStandardMaterial color="#272e2a" metalness={0.68} roughness={0.38} />
          </mesh>
          <mesh position={[0, 5.42, 1.46]}>
            <boxGeometry args={[0.26, 0.08, 0.5]} />
            <meshStandardMaterial color="#1c221f" metalness={0.55} roughness={0.4} />
          </mesh>
          <mesh position={[0, 5.37, 1.46]}>
            <boxGeometry args={[0.18, 0.02, 0.36]} />
            <meshStandardMaterial
              color="#fff4de"
              emissive="#ffe2ad"
              emissiveIntensity={2.8}
              roughness={0.2}
            />
          </mesh>
          {textures.roadPool ? (
            <mesh
              position={[0, 0.023, 2.25]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <planeGeometry args={[6.4, 5.2]} />
              <meshBasicMaterial
                map={textures.roadPool}
                transparent
                depthWrite={false}
                blending={THREE.AdditiveBlending}
                opacity={0.78}
              />
            </mesh>
          ) : null}
          {lamp.hasPointLight ? (
            <pointLight
              position={[0, 5.05, 1.85]}
              color="#ffe6bd"
              intensity={isMobile ? 9.5 : 13}
              distance={22}
              decay={2}
            />
          ) : null}
        </group>
      ))}

      {/* Realistic multi-scale evergreen pines planted across undulating ridges */}
      <instancedMesh ref={treeTrunkRef} args={[undefined, undefined, treeCount]}>
        <cylinderGeometry args={[0.11, 0.17, 1.5, 6]} />
        <meshStandardMaterial color="#211a15" roughness={0.94} />
      </instancedMesh>
      <instancedMesh
        ref={treeLowerRef}
        args={[undefined, undefined, treeCount]}
        castShadow={!isMobile}
      >
        <coneGeometry args={[1.18, 2.35, 7]} />
        <meshStandardMaterial color="#102116" roughness={0.92} />
      </instancedMesh>
      <instancedMesh
        ref={treeUpperRef}
        args={[undefined, undefined, treeCount]}
        castShadow={!isMobile}
      >
        <coneGeometry args={[0.84, 2.05, 7]} />
        <meshStandardMaterial color="#152a1c" roughness={0.9} />
      </instancedMesh>

      {/* Low dark basalt roadside boulders anchored along shoulders & slopes */}
      <instancedMesh ref={boulderRef} args={[undefined, undefined, boulderCount]}>
        <dodecahedronGeometry args={[0.7, 0]} />
        <meshStandardMaterial color="#1d221f" roughness={0.94} metalness={0.04} />
      </instancedMesh>

      {/* TRUCK STOP A (Origin Travel Plaza) */}
      <TruckStopStation
        buildingPos={TRUCK_STOP_A.buildingPos}
        canopyPos={TRUCK_STOP_A.canopyPos}
        bayOrigin={TRUCK_STOP_A.bayOrigin}
        concreteTextures={textures.concrete}
        contactShadowTex={textures.contactShadow}
        auxTrailerPos={[-4.6, 0, -10.8]}
        auxTrailerYaw={Math.PI * 0.5}
        pylonPos={[-25.6, 0, -8.5]}
        isMobile={isMobile}
      />
      <StationPerson
        position={[
          TRUCK_STOP_A.shipperPos.x,
          TRUCK_STOP_A.shipperPos.y,
          TRUCK_STOP_A.shipperPos.z,
        ]}
        rotationY={Math.PI + 0.42}
        coatColor="#445261"
        pantsColor="#232c38"
        showCap={false}
        contactShadowTex={textures.contactShadow}
      />

      {/* TRUCK STOP B (Destination Travel Plaza) */}
      <TruckStopStation
        buildingPos={TRUCK_STOP_B.buildingPos}
        canopyPos={TRUCK_STOP_B.canopyPos}
        bayOrigin={TRUCK_STOP_B.bayOrigin}
        concreteTextures={textures.concrete}
        contactShadowTex={textures.contactShadow}
        auxTrailerPos={[21.2, 0, -10.8]}
        auxTrailerYaw={-Math.PI * 0.5}
        pylonPos={[42.2, 0, -8.5]}
        isDestination
        isMobile={isMobile}
      />
      <StationPerson
        position={[
          TRUCK_STOP_B.receiverPos.x,
          TRUCK_STOP_B.receiverPos.y,
          TRUCK_STOP_B.receiverPos.z,
        ]}
        rotationY={Math.PI + 0.42}
        coatColor="#6a5646"
        pantsColor="#252f3d"
        showCap={false}
        hairColor="#2b211a"
        contactShadowTex={textures.contactShadow}
      />

      {/* Single animated truck driver exiting cab pilot seat at Stop A & Stop B */}
      <AnimatedDriver
        dampedProgressRef={dampedProgressRef}
        driverHandsWorldPosRef={driverHandsWorldPosRef}
        contactShadowTex={textures.contactShadow}
      />

      {/* Dedicated warm key light illuminating the final hero truck & driver */}
      <pointLight
        position={[HERO_KEY_LIGHT_POS.x, HERO_KEY_LIGHT_POS.y, HERO_KEY_LIGHT_POS.z]}
        color="#fff1da"
        intensity={isMobile ? 34 : 48}
        distance={26}
        decay={1.8}
      />
    </group>
  );
}

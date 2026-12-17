"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { buildMergedGeometry } from "./geometryHelpers";
import {
  CORRIDOR_CURVE,
  HERO_POSE_S,
  TRUCK_STOP_A,
  TRUCK_STOP_B,
  findSplineSAtX,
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
  createLampHaloTexture,
  createNightSkyTexture,
  createRoadLightPoolTexture,
} from "./proceduralTextures";

interface HighwayEnvironmentProps {
  dampedProgressRef: React.MutableRefObject<number>;
  driverHandsWorldPosRef: React.MutableRefObject<THREE.Vector3>;
  receiverHandsWorldPosRef?: React.MutableRefObject<THREE.Vector3>;
  contactShadowTex?: THREE.CanvasTexture | null;
  isMobile?: boolean;
}

/** Builds a flat extruded road ribbon BufferGeometry along a 3D curve. */
function buildRoadRibbonGeometry(
  curve: THREE.CatmullRomCurve3,
  width: number,
  segments: number,
  yOffset = 0.01,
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
    new THREE.Float32BufferAttribute(positions, 3),
  );
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Architectural person standing cleanly on the truck-stop handoff island,
 * with natural arm-raise timing during handoff and walking departure after the truck leaves.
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
  dampedProgressRef,
  role,
  handsWorldPosRef,
}: {
  position: [number, number, number];
  rotationY?: number;
  coatColor?: string;
  pantsColor?: string;
  accentVest?: boolean;
  showCap?: boolean;
  hairColor?: string;
  contactShadowTex?: THREE.CanvasTexture | null;
  dampedProgressRef?: React.MutableRefObject<number>;
  role?: "shipper" | "receiver";
  handsWorldPosRef?: React.MutableRefObject<THREE.Vector3>;
}) {
  const personRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const handAnchorRef = useRef<THREE.Object3D>(null);
  const lastPRef = useRef(-1);

  useFrame(() => {
    const person = personRef.current;
    if (!person || !dampedProgressRef || !role) return;

    const p = dampedProgressRef.current;
    if (Math.abs(p - lastPRef.current) < 1e-5) return;
    lastPRef.current = p;

    let armPitch = 0.06;
    let walkSwing = 0;
    let yaw = rotationY;
    let px = position[0];
    let pz = position[2];
    let visible = true;

    if (role === "shipper") {
      // Hold parcel out until driver takes it (p=0.256), then lower arms naturally
      armPitch = THREE.MathUtils.lerp(
        -0.58,
        0.06,
        smoothstep(0.256, 0.295, p),
      );
      if (p >= 0.36) {
        const walkT = smoothstep(0.36, 0.445, p);
        const turnT = smoothstep(0.36, 0.388, p);
        yaw = lerpAngle(rotationY, -Math.PI * 0.52, turnT);
        px = THREE.MathUtils.lerp(position[0], position[0] - 4.8, walkT);
        pz = THREE.MathUtils.lerp(position[2], position[2] + 0.5, walkT);
        walkSwing = Math.sin(walkT * Math.PI * 6) * 0.38 * (1 - walkT * 0.2);
        if (p > 0.448) visible = false;
      }
    } else {
      // Receiver waits with arms relaxed at sides, raises arms when driver approaches to hand off
      const raiseT = smoothstep(0.77, 0.805, p);
      armPitch = THREE.MathUtils.lerp(0.06, -0.58, raiseT);
      if (p >= 0.89) {
        const walkT = smoothstep(0.89, 0.945, p);
        const turnT = smoothstep(0.89, 0.915, p);
        yaw = lerpAngle(rotationY, Math.PI * 0.5, turnT);
        px = THREE.MathUtils.lerp(position[0], position[0] + 4.6, walkT);
        pz = THREE.MathUtils.lerp(position[2], position[2] + 0.5, walkT);
        walkSwing = Math.sin(walkT * Math.PI * 5) * 0.36 * (1 - walkT * 0.2);
      }
    }

    person.visible = visible;
    if (!visible) return;

    person.position.set(px, position[1], pz);
    person.rotation.y = yaw;
    if (leftLegRef.current) leftLegRef.current.rotation.x = walkSwing;
    if (rightLegRef.current) rightLegRef.current.rotation.x = -walkSwing;

    const armWalkOffset = role === "shipper" && p >= 0.36 ? walkSwing * 0.65 : 0;
    if (leftArmRef.current)
      leftArmRef.current.rotation.x = armPitch - armWalkOffset;
    if (rightArmRef.current)
      rightArmRef.current.rotation.x = armPitch + armWalkOffset;

    if (handsWorldPosRef && handAnchorRef.current) {
      person.updateMatrixWorld(true);
      handAnchorRef.current.getWorldPosition(handsWorldPosRef.current);
    }
  });

  return (
    <group ref={personRef} position={position} rotation={[0, rotationY, 0]}>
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
      {/* Pelvis / hip block connecting waist seamlessly into trouser legs */}
      <mesh position={[0, 0.81, 0]} scale={[1.02, 1, 0.72]} castShadow>
        <cylinderGeometry args={[0.145, 0.132, 0.16, 12]} />
        <meshStandardMaterial color={pantsColor} roughness={0.86} />
      </mesh>

      {/* Tapered trouser legs (thigh + shin + shoes) */}
      {[-0.08, 0.08].map((lx, i) => (
        <group
          key={i}
          ref={i === 0 ? leftLegRef : rightLegRef}
          position={[lx, 0.8, 0]}
        >
          <mesh position={[0, -0.17, 0]} castShadow>
            <cylinderGeometry args={[0.072, 0.06, 0.36, 10]} />
            <meshStandardMaterial color={pantsColor} roughness={0.86} />
          </mesh>
          <mesh position={[0, -0.5, 0]} castShadow>
            <cylinderGeometry args={[0.059, 0.052, 0.34, 10]} />
            <meshStandardMaterial color={pantsColor} roughness={0.86} />
          </mesh>
          <mesh position={[0, -0.69, 0.025]} castShadow>
            <boxGeometry args={[0.11, 0.1, 0.21]} />
            <meshStandardMaterial color="#1f1813" roughness={0.84} />
          </mesh>
          <mesh position={[0, -0.75, 0.028]}>
            <boxGeometry args={[0.115, 0.03, 0.22]} />
            <meshStandardMaterial color="#111211" roughness={0.9} />
          </mesh>
        </group>
      ))}

      {/* Waist belt */}
      <mesh position={[0, 0.89, 0]} scale={[1, 1, 0.68]}>
        <cylinderGeometry args={[0.146, 0.146, 0.055, 12]} />
        <meshStandardMaterial color="#191410" roughness={0.78} />
      </mesh>

      {/* Tapered jacket torso */}
      <mesh position={[0, 1.15, 0]} scale={[1.04, 1, 0.68]} castShadow>
        <cylinderGeometry args={[0.18, 0.146, 0.48, 12]} />
        <meshStandardMaterial color={coatColor} roughness={0.78} />
      </mesh>

      {/* Jacket collar & neck */}
      <mesh position={[0, 1.39, 0]} scale={[1, 1, 0.78]}>
        <cylinderGeometry args={[0.085, 0.105, 0.06, 12]} />
        <meshStandardMaterial color={coatColor} roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.44, 0]}>
        <cylinderGeometry args={[0.048, 0.056, 0.09, 10]} />
        <meshStandardMaterial color="#b99379" roughness={0.72} />
      </mesh>

      {/* Subtle hi-vis stripe on driver / station vest */}
      {accentVest ? (
        <mesh position={[0, 1.12, 0]} scale={[1.05, 1, 0.7]}>
          <cylinderGeometry args={[0.168, 0.158, 0.12, 12]} />
          <meshStandardMaterial
            color="#27d968"
            emissive="#27d968"
            emissiveIntensity={0.18}
            roughness={0.55}
          />
        </mesh>
      ) : null}

      {/* Articulated left & right arms (relaxed at sides when idle, raised during handoff) */}
      {[-0.2, 0.2].map((armX, i) => (
        <group
          key={i}
          ref={i === 0 ? leftArmRef : rightArmRef}
          position={[armX, 1.3, 0.02]}
          rotation={[role === "shipper" ? -0.58 : 0.06, 0, 0]}
        >
          <mesh castShadow>
            <sphereGeometry args={[0.058, 8, 8]} />
            <meshStandardMaterial color={coatColor} roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.2, 0.04]} castShadow>
            <cylinderGeometry args={[0.052, 0.046, 0.36, 8]} />
            <meshStandardMaterial color={coatColor} roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.4, 0.08]}>
            <sphereGeometry args={[0.046, 8, 8]} />
            <meshStandardMaterial color="#b99379" roughness={0.75} />
          </mesh>
        </group>
      ))}

      {/* Hand anchor for syncing carried parcel when walking */}
      <object3D ref={handAnchorRef} position={[0, 0.98, 0.44]} />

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
  TRUCK_STOP_A.bayOrigin.z + 0.45,
);
const CAB_STEP_A = new THREE.Vector3(
  TRUCK_STOP_A.bayOrigin.x + 0.25,
  0.08,
  -0.96,
);
const BAY_HANDOFF_A = new THREE.Vector3(
  TRUCK_STOP_A.driverPos.x,
  TRUCK_STOP_A.driverPos.y,
  TRUCK_STOP_A.driverPos.z,
);

const CAB_SEAT_B = new THREE.Vector3(
  TRUCK_STOP_B.bayOrigin.x + 0.25,
  0.96,
  TRUCK_STOP_B.bayOrigin.z + 0.45,
);
const CAB_STEP_B = new THREE.Vector3(
  TRUCK_STOP_B.bayOrigin.x + 0.25,
  0.08,
  -0.96,
);
const BAY_HANDOFF_B = new THREE.Vector3(
  TRUCK_STOP_B.driverPos.x,
  TRUCK_STOP_B.driverPos.y,
  TRUCK_STOP_B.driverPos.z,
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
  .addScaledVector(HERO_FWD, -1.05)
  .addScaledVector(HERO_CURB, 1.95)
  .setY(0.02);
const HERO_SHOWCASE_POS_COMPACT = HERO_TRACTOR_POS.clone()
  .addScaledVector(HERO_FWD, 0.25)
  .addScaledVector(HERO_CURB, 1.95)
  .setY(0.02);

const HERO_BACK_YAW = Math.atan2(-HERO_FWD.x, -HERO_FWD.z);
const HERO_INTO_BAY_YAW = Math.atan2(
  -HERO_CURB.x - HERO_FWD.x * 0.35,
  -HERO_CURB.z - HERO_FWD.z * 0.35,
);
const HERO_FWD_YAW = Math.atan2(HERO_FWD.x, HERO_FWD.z);
const HERO_VISITOR_YAW = Math.atan2(
  HERO_FWD.x * 0.45 + HERO_CURB.x * 0.9,
  HERO_FWD.z * 0.45 + HERO_CURB.z * 0.9,
);

const HERO_KEY_LIGHT_POS = HERO_TRACTOR_POS.clone()
  .addScaledVector(HERO_FWD, 0.2)
  .addScaledVector(HERO_CURB, 4.5)
  .setY(3.8);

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
  const lastPRef = useRef(-1);
  const lastAspectRef = useRef(-1);

  useFrame((state) => {
    const driver = driverRef.current;
    if (!driver) return;

    const p = THREE.MathUtils.clamp(dampedProgressRef.current, 0, 1);
    const aspect = state.size.width / Math.max(1, state.size.height);
    if (
      Math.abs(p - lastPRef.current) < 1e-5 &&
      Math.abs(aspect - lastAspectRef.current) < 1e-4
    ) {
      return;
    }
    lastPRef.current = p;
    lastAspectRef.current = aspect;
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
        armLift = THREE.MathUtils.lerp(
          -0.68,
          -0.35,
          smoothstep(0.295, 0.31, p),
        );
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
        armLift = THREE.MathUtils.lerp(
          -0.68,
          -0.35,
          smoothstep(0.815, 0.835, p),
        );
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
        rotY = lerpAngle(
          HERO_BACK_YAW,
          HERO_INTO_BAY_YAW,
          smoothstep(0.6, 1.0, t),
        );
        armLift = THREE.MathUtils.lerp(-0.24, -0.68, smoothstep(0.5, 1.0, t));
      } else if (p < 0.984) {
        driverPosScratch.copy(HERO_BAY_SPOT);
        rotY = HERO_INTO_BAY_YAW;
        armLift = -0.68;
      } else {
        // Steps slightly forward beside the truck & turns toward the website visitor holding the box
        // On mobile & tablet (aspect < 1.35), stand further right beside the pilot seat gate
        const aspect = state.size.width / Math.max(1, state.size.height);
        const targetShowcasePos =
          aspect < 1.35 ? HERO_SHOWCASE_POS_COMPACT : HERO_SHOWCASE_POS;
        const t = smoothstep(0.984, 0.997, p);
        driverPosScratch.lerpVectors(HERO_BAY_SPOT, targetShowcasePos, t);
        walkSwing = Math.sin(t * Math.PI * 2) * 0.22 * (1 - t);
        rotY = lerpAngle(
          HERO_INTO_BAY_YAW,
          lerpAngle(HERO_FWD_YAW, HERO_VISITOR_YAW, smoothstep(0.35, 1.0, t)),
          smoothstep(0.0, 0.95, t),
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
    if (leftArmRef.current)
      leftArmRef.current.rotation.x = armBase - walkSwing * 0.6;
    if (rightArmRef.current)
      rightArmRef.current.rotation.x = armBase + walkSwing * 0.6;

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

      {/* Pelvis / hip block connecting waist belt seamlessly into trouser legs */}
      <mesh position={[0, 0.81, 0]} scale={[1.02, 1, 0.72]} castShadow>
        <cylinderGeometry args={[0.15, 0.136, 0.16, 12]} />
        <meshStandardMaterial color="#25313e" roughness={0.88} />
      </mesh>

      {/* Tapered trouser legs (thigh + shin + boot cuff) pivoted at hip height (y = 0.80) */}
      <group ref={leftLegRef} position={[-0.082, 0.8, 0]}>
        {/* Upper thigh */}
        <mesh position={[0, -0.17, 0]} castShadow>
          <cylinderGeometry args={[0.074, 0.062, 0.36, 10]} />
          <meshStandardMaterial color="#25313e" roughness={0.88} />
        </mesh>
        {/* Lower shin / pant leg */}
        <mesh position={[0, -0.5, 0]} castShadow>
          <cylinderGeometry args={[0.061, 0.054, 0.34, 10]} />
          <meshStandardMaterial color="#222d39" roughness={0.88} />
        </mesh>
        {/* Work boot */}
        <mesh position={[0, -0.69, 0.028]} castShadow>
          <boxGeometry args={[0.112, 0.11, 0.22]} />
          <meshStandardMaterial color="#2c1f16" roughness={0.82} />
        </mesh>
        <mesh position={[0, -0.755, 0.03]}>
          <boxGeometry args={[0.118, 0.032, 0.23]} />
          <meshStandardMaterial color="#121211" roughness={0.9} />
        </mesh>
      </group>
      <group ref={rightLegRef} position={[0.082, 0.8, 0]}>
        {/* Upper thigh */}
        <mesh position={[0, -0.17, 0]} castShadow>
          <cylinderGeometry args={[0.074, 0.062, 0.36, 10]} />
          <meshStandardMaterial color="#25313e" roughness={0.88} />
        </mesh>
        {/* Lower shin / pant leg */}
        <mesh position={[0, -0.5, 0]} castShadow>
          <cylinderGeometry args={[0.061, 0.054, 0.34, 10]} />
          <meshStandardMaterial color="#222d39" roughness={0.88} />
        </mesh>
        {/* Work boot */}
        <mesh position={[0, -0.69, 0.028]} castShadow>
          <boxGeometry args={[0.112, 0.11, 0.22]} />
          <meshStandardMaterial color="#2c1f16" roughness={0.82} />
        </mesh>
        <mesh position={[0, -0.755, 0.03]}>
          <boxGeometry args={[0.118, 0.032, 0.23]} />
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
        <sphereGeometry
          args={[0.112, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56]}
        />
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
  roadSamples: Float32Array,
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
  segZ = 56,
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
  railY: number,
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
  const railGeo = new THREE.TubeGeometry(
    railCurve,
    railPts.length * 2,
    0.065,
    5,
    false,
  );
  railGeo.scale(1, 1.8, 1); // Flatten slightly into W-beam profile horizontally
  return { railGeo, posts };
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
  const staticGeos = useMemo(() => {
    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const unitPlane = new THREE.PlaneGeometry(1, 1);
    const bollardCyl = new THREE.CylinderGeometry(0.075, 0.085, 0.78, 10);
    const bollardTopCyl = new THREE.CylinderGeometry(0.078, 0.078, 0.09, 10);
    const fanCyl = new THREE.CylinderGeometry(0.42, 0.42, 0.04, 10);
    const hoseTorus = new THREE.TorusGeometry(0.16, 0.022, 6, 12, Math.PI * 1.1);
    const tireCyl = new THREE.CylinderGeometry(0.42, 0.42, 0.24, 14);

    const cx0 = canopyPos.x;
    const cz0 = canopyPos.z;
    const bx0 = buildingPos.x;
    const bz0 = buildingPos.z;
    const px0 = pylonPos[0];
    const py0 = pylonPos[1];
    const pz0 = pylonPos[2];
    const ax0 = auxTrailerPos[0];
    const ay0 = auxTrailerPos[1];
    const az0 = auxTrailerPos[2];
    const cosA = Math.cos(auxTrailerYaw);
    const sinA = Math.sin(auxTrailerYaw);
    const auxWorld = (lx: number, ly: number, lz: number): [number, number, number] => [
      ax0 + lx * cosA + lz * sinA,
      ay0 + ly,
      az0 - lx * sinA + lz * cosA,
    ];

    const contactShadows = buildMergedGeometry(
      [
        ...[-4.2, 0, 4.2].map((cx) => ({
          geo: unitPlane,
          pos: [cx0 + cx, 0.022, cz0] as [number, number, number],
          rot: [-Math.PI / 2, 0, 0] as [number, number, number],
          scale: [1.8, 1.4, 1] as [number, number, number],
        })),
        {
          geo: unitPlane,
          pos: [bx0, 0.02, bz0],
          rot: [-Math.PI / 2, 0, 0],
          scale: [14.8, 6.0, 1],
        },
        {
          geo: unitPlane,
          pos: [ax0, 0.024, az0],
          rot: [-Math.PI / 2, 0, auxTrailerYaw],
          scale: [2.5, 7.6, 1],
        },
      ],
      true,
    );

    const shadowCastingSteel = buildMergedGeometry([
      // Canopy roof + 3 steel columns
      { geo: unitBox, pos: [cx0, 4.15, cz0], scale: [14.0, 0.44, 5.4] },
      ...[-4.2, 0, 4.2].map((cx) => ({
        geo: unitBox,
        pos: [cx0 + cx, 2.0, cz0] as [number, number, number],
        scale: [0.26, 4.0, 0.26] as [number, number, number],
      })),
      // Pylon shaft + header housing
      { geo: unitBox, pos: [px0, py0 + 3.0, pz0], scale: [0.42, 6.0, 0.34] },
      { geo: unitBox, pos: [px0, py0 + 5.45, pz0 + 0.08], scale: [1.65, 1.05, 0.38] },
      // Building HVAC units
      ...[-3.8, 3.4].map((hx) => ({
        geo: unitBox,
        pos: [bx0 + hx, 4.22, bz0 - 0.3] as [number, number, number],
        scale: [1.6, 0.52, 1.25] as [number, number, number],
      })),
    ]);

    const darkMetalTrim = buildMergedGeometry([
      // Canopy fuel dispensers
      ...[-4.2, 0, 4.2].map((cx) => ({
        geo: unitBox,
        pos: [cx0 + cx + 0.38, 0.78, cz0] as [number, number, number],
        scale: [0.44, 1.18, 0.46] as [number, number, number],
      })),
      // Safety bollards shafts
      ...[-4.6, 4.6].map((bx) => ({
        geo: bollardCyl,
        pos: [cx0 + 0.6 + bx, 0.45, -0.15] as [number, number, number],
      })),
      // Building roof cap + overhang + ice chest + mullions + transom
      { geo: unitBox, pos: [bx0, 3.88, bz0], scale: [13.5, 0.18, 4.7] },
      { geo: unitBox, pos: [bx0, 2.55, bz0 + 2.72], scale: [9.8, 0.14, 1.05] },
      { geo: unitBox, pos: [bx0 + 5.4, 0.55, bz0 + 2.68], scale: [1.3, 1.05, 0.72] },
      { geo: unitBox, pos: [bx0, 1.95, bz0 + 2.24], scale: [9.3, 0.08, 0.06] },
      ...[-4.6, -2.3, 0, 2.3, 4.6].map((mx) => ({
        geo: unitBox,
        pos: [bx0 + mx, 1.45, bz0 + 2.24] as [number, number, number],
        scale: [0.1, 1.96, 0.06] as [number, number, number],
      })),
      // Aux trailer landing gear legs
      ...[-0.65, 0.65].map((lx) => ({
        geo: unitBox,
        pos: auxWorld(lx, 0.45, 2.1),
        rot: [0, auxTrailerYaw, 0] as [number, number, number],
        scale: [0.1, 0.9, 0.1] as [number, number, number],
      })),
    ]);

    const pumpIslandsGeo = buildMergedGeometry(
      [-4.2, 0, 4.2].map((cx) => ({
        geo: unitBox,
        pos: [cx0 + cx, 0.1, cz0] as [number, number, number],
        scale: [1.2, 0.2, 0.78] as [number, number, number],
      })),
    );

    const rubberDetailsGeo = buildMergedGeometry([
      ...[-4.2, 0, 4.2].map((cx) => ({
        geo: hoseTorus,
        pos: [cx0 + cx + 0.62, 0.72, cz0] as [number, number, number],
        rot: [0, 0, 0.18] as [number, number, number],
      })),
      ...[-3.8, 3.4].map((hx) => ({
        geo: fanCyl,
        pos: [bx0 + hx, 4.49, bz0 - 0.3] as [number, number, number],
      })),
      ...[-2.1, -2.95].flatMap((tz) =>
        [-0.82, 0.82].map((tx) => ({
          geo: tireCyl,
          pos: auxWorld(tx, 0.42, tz),
          rot: [0, auxTrailerYaw, Math.PI / 2] as [number, number, number],
        })),
      ),
    ]);

    const buildingWallsGeo = new THREE.BoxGeometry(13.2, 3.8, 4.4);
    const auxTrailerBodyGeo = new THREE.BoxGeometry(1.76, 2.28, 6.8);
    const auxTrailerRoofGeo = new THREE.BoxGeometry(1.79, 0.06, 6.84);

    const warmEmitGeo = buildMergedGeometry([
      ...[-4.0, 0, 4.0].map((xOff) => ({
        geo: unitBox,
        pos: [cx0 + xOff, 3.92, cz0] as [number, number, number],
        scale: [2.2, 0.02, 1.0] as [number, number, number],
      })),
      ...[-5.5, 5.5].map((sx) => ({
        geo: unitBox,
        pos: [bx0 + sx, 2.8, bz0 + 2.22] as [number, number, number],
        scale: [0.22, 0.16, 0.1] as [number, number, number],
      })),
    ]);

    const greenEmitGeo = buildMergedGeometry([
      { geo: unitBox, pos: [cx0, 4.16, cz0 + 2.715], scale: [14.02, 0.085, 0.03] },
      { geo: unitBox, pos: [px0, py0 + 5.45, pz0 + 0.295], scale: [1.28, 0.16, 0.02] },
      {
        geo: unitBox,
        pos: auxWorld(-0.89, 2.0, 0),
        rot: [0, auxTrailerYaw, 0],
        scale: [0.015, 0.06, 5.2],
      },
    ]);

    const pumpScreensGeo = buildMergedGeometry(
      [-4.2, 0, 4.2].map((cx) => ({
        geo: unitBox,
        pos: [cx0 + cx + 0.38, 0.96, cz0 + 0.236] as [number, number, number],
        scale: [0.24, 0.18, 0.01] as [number, number, number],
      })),
    );

    const amberStorefrontGeo = buildMergedGeometry([
      { geo: unitBox, pos: [bx0, 1.45, bz0 + 2.21], scale: [9.2, 1.9, 0.04] },
      { geo: unitBox, pos: [px0, py0 + 4.3, pz0 + 0.2], scale: [1.2, 0.6, 0.16] },
    ]);

    const bayLinesGeo = buildMergedGeometry(
      [-1.35, 1.35].map((zOff) => ({
        geo: unitPlane,
        pos: [bayOrigin.x - 2.0, 0.025, bayOrigin.z + zOff] as [number, number, number],
        rot: [-Math.PI / 2, 0, 0] as [number, number, number],
        scale: [12.4, 0.1, 1] as [number, number, number],
      })),
    );

    const bollardTopsGeo = buildMergedGeometry(
      [-4.6, 4.6].map((bx) => ({
        geo: bollardTopCyl,
        pos: [cx0 + 0.6 + bx, 0.82, -0.15] as [number, number, number],
      })),
    );

    const palletsGeo = buildMergedGeometry(
      [0.08, 0.24].map((py) => ({
        geo: unitBox,
        pos: [bx0 - 5.6, py, bz0 + 2.65] as [number, number, number],
        scale: [1.05, 0.12, 0.95] as [number, number, number],
      })),
    );

    const apronGeo = new THREE.PlaneGeometry(24.5, 14.5);
    const auxApronGeo = new THREE.PlaneGeometry(9.6, 5.2);
    const islandGeo = new THREE.BoxGeometry(10.5, 0.08, 1.75);
    const pylonBacklitGeo = new THREE.BoxGeometry(1.45, 0.84, 0.02);

    unitBox.dispose();
    unitPlane.dispose();
    bollardCyl.dispose();
    bollardTopCyl.dispose();
    fanCyl.dispose();
    hoseTorus.dispose();
    tireCyl.dispose();

    return {
      contactShadows,
      shadowCastingSteel,
      darkMetalTrim,
      pumpIslandsGeo,
      rubberDetailsGeo,
      buildingWallsGeo,
      auxTrailerBodyGeo,
      auxTrailerRoofGeo,
      warmEmitGeo,
      greenEmitGeo,
      pumpScreensGeo,
      amberStorefrontGeo,
      bayLinesGeo,
      bollardTopsGeo,
      palletsGeo,
      apronGeo,
      auxApronGeo,
      islandGeo,
      pylonBacklitGeo,
    };
  }, [auxTrailerPos, auxTrailerYaw, bayOrigin, buildingPos, canopyPos, pylonPos]);

  useEffect(() => {
    return () => {
      Object.values(staticGeos).forEach((g) => g.dispose());
    };
  }, [staticGeos]);

  return (
    <group>
      {/* Main Concrete Apron with subtle slab patina */}
      <mesh
        position={[canopyPos.x, 0.018, canopyPos.z + 3.6]}
        rotation={[-Math.PI / 2, 0, 0]}
        geometry={staticGeos.apronGeo}
        receiveShadow
      >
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

      {/* Auxiliary Parking Apron Extension */}
      <mesh
        position={[auxTrailerPos[0], 0.017, auxTrailerPos[2]]}
        rotation={[-Math.PI / 2, 0, 0]}
        geometry={staticGeos.auxApronGeo}
        receiveShadow
      >
        <meshStandardMaterial
          color={concreteTextures ? "#ffffff" : "#1b201d"}
          map={concreteTextures?.map ?? null}
          roughnessMap={concreteTextures?.roughnessMap ?? null}
          bumpMap={concreteTextures?.bumpMap ?? null}
          bumpScale={0.014}
          roughness={0.92}
        />
      </mesh>

      {/* Raised concrete passenger-side handoff island */}
      <mesh
        position={[canopyPos.x + 0.6, 0.04, -0.15]}
        geometry={staticGeos.islandGeo}
        receiveShadow
      >
        <meshStandardMaterial
          color={concreteTextures ? "#d8deda" : "#242b27"}
          map={concreteTextures?.map ?? null}
          roughnessMap={concreteTextures?.roughnessMap ?? null}
          bumpMap={concreteTextures?.bumpMap ?? null}
          bumpScale={0.012}
          roughness={0.86}
          metalness={0.05}
        />
      </mesh>

      {contactShadowTex ? (
        <mesh geometry={staticGeos.contactShadows}>
          <meshBasicMaterial
            map={contactShadowTex}
            transparent
            depthWrite={false}
            opacity={0.72}
          />
        </mesh>
      ) : null}

      <mesh
        geometry={staticGeos.shadowCastingSteel}
        castShadow={!isMobile}
        receiveShadow
      >
        <meshStandardMaterial color="#1f2622" metalness={0.54} roughness={0.44} />
      </mesh>

      <mesh geometry={staticGeos.darkMetalTrim}>
        <meshStandardMaterial color="#1b221e" metalness={0.5} roughness={0.44} />
      </mesh>

      <mesh geometry={staticGeos.pumpIslandsGeo}>
        <meshStandardMaterial color="#242a26" roughness={0.85} />
      </mesh>

      <mesh geometry={staticGeos.rubberDetailsGeo}>
        <meshStandardMaterial color="#111412" roughness={0.88} />
      </mesh>

      <mesh
        position={[buildingPos.x, 1.9, buildingPos.z]}
        geometry={staticGeos.buildingWallsGeo}
        castShadow={!isMobile}
        receiveShadow
      >
        <meshStandardMaterial color="#131815" roughness={0.84} metalness={0.14} />
      </mesh>

      <mesh
        position={[auxTrailerPos[0], 2.08, auxTrailerPos[2]]}
        rotation={[0, auxTrailerYaw, 0]}
        geometry={staticGeos.auxTrailerBodyGeo}
        castShadow={!isMobile}
        receiveShadow
      >
        <meshStandardMaterial color="#1f2522" roughness={0.56} metalness={0.28} />
      </mesh>
      <mesh
        position={[auxTrailerPos[0], 3.24, auxTrailerPos[2]]}
        rotation={[0, auxTrailerYaw, 0]}
        geometry={staticGeos.auxTrailerRoofGeo}
      >
        <meshStandardMaterial color="#87908b" roughness={0.38} metalness={0.62} />
      </mesh>

      <mesh geometry={staticGeos.warmEmitGeo}>
        <meshStandardMaterial
          color="#fff6e6"
          emissive="#ffefd2"
          emissiveIntensity={1.9}
        />
      </mesh>

      <mesh geometry={staticGeos.greenEmitGeo}>
        <meshStandardMaterial
          color="#27d968"
          emissive="#27d968"
          emissiveIntensity={0.45}
          roughness={0.38}
        />
      </mesh>

      <mesh geometry={staticGeos.pumpScreensGeo}>
        <meshStandardMaterial
          color="#9ce4b8"
          emissive="#47c47a"
          emissiveIntensity={0.65}
        />
      </mesh>

      <mesh geometry={staticGeos.amberStorefrontGeo}>
        <meshStandardMaterial
          color="#3d3528"
          emissive="#d99a4e"
          emissiveIntensity={0.48}
          roughness={0.24}
          metalness={0.15}
        />
      </mesh>

      <mesh
        position={[pylonPos[0], pylonPos[1] + 5.45, pylonPos[2] + 0.28]}
        geometry={staticGeos.pylonBacklitGeo}
      >
        <meshStandardMaterial
          color="#e8efe9"
          emissive="#cde8d6"
          emissiveIntensity={0.85}
          roughness={0.25}
        />
      </mesh>

      <mesh geometry={staticGeos.bayLinesGeo}>
        <meshStandardMaterial
          color={isDestination ? "#27d968" : "#c7ceca"}
          emissive={isDestination ? "#27d968" : "#000000"}
          emissiveIntensity={isDestination ? 0.18 : 0}
          roughness={0.75}
        />
      </mesh>

      <mesh geometry={staticGeos.bollardTopsGeo}>
        <meshStandardMaterial
          color={isDestination ? "#27d968" : "#d9a441"}
          roughness={0.4}
        />
      </mesh>

      <mesh geometry={staticGeos.palletsGeo}>
        <meshStandardMaterial color="#594530" roughness={0.88} />
      </mesh>

      {/* Canopy downlight illuminating truck & handoff island */}
      <pointLight
        position={[canopyPos.x, 3.8, canopyPos.z + 3.4]}
        color="#f6efe2"
        intensity={isMobile ? 14 : 18}
        distance={21}
        decay={2}
      />
    </group>
  );
}

/** Creates an irregular, scalloped evergreen branch tier geometry with organic vertex jitter. */
function createJaggedPineTierGeometry(
  radius: number,
  height: number,
  radialSegs: number,
  heightSegs: number,
  seed: number,
): THREE.BufferGeometry {
  const geo = new THREE.ConeGeometry(radius, height, radialSegs, heightSegs, false);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    // Keep the apex tip intact; displace branch skirt & mid-rings organically
    if (r < 0.02 || y > height * 0.44) continue;

    const angle = Math.atan2(z, x);
    const hash = Math.sin(angle * 7.3 + y * 4.1 + seed) * 0.5 + 0.5;
    const branchNotch = 0.84 + 0.28 * Math.sin(angle * 5.0 + seed * 1.7);
    const radialScale = branchNotch * (0.86 + hash * 0.28);
    const yJitter = (hash - 0.5) * 0.18 * (1 - (y + height * 0.5) / height);

    pos.setXYZ(i, x * radialScale, y + yJitter, z * radialScale);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Creates an irregular, partially embedded natural stone formation geometry. */
function createIrregularRockGeometry(seed: number): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(0.75, 1);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n1 = Math.sin(x * 3.7 + z * 2.9 + seed) * 0.16;
    const n2 = Math.cos(y * 4.3 - x * 2.1 + seed * 1.4) * 0.12;
    const scale = 1 + n1 + n2;
    // Flatten underside so rocks embed naturally into soil/gravel
    const ny = y < -0.18 ? y * 0.45 : y * scale;
    pos.setXYZ(i, x * scale, ny, z * scale);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Lightweight 3-crossed-plane scrub/grass tuft geometry (~12 triangles per instance). */
function createScrubTuftGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];
  const blades = 3;
  const w = 0.22;
  const h = 0.34;

  for (let b = 0; b < blades; b++) {
    const ang = (b / blades) * Math.PI;
    const cos = Math.cos(ang);
    const sin = Math.sin(ang);
    const base = b * 4;

    // Slightly flared top for natural grass cluster silhouette
    positions.push(
      -w * cos, 0, -w * sin,
      w * cos, 0, w * sin,
      w * 1.25 * cos, h, w * 1.25 * sin,
      -w * 1.25 * cos, h, -w * 1.25 * sin,
    );
    for (let k = 0; k < 4; k++) {
      normals.push(0, 1, 0);
    }
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geo.setIndex(indices);
  return geo;
}

/**
 * Full 3D Highway Environment:
 * Atmospheric horizon dome, undulating woodland terrain berms, PBR damp asphalt
 * with worn tire tracks, galvanized steel guardrails, interstate highway signage,
 * cantilevered lamp posts with road pools & halos, multi-tier conifers, and Truck Stops A & B.
 */
export function HighwayEnvironment({
  dampedProgressRef,
  driverHandsWorldPosRef,
  receiverHandsWorldPosRef,
  contactShadowTex: sharedContactShadowTex = null,
  isMobile = false,
}: HighwayEnvironmentProps) {
  const laneDashRef = useRef<THREE.InstancedMesh>(null);
  const treeTrunkRef = useRef<THREE.InstancedMesh>(null);
  const treeLowerRef = useRef<THREE.InstancedMesh>(null);
  const treeMidRef = useRef<THREE.InstancedMesh>(null);
  const treeUpperRef = useRef<THREE.InstancedMesh>(null);
  const bgTreeRef = useRef<THREE.InstancedMesh>(null);
  const boulderRef = useRef<THREE.InstancedMesh>(null);
  const scrubRef = useRef<THREE.InstancedMesh>(null);
  const guardPostRef = useRef<THREE.InstancedMesh>(null);
  const guardPostShadowRef = useRef<THREE.InstancedMesh>(null);
  const reflectorRef = useRef<THREE.InstancedMesh>(null);
  const lampStructRef = useRef<THREE.InstancedMesh>(null);
  const lampBulbRef = useRef<THREE.InstancedMesh>(null);
  const lampHaloRef = useRef<THREE.InstancedMesh>(null);
  const lampPoolRef = useRef<THREE.InstancedMesh>(null);
  const staticEnvRef = useRef<THREE.Group>(null);

  const roadSamples = useMemo(() => sampleRoadCurveXZ(44), []);

  const textures = useMemo(() => {
    if (typeof document === "undefined") {
      return {
        asphalt: null,
        gravel: null,
        ground: null,
        concrete: null,
        ownContactShadow: null,
        contactShadow: null,
        sky: null,
        roadPool: null,
        lampHalo: null,
        signA: null,
        signB: null,
      };
    }
    const ownContactShadow = sharedContactShadowTex
      ? null
      : createContactShadowTexture();
    return {
      asphalt: createAsphaltPBRTextures(isMobile),
      gravel: createGravelPBRTextures(isMobile),
      ground: createGroundPBRTextures(isMobile),
      concrete: createConcretePBRTextures(isMobile),
      ownContactShadow,
      contactShadow: sharedContactShadowTex ?? ownContactShadow,
      sky: createNightSkyTexture(),
      roadPool: createRoadLightPoolTexture(),
      lampHalo: createLampHaloTexture(),
      signA: createHighwaySignTexture(
        "TRUCK STOP A",
        "HANDOFF BAY · AHEAD",
        "HUB A",
      ),
      signB: createHighwaySignTexture(
        "TRUCK STOP B",
        "DESTINATION BAY · RIGHT",
        "EXIT 42",
      ),
    };
  }, [isMobile, sharedContactShadowTex]);

  const lampPosts = useMemo(() => {
    const items: Array<{
      x: number;
      z: number;
      yaw: number;
    }> = [];
    const totalCandidates = isMobile ? 15 : 22;
    const pt = new THREE.Vector3();
    const tangent = new THREE.Vector3();
    const normal = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);

    for (let i = 0; i < totalCandidates; i++) {
      const s = 0.04 + (i / (totalCandidates - 1)) * 0.92;
      CORRIDOR_CURVE.getPointAt(s, pt);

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
      });
    }
    return items;
  }, [isMobile]);

  const lampGeos = useMemo(() => {
    const baseCyl = new THREE.CylinderGeometry(0.16, 0.2, 0.16, 10);
    const poleCyl = new THREE.CylinderGeometry(0.052, 0.082, 5.25, 8);
    const armBox = new THREE.BoxGeometry(0.065, 0.065, 1.55);
    const housingBox = new THREE.BoxGeometry(0.26, 0.08, 0.5);
    const structGeo = buildMergedGeometry([
      { geo: baseCyl, pos: [0, 0.08, 0] },
      { geo: poleCyl, pos: [0, 2.7, 0] },
      { geo: armBox, pos: [0, 5.34, 0.72], rot: [-0.14, 0, 0] },
      { geo: housingBox, pos: [0, 5.42, 1.46] },
    ]);
    baseCyl.dispose();
    poleCyl.dispose();
    armBox.dispose();
    housingBox.dispose();

    const haloPlane = new THREE.PlaneGeometry(3.2, 4.9);
    const haloGeo = buildMergedGeometry(
      [
        { geo: haloPlane, pos: [0, 2.95, 1.56] },
        { geo: haloPlane, pos: [0, 2.95, 1.56], rot: [0, Math.PI / 2, 0] },
      ],
      true,
    );
    haloPlane.dispose();

    const bulbGeo = new THREE.BoxGeometry(0.18, 0.02, 0.36);
    bulbGeo.translate(0, 5.37, 1.46);

    const poolGeo = new THREE.PlaneGeometry(6.6, 5.4);
    poolGeo.rotateX(-Math.PI / 2);
    poolGeo.translate(0, 0.023, 2.25);

    return { structGeo, haloGeo, bulbGeo, poolGeo };
  }, []);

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
        yaw: Math.atan2(
          -tangent.x * 0.5 - normal.x * 0.85,
          -tangent.z * 0.5 - normal.z * 0.85,
        ),
      };
    };
    return {
      signA: calcSign(findSplineSAtX(-31.8)),
      signB: calcSign(findSplineSAtX(21.5)),
    };
  }, [roadSamples]);

  const terrainGeo = useMemo(
    () =>
      buildUndulatingTerrainGeometry(
        roadSamples,
        isMobile ? 48 : 72,
        isMobile ? 32 : 46,
      ),
    [roadSamples, isMobile],
  );

  const roadGeo = useMemo(
    () =>
      buildRoadRibbonGeometry(CORRIDOR_CURVE, 4.8, isMobile ? 96 : 160, 0.015),
    [isMobile],
  );
  const shoulderGeo = useMemo(
    () =>
      buildRoadRibbonGeometry(CORRIDOR_CURVE, 6.8, isMobile ? 80 : 128, 0.005),
    [isMobile],
  );

  const guardrails = useMemo(() => {
    const runs = [
      buildGuardrailRun(-65, -26.5, 1, 3.25, 0.58),
      buildGuardrailRun(-4.5, 21.5, 1, 3.25, 0.58),
      buildGuardrailRun(43.5, 57.5, 1, 3.25, 0.58),
      buildGuardrailRun(-3.0, 20.0, -1, 3.25, 0.5),
    ];
    const allPosts = runs.flatMap((r) => r.posts);
    const railGeos = runs
      .map((r) => r.railGeo)
      .filter((g): g is THREE.BufferGeometry => g !== null);
    const mergedRailGeo = buildMergedGeometry(
      railGeos.map((geo) => ({ geo })),
    );
    railGeos.forEach((g) => g.dispose());
    return { mergedRailGeo, allPosts };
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
          center.z + normal.z * halfEdgeOffset,
        ),
      );
      rightPts.push(
        new THREE.Vector3(
          center.x - normal.x * halfEdgeOffset,
          center.y + 0.032,
          center.z - normal.z * halfEdgeOffset,
        ),
      );
    }

    const leftCurve = new THREE.CatmullRomCurve3(leftPts);
    const rightCurve = new THREE.CatmullRomCurve3(rightPts);
    const segs = isMobile ? 64 : 112;
    return {
      leftEdgeTubeGeo: new THREE.TubeGeometry(leftCurve, segs, 0.022, 5, false),
      rightEdgeTubeGeo: new THREE.TubeGeometry(
        rightCurve,
        segs,
        0.022,
        5,
        false,
      ),
    };
  }, [isMobile]);

  const foliageGeos = useMemo(
    () => ({
      lower: createJaggedPineTierGeometry(1.26, 2.25, 11, 3, 1.3),
      mid: createJaggedPineTierGeometry(0.98, 2.05, 10, 3, 2.9),
      upper: createJaggedPineTierGeometry(0.68, 1.75, 9, 2, 4.7),
      bgSilhouette: createJaggedPineTierGeometry(1.65, 4.4, 9, 3, 7.1),
      rock: createIrregularRockGeometry(3.7),
      scrub: createScrubTuftGeometry(),
    }),
    [],
  );

  const dashCount = isMobile ? 38 : 62;
  const treeCount = isMobile ? 42 : 80;
  const bgTreeCount = isMobile ? 36 : 68;
  const boulderCount = isMobile ? 16 : 28;
  const scrubCount = isMobile ? 64 : 130;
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

        if (guardPostShadowRef.current) {
          dummy.position.set(gp.x, 0.018, gp.z);
          dummy.rotation.set(-Math.PI / 2, 0, gp.yaw);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          guardPostShadowRef.current.setMatrixAt(i, dummy.matrix);
        }
      }
      guardPostRef.current.instanceMatrix.needsUpdate = true;
      reflectorRef.current.instanceMatrix.needsUpdate = true;
      if (guardPostShadowRef.current) {
        guardPostShadowRef.current.instanceMatrix.needsUpdate = true;
      }
    }

    const pinePalette = [
      new THREE.Color("#0d1a14"),
      new THREE.Color("#122219"),
      new THREE.Color("#16281e"),
      new THREE.Color("#101f17"),
    ];
    const rockPalette = [
      new THREE.Color("#1c211e"),
      new THREE.Color("#232825"),
      new THREE.Color("#171c1a"),
    ];
    const scrubPalette = [
      new THREE.Color("#1b261d"),
      new THREE.Color("#222c20"),
      new THREE.Color("#151e17"),
    ];

    if (
      treeTrunkRef.current &&
      treeLowerRef.current &&
      treeMidRef.current &&
      treeUpperRef.current
    ) {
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

        // Slightly thin out foreground trees in the 1st-frame background zone
        if (s < 0.36 && i % 3 === 0) continue;

        const groundY = sampleTerrainHeight(tx, tz, roadSamples);
        const scale =
          s < 0.36 ? 0.72 + hashC * 0.88 : 0.78 + hashC * 1.12;
        const yaw = hashA * Math.PI * 2;
        const leanX = (hashB - 0.5) * 0.06;
        const leanZ = (hashC - 0.5) * 0.06;
        const treeColor = pinePalette[placed % pinePalette.length];

        dummy.position.set(tx, groundY + 0.72 * scale, tz);
        dummy.rotation.set(leanX, yaw, leanZ);
        dummy.scale.set(scale, scale, scale);
        dummy.updateMatrix();
        treeTrunkRef.current.setMatrixAt(placed, dummy.matrix);

        dummy.position.set(tx, groundY + 1.92 * scale, tz);
        dummy.rotation.set(leanX, yaw + 0.4, leanZ);
        dummy.scale.set(scale * (0.95 + hashB * 0.12), scale, scale);
        dummy.updateMatrix();
        treeLowerRef.current.setMatrixAt(placed, dummy.matrix);
        treeLowerRef.current.setColorAt(placed, treeColor);

        dummy.position.set(tx, groundY + 2.95 * scale, tz);
        dummy.rotation.set(leanX, yaw + 1.25, leanZ);
        dummy.scale.set(scale, scale * (0.94 + hashA * 0.12), scale);
        dummy.updateMatrix();
        treeMidRef.current.setMatrixAt(placed, dummy.matrix);
        treeMidRef.current.setColorAt(placed, treeColor);

        dummy.position.set(tx, groundY + 3.88 * scale, tz);
        dummy.rotation.set(leanX, yaw + 2.1, leanZ);
        dummy.scale.set(scale, scale, scale);
        dummy.updateMatrix();
        treeUpperRef.current.setMatrixAt(placed, dummy.matrix);
        treeUpperRef.current.setColorAt(placed, treeColor);

        placed++;
      }
      treeTrunkRef.current.count = placed;
      treeLowerRef.current.count = placed;
      treeMidRef.current.count = placed;
      treeUpperRef.current.count = placed;
      treeTrunkRef.current.instanceMatrix.needsUpdate = true;
      treeLowerRef.current.instanceMatrix.needsUpdate = true;
      treeMidRef.current.instanceMatrix.needsUpdate = true;
      treeUpperRef.current.instanceMatrix.needsUpdate = true;
      if (treeLowerRef.current.instanceColor) {
        treeLowerRef.current.instanceColor.needsUpdate = true;
      }
      if (treeMidRef.current.instanceColor) {
        treeMidRef.current.instanceColor.needsUpdate = true;
      }
      if (treeUpperRef.current.instanceColor) {
        treeUpperRef.current.instanceColor.needsUpdate = true;
      }
    }

    if (bgTreeRef.current) {
      let bgPlaced = 0;
      for (let i = 0; i < bgTreeCount * 2 && bgPlaced < bgTreeCount; i++) {
        const hashA = ((i * 67 + 31) % 100) / 100;
        const hashB = ((i * 43 + 17) % 100) / 100;
        const s = (i / (bgTreeCount * 2)) * 0.98 + 0.01;
        CORRIDOR_CURVE.getPointAt(s, pt);
        CORRIDOR_CURVE.getTangentAt(s, tangent).normalize();
        normal.crossVectors(up, tangent).normalize();

        const depthDist = 32.0 + hashA * 28.0;
        const bx = pt.x + normal.x * depthDist + (hashB - 0.5) * 6.0;
        const bz = pt.z + normal.z * depthDist;
        const groundY = sampleTerrainHeight(bx, bz, roadSamples);
        const scale = 1.1 + hashB * 0.95;

        dummy.position.set(bx, groundY + 2.1 * scale, bz);
        dummy.rotation.set(0, hashA * Math.PI * 2, 0);
        dummy.scale.set(scale, scale, scale);
        dummy.updateMatrix();
        bgTreeRef.current.setMatrixAt(bgPlaced, dummy.matrix);
        bgPlaced++;
      }
      bgTreeRef.current.count = bgPlaced;
      bgTreeRef.current.instanceMatrix.needsUpdate = true;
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
        const sx = 0.45 + hashB * 0.72;
        const sy = 0.24 + hashA * 0.36;

        dummy.position.set(bx, by + sy * 0.28, bz);
        dummy.rotation.set(hashA * 0.35, hashB * Math.PI * 2, 0);
        dummy.scale.set(sx, sy, sx * 0.88);
        dummy.updateMatrix();
        boulderRef.current.setMatrixAt(bPlaced, dummy.matrix);
        boulderRef.current.setColorAt(
          bPlaced,
          rockPalette[bPlaced % rockPalette.length],
        );
        bPlaced++;
      }
      boulderRef.current.count = bPlaced;
      boulderRef.current.instanceMatrix.needsUpdate = true;
      if (boulderRef.current.instanceColor) {
        boulderRef.current.instanceColor.needsUpdate = true;
      }
    }

    if (scrubRef.current) {
      let sPlaced = 0;
      for (let i = 0; i < scrubCount * 2 && sPlaced < scrubCount; i++) {
        const hashA = ((i * 61 + 29) % 100) / 100;
        const hashB = ((i * 37 + 13) % 100) / 100;
        const s = (i / (scrubCount * 2)) * 0.95 + 0.02;
        CORRIDOR_CURVE.getPointAt(s, pt);
        CORRIDOR_CURVE.getTangentAt(s, tangent).normalize();
        normal.crossVectors(up, tangent).normalize();

        const sideOffset = 3.25 + hashA * 2.4;
        const sxPos = pt.x + normal.x * sideOffset + (hashB - 0.5) * 1.2;
        const szPos = pt.z + normal.z * sideOffset;

        const nearStopA = sxPos > -29.5 && sxPos < 1.5 && szPos > -18.5;
        const nearStopB = sxPos > 15.5 && sxPos < 45.5 && szPos > -18.5;
        if (nearStopA || nearStopB) continue;

        const syPos = sampleTerrainHeight(sxPos, szPos, roadSamples);
        const sc = 0.65 + hashB * 0.85;
        dummy.position.set(sxPos, syPos - 0.02, szPos);
        dummy.rotation.set(0, hashA * Math.PI * 2, (hashB - 0.5) * 0.14);
        dummy.scale.set(sc, sc * (0.8 + hashA * 0.45), sc);
        dummy.updateMatrix();
        scrubRef.current.setMatrixAt(sPlaced, dummy.matrix);
        scrubRef.current.setColorAt(
          sPlaced,
          scrubPalette[sPlaced % scrubPalette.length],
        );
        sPlaced++;
      }
      scrubRef.current.count = sPlaced;
      scrubRef.current.instanceMatrix.needsUpdate = true;
      if (scrubRef.current.instanceColor) {
        scrubRef.current.instanceColor.needsUpdate = true;
      }
      scrubRef.current.computeBoundingSphere();
    }

    if (lampStructRef.current && lampBulbRef.current) {
      for (let i = 0; i < lampPosts.length; i++) {
        const lamp = lampPosts[i];
        dummy.position.set(lamp.x, 0, lamp.z);
        dummy.rotation.set(0, lamp.yaw, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        lampStructRef.current.setMatrixAt(i, dummy.matrix);
        lampBulbRef.current.setMatrixAt(i, dummy.matrix);
        lampHaloRef.current?.setMatrixAt(i, dummy.matrix);
        lampPoolRef.current?.setMatrixAt(i, dummy.matrix);
      }
      lampStructRef.current.count = lampPosts.length;
      lampStructRef.current.instanceMatrix.needsUpdate = true;
      lampStructRef.current.computeBoundingSphere();

      lampBulbRef.current.count = lampPosts.length;
      lampBulbRef.current.instanceMatrix.needsUpdate = true;
      lampBulbRef.current.computeBoundingSphere();

      if (lampHaloRef.current) {
        lampHaloRef.current.count = lampPosts.length;
        lampHaloRef.current.instanceMatrix.needsUpdate = true;
        lampHaloRef.current.computeBoundingSphere();
      }
      if (lampPoolRef.current) {
        lampPoolRef.current.count = lampPosts.length;
        lampPoolRef.current.instanceMatrix.needsUpdate = true;
        lampPoolRef.current.computeBoundingSphere();
      }
    }

    for (const ref of [
      laneDashRef,
      guardPostRef,
      guardPostShadowRef,
      reflectorRef,
      treeTrunkRef,
      treeLowerRef,
      treeMidRef,
      treeUpperRef,
      bgTreeRef,
      boulderRef,
    ]) {
      ref.current?.computeBoundingSphere();
    }

    if (staticEnvRef.current) {
      staticEnvRef.current.traverse((obj) => {
        obj.updateMatrix();
        obj.matrixAutoUpdate = false;
      });
    }
  }, [
    dashCount,
    treeCount,
    bgTreeCount,
    boulderCount,
    scrubCount,
    guardPostCount,
    guardrails,
    roadSamples,
    lampPosts,
  ]);

  useEffect(() => {
    return () => {
      terrainGeo.dispose();
      roadGeo.dispose();
      shoulderGeo.dispose();
      leftEdgeTubeGeo.dispose();
      rightEdgeTubeGeo.dispose();
      guardrails.mergedRailGeo.dispose();
      lampGeos.structGeo.dispose();
      lampGeos.haloGeo.dispose();
      lampGeos.bulbGeo.dispose();
      lampGeos.poolGeo.dispose();
      foliageGeos.lower.dispose();
      foliageGeos.mid.dispose();
      foliageGeos.upper.dispose();
      foliageGeos.bgSilhouette.dispose();
      foliageGeos.rock.dispose();
      foliageGeos.scrub.dispose();
      textures.asphalt?.dispose();
      textures.gravel?.dispose();
      textures.ground?.dispose();
      textures.concrete?.dispose();
      textures.ownContactShadow?.dispose();
      textures.sky?.dispose();
      textures.roadPool?.dispose();
      textures.lampHalo?.dispose();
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
    lampGeos,
    foliageGeos,
    textures,
  ]);

  return (
    <group>
      <group ref={staticEnvRef}>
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

      {/* Continuous brushed galvanized steel highway guardrails (merged) */}
      <mesh geometry={guardrails.mergedRailGeo}>
        <meshStandardMaterial
          color="#7c8781"
          metalness={0.78}
          roughness={0.34}
        />
      </mesh>
      <instancedMesh
        ref={guardPostRef}
        args={[undefined, undefined, Math.max(1, guardPostCount)]}
      >
        <boxGeometry args={[0.08, 0.72, 0.08]} />
        <meshStandardMaterial
          color="#2a312d"
          metalness={0.65}
          roughness={0.45}
        />
      </instancedMesh>
      {textures.contactShadow ? (
        <instancedMesh
          ref={guardPostShadowRef}
          args={[undefined, undefined, Math.max(1, guardPostCount)]}
        >
          <planeGeometry args={[0.42, 0.42]} />
          <meshBasicMaterial
            map={textures.contactShadow}
            transparent
            depthWrite={false}
            opacity={0.72}
          />
        </instancedMesh>
      ) : null}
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
              <meshStandardMaterial
                color="#3c443f"
                metalness={0.7}
                roughness={0.38}
              />
            </mesh>
          ))}
          <mesh position={[0, 3.35, 0.06]} castShadow={!isMobile}>
            <boxGeometry args={[2.8, 1.24, 0.08]} />
            <meshStandardMaterial
              color="#0e3a23"
              metalness={0.2}
              roughness={0.5}
            />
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
        <meshBasicMaterial
          color="#23bf5e"
          transparent
          opacity={0.55}
        />
      </mesh>
      <mesh geometry={rightEdgeTubeGeo}>
        <meshBasicMaterial
          color="#23bf5e"
          transparent
          opacity={0.55}
        />
      </mesh>

      {/* Dashed highway lane markings */}
      <instancedMesh ref={laneDashRef} args={[undefined, undefined, dashCount]}>
        <boxGeometry args={[0.1, 0.01, 0.72]} />
        <meshStandardMaterial color="#b4bcb7" roughness={0.75} />
      </instancedMesh>

      {/* Cantilevered highway lamp posts along north shoulder + soft asphalt light pools (instanced) */}
      <instancedMesh
        ref={lampStructRef}
        args={[lampGeos.structGeo, undefined, Math.max(1, lampPosts.length)]}
        castShadow={!isMobile}
      >
        <meshStandardMaterial
          color="#242b27"
          metalness={0.66}
          roughness={0.39}
        />
      </instancedMesh>
      <instancedMesh
        ref={lampBulbRef}
        args={[lampGeos.bulbGeo, undefined, Math.max(1, lampPosts.length)]}
      >
        <meshStandardMaterial
          color="#fff4de"
          emissive="#ffd8a8"
          emissiveIntensity={2.8}
          roughness={0.2}
        />
      </instancedMesh>
      {textures.lampHalo ? (
        <instancedMesh
          ref={lampHaloRef}
          args={[lampGeos.haloGeo, undefined, Math.max(1, lampPosts.length)]}
        >
          <meshBasicMaterial
            map={textures.lampHalo}
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
            forceSinglePass
            blending={THREE.AdditiveBlending}
            opacity={isMobile ? 0.105 : 0.145}
          />
        </instancedMesh>
      ) : null}
      {textures.roadPool ? (
        <instancedMesh
          ref={lampPoolRef}
          args={[lampGeos.poolGeo, undefined, Math.max(1, lampPosts.length)]}
        >
          <meshBasicMaterial
            map={textures.roadPool}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            opacity={0.82}
          />
        </instancedMesh>
      ) : null}

      {/* Multi-tiered irregular evergreen pines with per-instance forest green variation */}
      <instancedMesh
        ref={treeTrunkRef}
        args={[undefined, undefined, treeCount]}
      >
        <cylinderGeometry args={[0.11, 0.18, 1.5, 6]} />
        <meshStandardMaterial color="#1f1813" roughness={0.95} />
      </instancedMesh>
      <instancedMesh
        ref={treeLowerRef}
        args={[foliageGeos.lower, undefined, treeCount]}
      >
        <meshStandardMaterial color="#ffffff" roughness={0.93} />
      </instancedMesh>
      <instancedMesh
        ref={treeMidRef}
        args={[foliageGeos.mid, undefined, treeCount]}
      >
        <meshStandardMaterial color="#ffffff" roughness={0.92} />
      </instancedMesh>
      <instancedMesh
        ref={treeUpperRef}
        args={[foliageGeos.upper, undefined, treeCount]}
      >
        <meshStandardMaterial color="#ffffff" roughness={0.9} />
      </instancedMesh>

      {/* Distant background treeline ridge silhouettes receding into night mist */}
      <instancedMesh
        ref={bgTreeRef}
        args={[foliageGeos.bgSilhouette, undefined, bgTreeCount]}
      >
        <meshStandardMaterial color="#0b1410" roughness={0.96} />
      </instancedMesh>

      {/* Irregular, partially embedded basalt & slate roadside rock formations */}
      <instancedMesh
        ref={boulderRef}
        args={[foliageGeos.rock, undefined, boulderCount]}
      >
        <meshStandardMaterial
          color="#ffffff"
          roughness={0.95}
          metalness={0.03}
        />
      </instancedMesh>

      {/* Low-lying roadside grass tufts & scrub clusters near guardrails and rocks */}
      <instancedMesh
        ref={scrubRef}
        args={[foliageGeos.scrub, undefined, scrubCount]}
      >
        <meshStandardMaterial
          color="#ffffff"
          roughness={0.92}
          side={THREE.DoubleSide}
        />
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
      </group>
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
        dampedProgressRef={dampedProgressRef}
        role="shipper"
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
        dampedProgressRef={dampedProgressRef}
        role="receiver"
        handsWorldPosRef={receiverHandsWorldPosRef}
      />

      {/* Single animated truck driver exiting cab pilot seat at Stop A & Stop B */}
      <AnimatedDriver
        dampedProgressRef={dampedProgressRef}
        driverHandsWorldPosRef={driverHandsWorldPosRef}
        contactShadowTex={textures.contactShadow}
      />

      {/* Balanced key light illuminating the final hero truck & driver without washout */}
      <pointLight
        position={[
          HERO_KEY_LIGHT_POS.x,
          HERO_KEY_LIGHT_POS.y,
          HERO_KEY_LIGHT_POS.z,
        ]}
        color="#f7f4ee"
        intensity={isMobile ? 32 : 35}
        distance={30}
        decay={1.8}
      />
    </group>
  );
}

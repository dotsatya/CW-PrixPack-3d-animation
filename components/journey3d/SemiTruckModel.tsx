"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { buildMergedGeometry } from "./geometryHelpers";
import {
  CORRIDOR_CURVE,
  CORRIDOR_LENGTH,
  getBrakeIntensity,
  getCabDoorOpenFactor,
  getCargoDoorOpenFactor,
  getTruckSplineProgress,
  smoothstep,
} from "./journeyPath";
import {
  createContactShadowTexture,
  createHeadlightBeamTexture,
  createPrixPackTrailerDecalTexture,
} from "./proceduralTextures";

interface SemiTruckModelProps {
  dampedProgressRef: React.MutableRefObject<number>;
  /** Shared world-space anchor of the parcel bay pocket inside the trailer skirt. */
  cargoBayWorldPosRef: React.MutableRefObject<THREE.Vector3>;
  /** Shared live tractor world position so the camera tracks the truck directly. */
  tractorWorldPosRef: React.MutableRefObject<THREE.Vector3>;
  /** Shared live tractor forward angle (radians) for aligning the parcel in transit. */
  truckHeadingRef: React.MutableRefObject<number>;
  contactShadowTex?: THREE.CanvasTexture | null;
  envMap?: THREE.CubeTexture | null;
  brakeSettlingRef?: React.MutableRefObject<boolean>;
  isMobile?: boolean;
}

const WHEEL_RADIUS = 0.44;

/**
 * Procedural Class-8 Articulated Semi-Truck Model.
 * Static body sub-parts per material are merged into shared `BufferGeometry` meshes
 * to minimize WebGL draw calls while keeping articulated doors, hitch, wheels, and
 * brake lights animated at 1:1 fidelity.
 */
export function SemiTruckModel({
  dampedProgressRef,
  cargoBayWorldPosRef,
  tractorWorldPosRef,
  truckHeadingRef,
  contactShadowTex: sharedContactShadowTex = null,
  envMap = null,
  brakeSettlingRef,
  isMobile = false,
}: SemiTruckModelProps) {
  const tractorRef = useRef<THREE.Group>(null);
  const trailerRef = useRef<THREE.Group>(null);
  const cabDoorRef = useRef<THREE.Group>(null);
  const cargoDoorRef = useRef<THREE.Group>(null);
  const cargoAnchorRef = useRef<THREE.Object3D>(null);
  const wheelRefs = useRef<(THREE.Group | null)[]>([]);
  const brakeMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const heroRimLightRef = useRef<THREE.PointLight>(null);
  const lastProgressRef = useRef(-1);

  const tempTractorPos = useMemo(() => new THREE.Vector3(), []);
  const tempTractorAhead = useMemo(() => new THREE.Vector3(), []);
  const tempHitchWorld = useMemo(() => new THREE.Vector3(), []);
  const tempTrailerRear = useMemo(() => new THREE.Vector3(), []);
  const tempForward = useMemo(() => new THREE.Vector3(), []);

  const materials = useMemo(() => {
    const cabPaint = new THREE.MeshStandardMaterial({
      color: "#2d3430",
      metalness: 0.28,
      roughness: 0.36,
      envMap: envMap ?? undefined,
      envMapIntensity: 0.8,
    });
    const chassisMetal = new THREE.MeshStandardMaterial({
      color: "#181d1b",
      metalness: 0.6,
      roughness: 0.44,
    });
    const chrome = new THREE.MeshStandardMaterial({
      color: "#cfd6d2",
      metalness: 0.9,
      roughness: 0.18,
      envMap: envMap ?? undefined,
      envMapIntensity: 0.95,
    });
    const darkGlass = new THREE.MeshStandardMaterial({
      color: "#0b100e",
      metalness: 0.25,
      roughness: 0.08,
      envMap: envMap ?? undefined,
      envMapIntensity: 1.0,
    });
    const rubber = new THREE.MeshStandardMaterial({
      color: "#161918",
      metalness: 0.04,
      roughness: 0.88,
    });
    const trailerBody = new THREE.MeshStandardMaterial({
      color: "#323a35",
      metalness: 0.24,
      roughness: 0.42,
      envMap: envMap ?? undefined,
      envMapIntensity: 0.72,
    });
    const trailerTrim = new THREE.MeshStandardMaterial({
      color: "#9aa29d",
      metalness: 0.72,
      roughness: 0.3,
    });
    const accentGreen = new THREE.MeshStandardMaterial({
      color: "#27d968",
      emissive: "#27d968",
      emissiveIntensity: 0.25,
      roughness: 0.35,
    });
    const bayInterior = new THREE.MeshStandardMaterial({
      color: "#151d18",
      emissive: "#27d968",
      emissiveIntensity: 0.14,
      roughness: 0.6,
    });
    const headlight = new THREE.MeshStandardMaterial({
      color: "#fff8e8",
      emissive: "#ffefc9",
      emissiveIntensity: 3.2,
      roughness: 0.1,
    });
    const amberMarker = new THREE.MeshStandardMaterial({
      color: "#f5a524",
      emissive: "#f59e0b",
      emissiveIntensity: 1.8,
      roughness: 0.2,
    });

    return {
      cabPaint,
      chassisMetal,
      chrome,
      darkGlass,
      rubber,
      trailerBody,
      trailerTrim,
      accentGreen,
      bayInterior,
      headlight,
      amberMarker,
    };
  }, [envMap]);

  const decals = useMemo(() => {
    if (typeof document === "undefined") {
      return {
        ownContactShadowTex: null as THREE.CanvasTexture | null,
        contactShadowTex: null as THREE.CanvasTexture | null,
        headlightBeamTex: null as THREE.CanvasTexture | null,
        prixPackDecalTex: null as THREE.CanvasTexture | null,
      };
    }
    const ownContactShadowTex = sharedContactShadowTex
      ? null
      : createContactShadowTexture();
    return {
      ownContactShadowTex,
      contactShadowTex: sharedContactShadowTex ?? ownContactShadowTex,
      headlightBeamTex: createHeadlightBeamTexture(),
      prixPackDecalTex: createPrixPackTrailerDecalTexture(),
    };
  }, [sharedContactShadowTex]);

  const geos = useMemo(() => {
    // Reusable primitives only for building merged static parts (disposed immediately)
    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    const fifthWheelCyl = new THREE.CylinderGeometry(0.42, 0.42, 0.08, 16);
    const stackCyl = new THREE.CylinderGeometry(0.055, 0.055, 1.95, 12);
    const tankCyl = new THREE.CylinderGeometry(0.22, 0.22, 1.18, 14);

    const tractorChassis = buildMergedGeometry([
      { geo: unitBox, pos: [0, 0.52, -0.15], scale: [0.92, 0.22, 4.35] },
      { geo: unitBox, pos: [0, 1.08, 2.115], scale: [0.96, 0.64, 0.02] },
      { geo: unitBox, pos: [0.884, 1.48, 0.28], scale: [0.012, 1.15, 0.78] },
      { geo: fifthWheelCyl, pos: [0, 0.72, -1.35] },
    ]);

    const tractorChrome = buildMergedGeometry([
      { geo: unitBox, pos: [0, 0.44, 2.08], scale: [1.82, 0.3, 0.24] },
      { geo: unitBox, pos: [0, 1.08, 2.08], scale: [1.12, 0.78, 0.06] },
      ...[-0.2, -0.07, 0.06, 0.19].map((yOffset) => ({
        geo: unitBox,
        pos: [0, 1.08 + yOffset, 2.125] as [number, number, number],
        scale: [0.94, 0.03, 0.02] as [number, number, number],
      })),
      ...[1, -1].flatMap((sign) => [
        {
          geo: unitBox,
          pos: [sign * 1.02 - sign * 0.08, 1.92, 0.68] as [number, number, number],
          scale: [0.18, 0.03, 0.03] as [number, number, number],
        },
        {
          geo: unitBox,
          pos: [sign * 1.02, 1.92, 0.68] as [number, number, number],
          scale: [0.07, 0.34, 0.14] as [number, number, number],
        },
      ]),
      { geo: unitBox, pos: [0.902, 1.38, 0.04], scale: [0.02, 0.045, 0.14] },
      { geo: stackCyl, pos: [0.82, 2.05, -1.42] },
      { geo: stackCyl, pos: [-0.82, 2.05, -1.42] },
      { geo: tankCyl, pos: [0.76, 0.54, 0.28], rot: [Math.PI / 2, 0, 0] },
      { geo: tankCyl, pos: [-0.76, 0.54, 0.28], rot: [Math.PI / 2, 0, 0] },
    ]);

    const tractorCabPaint = buildMergedGeometry([
      { geo: unitBox, pos: [0, 1.1, 1.38], scale: [1.66, 0.88, 1.38] },
      {
        geo: unitBox,
        pos: [0, 1.54, 1.35],
        rot: [0.14, 0, 0],
        scale: [1.58, 0.16, 1.25],
      },
      { geo: unitBox, pos: [0, 1.66, 0.18], scale: [1.76, 1.64, 1.3] },
      { geo: unitBox, pos: [0, 1.84, -0.82], scale: [1.78, 2.0, 1.15] },
      {
        geo: unitBox,
        pos: [0, 2.86, -0.25],
        rot: [0.26, 0, 0],
        scale: [1.68, 0.24, 1.4],
      },
      { geo: unitBox, pos: [0.892, 1.48, 0.28], scale: [0.01, 1.11, 0.74] },
    ]);

    const tractorDarkGlass = buildMergedGeometry([
      {
        geo: unitBox,
        pos: [0, 1.98, 0.84],
        rot: [-0.18, 0, 0],
        scale: [1.56, 0.64, 0.05],
      },
      { geo: unitBox, pos: [0.885, 1.98, 0.3], scale: [0.04, 0.5, 0.72] },
    ]);

    const tractorAccentGreen = buildMergedGeometry([
      { geo: unitBox, pos: [0.892, 1.14, -0.45], scale: [0.015, 0.04, 1.65] },
      { geo: unitBox, pos: [-0.892, 1.14, -0.45], scale: [0.015, 0.04, 1.65] },
    ]);

    const tractorHeadlight = buildMergedGeometry([
      { geo: unitBox, pos: [-0.68, 0.84, 2.09], scale: [0.22, 0.12, 0.04] },
      { geo: unitBox, pos: [0.68, 0.84, 2.09], scale: [0.22, 0.12, 0.04] },
    ]);

    const tractorAmberMarker = buildMergedGeometry(
      [-0.36, 0, 0.36].map((xPos) => ({
        geo: unitBox,
        pos: [xPos, 2.52, 0.76] as [number, number, number],
        scale: [0.07, 0.04, 0.05] as [number, number, number],
      })),
    );

    const trailerBody = new THREE.BoxGeometry(1.82, 2.38, 7.65);

    const trailerTrim = buildMergedGeometry([
      { geo: unitBox, pos: [0, 3.35, -3.5], scale: [1.85, 0.06, 7.68] },
      { geo: unitBox, pos: [0, 0.97, -3.5], scale: [1.85, 0.08, 7.68] },
      ...[-6.2, -4.85, -3.5, -2.15, -0.8].flatMap((zPos) => [
        {
          geo: unitBox,
          pos: [0.914, 2.15, zPos] as [number, number, number],
          scale: [0.014, 2.3, 0.04] as [number, number, number],
        },
        {
          geo: unitBox,
          pos: [-0.914, 2.15, zPos] as [number, number, number],
          scale: [0.014, 2.3, 0.04] as [number, number, number],
        },
      ]),
    ]);

    const trailerAccentGreen = buildMergedGeometry([
      { geo: unitBox, pos: [0.918, 2.02, -2.4], scale: [0.012, 0.07, 4.4] },
      { geo: unitBox, pos: [-0.918, 2.02, -2.4], scale: [0.012, 0.07, 4.4] },
    ]);

    const trailerChassis = buildMergedGeometry([
      { geo: unitBox, pos: [0.88, 0.68, -2.75], scale: [0.04, 0.48, 3.6] },
      { geo: unitBox, pos: [-0.88, 0.68, -4.0], scale: [0.04, 0.48, 1.5] },
      // Bay floor + front & rear bay walls
      { geo: unitBox, pos: [-0.62, 0.5, -2.15], scale: [0.52, 0.04, 0.96] },
      { geo: unitBox, pos: [-0.62, 0.72, -1.69], scale: [0.52, 0.44, 0.04] },
      { geo: unitBox, pos: [-0.62, 0.72, -2.61], scale: [0.52, 0.44, 0.04] },
      // Rear trailer doors
      { geo: unitBox, pos: [0, 2.15, -7.33], scale: [1.76, 2.26, 0.04] },
    ]);

    const trailerBayInterior = buildMergedGeometry([
      { geo: unitBox, pos: [-0.62, 0.94, -2.15], scale: [0.52, 0.04, 0.96] },
      { geo: unitBox, pos: [-0.38, 0.72, -2.15], scale: [0.04, 0.44, 0.96] },
    ]);

    const trailerMudflaps = buildMergedGeometry([
      { geo: unitBox, pos: [-0.66, 0.42, -7.28], scale: [0.42, 0.48, 0.03] },
      { geo: unitBox, pos: [0.66, 0.42, -7.28], scale: [0.42, 0.48, 0.03] },
    ]);

    const trailerRearBumper = new THREE.BoxGeometry(1.72, 0.14, 0.12);
    const brakeLightsGeo = buildMergedGeometry([
      { geo: unitBox, pos: [-0.7, 0.84, -7.35], scale: [0.24, 0.09, 0.04] },
      { geo: unitBox, pos: [0.7, 0.84, -7.35], scale: [0.24, 0.09, 0.04] },
    ]);

    // Shared wheel geometries (rotated onto Z axis once)
    const wheelTire = new THREE.CylinderGeometry(
      WHEEL_RADIUS,
      WHEEL_RADIUS,
      0.26,
      16,
    );
    wheelTire.rotateZ(Math.PI / 2);

    const wheelDualTire = new THREE.CylinderGeometry(
      WHEEL_RADIUS,
      WHEEL_RADIUS,
      0.24,
      14,
    );
    wheelDualTire.rotateZ(Math.PI / 2);

    const wheelRim = new THREE.CylinderGeometry(0.26, 0.26, 0.27, 14);
    wheelRim.rotateZ(Math.PI / 2);

    const wheelHub = new THREE.CylinderGeometry(0.11, 0.11, 0.06, 10);
    wheelHub.rotateZ(Math.PI / 2);

    // Cab door parts
    const cabDoorFrame = new THREE.BoxGeometry(0.016, 1.15, 0.78);
    const cabDoorPanel = new THREE.BoxGeometry(0.014, 1.11, 0.74);
    const cabDoorGlass = new THREE.BoxGeometry(0.036, 0.5, 0.72);
    const cabDoorHandle = new THREE.BoxGeometry(0.02, 0.045, 0.14);

    // Cargo bay hatch parts
    const cargoDoorPanel = new THREE.BoxGeometry(0.04, 0.46, 0.96);
    const cargoDoorStripe = new THREE.BoxGeometry(0.01, 0.045, 0.78);

    // Shared decals & lights planes
    const beamPlane = new THREE.PlaneGeometry(2.35, 9.2);
    const tractorShadowPlane = new THREE.PlaneGeometry(2.55, 5.1);
    const trailerShadowPlane = new THREE.PlaneGeometry(2.55, 8.6);
    const decalPlane = new THREE.PlaneGeometry(4.6, 1.15);

    unitBox.dispose();
    fifthWheelCyl.dispose();
    stackCyl.dispose();
    tankCyl.dispose();

    return {
      tractorChassis,
      tractorChrome,
      tractorCabPaint,
      tractorDarkGlass,
      tractorAccentGreen,
      tractorHeadlight,
      tractorAmberMarker,
      trailerBody,
      trailerTrim,
      trailerAccentGreen,
      trailerChassis,
      trailerBayInterior,
      trailerMudflaps,
      trailerRearBumper,
      brakeLightsGeo,
      wheelTire,
      wheelDualTire,
      wheelRim,
      wheelHub,
      cabDoorFrame,
      cabDoorPanel,
      cabDoorGlass,
      cabDoorHandle,
      cargoDoorPanel,
      cargoDoorStripe,
      beamPlane,
      tractorShadowPlane,
      trailerShadowPlane,
      decalPlane,
    };
  }, []);

  useEffect(() => {
    return () => {
      decals.ownContactShadowTex?.dispose();
      decals.headlightBeamTex?.dispose();
      decals.prixPackDecalTex?.dispose();
      Object.values(geos).forEach((g) => g.dispose());
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [decals, geos, materials]);

  useFrame((_, delta) => {
    const tractor = tractorRef.current;
    const trailer = trailerRef.current;
    if (!tractor || !trailer) return;

    const p = dampedProgressRef.current;
    const isSettled = Math.abs(p - lastProgressRef.current) < 1e-5;
    if (!isSettled) {
      lastProgressRef.current = p;
      const s = getTruckSplineProgress(p);

      CORRIDOR_CURVE.getPointAt(s, tempTractorPos);
      CORRIDOR_CURVE.getPointAt(Math.min(1, s + 0.012), tempTractorAhead);

      tractor.position.copy(tempTractorPos);
      tractor.lookAt(tempTractorAhead);
      tractorWorldPosRef.current.copy(tempTractorPos);

      tempForward.subVectors(tempTractorAhead, tempTractorPos).normalize();
      truckHeadingRef.current = Math.atan2(tempForward.x, tempForward.z);

      tempHitchWorld.copy(tempTractorPos).addScaledVector(tempForward, -1.35);

      const trailerSpanS = 6.6 / CORRIDOR_LENGTH;
      const rearS = Math.max(0.001, s - trailerSpanS);
      CORRIDOR_CURVE.getPointAt(rearS, tempTrailerRear);

      trailer.position.copy(tempHitchWorld);
      trailer.lookAt(
        tempHitchWorld.x * 2 - tempTrailerRear.x,
        tempHitchWorld.y,
        tempHitchWorld.z * 2 - tempTrailerRear.z,
      );

      if (cargoAnchorRef.current) {
        cargoAnchorRef.current.updateWorldMatrix(true, false);
        cargoAnchorRef.current.getWorldPosition(cargoBayWorldPosRef.current);
      }

      if (cargoDoorRef.current) {
        const openFactor = getCargoDoorOpenFactor(p);
        cargoDoorRef.current.rotation.z = -openFactor * (Math.PI * 0.48);
      }

      if (cabDoorRef.current) {
        const cabDoorOpen = getCabDoorOpenFactor(p);
        cabDoorRef.current.rotation.y = cabDoorOpen * (Math.PI * 0.42);
      }

      const wheelAngle = (s * CORRIDOR_LENGTH) / WHEEL_RADIUS;
      for (const wheel of wheelRefs.current) {
        if (wheel) wheel.rotation.x = wheelAngle;
      }

      const rimOpacity = 1 - smoothstep(0.015, 0.08, p);
      if (heroRimLightRef.current) {
        heroRimLightRef.current.intensity =
          rimOpacity * (isMobile ? 4.5 : 7.0);
      }
    }

    const dt = Math.min(delta, 0.05);
    const targetEmissive = getBrakeIntensity(p) * 3.0;
    if (brakeMatRef.current) {
      const next = THREE.MathUtils.damp(
        brakeMatRef.current.emissiveIntensity,
        targetEmissive,
        8,
        dt,
      );
      brakeMatRef.current.emissiveIntensity = next;
      if (brakeSettlingRef) {
        brakeSettlingRef.current = Math.abs(next - targetEmissive) > 0.004;
      }
    }
  });

  const registerWheel = (idx: number) => (el: THREE.Group | null) => {
    wheelRefs.current[idx] = el;
  };

  const renderWheelAssembly = (
    idx: number,
    position: [number, number, number],
    isDual = false,
    side: "left" | "right" = "left",
  ) => {
    const dir = side === "left" ? 1 : -1;
    return (
      <group key={idx} ref={registerWheel(idx)} position={position}>
        <mesh
          geometry={geos.wheelTire}
          material={materials.rubber}
          castShadow={!isMobile}
        />
        <mesh geometry={geos.wheelRim} material={materials.chrome} />
        <mesh
          position={[dir * 0.13, 0, 0]}
          geometry={geos.wheelHub}
          material={materials.chassisMetal}
        />
        {isDual ? (
          <mesh
            position={[-dir * 0.28, 0, 0]}
            geometry={geos.wheelDualTire}
            material={materials.rubber}
          />
        ) : null}
      </group>
    );
  };

  return (
    <group>
      {/* ARTICULATED CLASS-8 SLEEPER TRACTOR */}
      <group ref={tractorRef}>
        <mesh
          geometry={geos.tractorChassis}
          material={materials.chassisMetal}
          castShadow={!isMobile}
        />
        <mesh
          geometry={geos.tractorChrome}
          material={materials.chrome}
          castShadow={!isMobile}
        />
        <mesh
          geometry={geos.tractorCabPaint}
          material={materials.cabPaint}
          castShadow={!isMobile}
          receiveShadow
        />
        <mesh geometry={geos.tractorDarkGlass} material={materials.darkGlass} />
        <mesh
          geometry={geos.tractorAccentGreen}
          material={materials.accentGreen}
        />
        <mesh geometry={geos.tractorHeadlight} material={materials.headlight} />
        <mesh
          geometry={geos.tractorAmberMarker}
          material={materials.amberMarker}
        />

        {/* Passenger-side (-X) hinged cab pilot door (opens when driver exits, closes when driver sits) */}
        <group ref={cabDoorRef} position={[-0.89, 1.48, 0.65]}>
          <mesh
            position={[0.006, 0, -0.37]}
            geometry={geos.cabDoorFrame}
            material={materials.chassisMetal}
          />
          <mesh
            position={[-0.002, 0, -0.37]}
            geometry={geos.cabDoorPanel}
            material={materials.cabPaint}
          />
          <mesh
            position={[0.005, 0.5, -0.35]}
            geometry={geos.cabDoorGlass}
            material={materials.darkGlass}
          />
          <mesh
            position={[-0.012, -0.1, -0.61]}
            geometry={geos.cabDoorHandle}
            material={materials.chrome}
          />
        </group>

        {decals.headlightBeamTex ? (
          <>
            {[-0.68, 0.68].map((xPos, i) => (
              <mesh
                key={i}
                position={[xPos * 0.88, 0.042, 6.75]}
                rotation={[-Math.PI / 2, 0, Math.PI]}
                geometry={geos.beamPlane}
              >
                <meshBasicMaterial
                  map={decals.headlightBeamTex}
                  transparent
                  depthWrite={false}
                  blending={THREE.AdditiveBlending}
                  opacity={isMobile ? 0.56 : 0.72}
                />
              </mesh>
            ))}
          </>
        ) : null}

        <pointLight
          position={[0, 0.9, 3.6]}
          color="#ffecc4"
          intensity={isMobile ? 5.5 : 8.5}
          distance={16}
          decay={2}
        />

        {decals.contactShadowTex ? (
          <mesh
            position={[0, 0.028, 0.12]}
            rotation={[-Math.PI / 2, 0, 0]}
            geometry={geos.tractorShadowPlane}
          >
            <meshBasicMaterial
              map={decals.contactShadowTex}
              transparent
              depthWrite={false}
              opacity={0.78}
            />
          </mesh>
        ) : null}

        {renderWheelAssembly(0, [0.88, WHEEL_RADIUS, 1.52], false, "left")}
        {renderWheelAssembly(1, [-0.88, WHEEL_RADIUS, 1.52], false, "right")}
        {renderWheelAssembly(2, [0.88, WHEEL_RADIUS, -0.95], true, "left")}
        {renderWheelAssembly(3, [-0.88, WHEEL_RADIUS, -0.95], true, "right")}
        {renderWheelAssembly(4, [0.88, WHEEL_RADIUS, -1.92], true, "left")}
        {renderWheelAssembly(5, [-0.88, WHEEL_RADIUS, -1.92], true, "right")}
      </group>

      {/* ARTICULATED 53-FT DRY VAN TRAILER */}
      <group ref={trailerRef}>
        <mesh
          position={[0, 2.15, -3.5]}
          geometry={geos.trailerBody}
          material={materials.trailerBody}
          castShadow={!isMobile}
          receiveShadow
        />
        <mesh
          geometry={geos.trailerTrim}
          material={materials.trailerTrim}
        />
        <mesh
          geometry={geos.trailerAccentGreen}
          material={materials.accentGreen}
        />
        <mesh
          geometry={geos.trailerChassis}
          material={materials.chassisMetal}
        />
        <mesh
          geometry={geos.trailerBayInterior}
          material={materials.bayInterior}
        />
        <mesh
          geometry={geos.trailerMudflaps}
          material={materials.rubber}
        />
        <mesh
          position={[0, 0.62, -7.32]}
          geometry={geos.trailerRearBumper}
          material={materials.chrome}
        />

        {decals.prixPackDecalTex ? (
          <mesh
            position={[-0.928, 2.64, -3.45]}
            rotation={[0, -Math.PI / 2, 0]}
            geometry={geos.decalPlane}
          >
            <meshStandardMaterial
              map={decals.prixPackDecalTex}
              emissiveMap={decals.prixPackDecalTex}
              emissive="#ffffff"
              emissiveIntensity={0.65}
              transparent
              depthWrite={false}
              polygonOffset
              polygonOffsetFactor={-2}
              roughness={0.35}
              metalness={0.15}
            />
          </mesh>
        ) : null}

        <pointLight
          ref={heroRimLightRef}
          position={[-6.5, 3.6, -2.8]}
          color="#d8f5e3"
          intensity={isMobile ? 4.5 : 7.0}
          distance={20}
          decay={2}
        />

        {decals.contactShadowTex ? (
          <mesh
            position={[0, 0.026, -3.55]}
            rotation={[-Math.PI / 2, 0, 0]}
            geometry={geos.trailerShadowPlane}
          >
            <meshBasicMaterial
              map={decals.contactShadowTex}
              transparent
              depthWrite={false}
              opacity={0.76}
            />
          </mesh>
        ) : null}

        {/* PRIXPACK PASSENGER-SIDE BELLY PARCEL BAY */}
        <group position={[-0.68, 0.72, -2.15]}>
          <object3D ref={cargoAnchorRef} position={[-0.02, -0.02, 0]} />
          <group ref={cargoDoorRef} position={[-0.2, 0.22, 0]}>
            <mesh
              position={[0, -0.22, 0]}
              geometry={geos.cargoDoorPanel}
              material={materials.cabPaint}
            />
            <mesh
              position={[-0.025, -0.22, 0]}
              geometry={geos.cargoDoorStripe}
              material={materials.accentGreen}
            />
          </group>
        </group>

        {/* Rear tail / brake lights (merged) */}
        <mesh geometry={geos.brakeLightsGeo}>
          <meshStandardMaterial
            ref={brakeMatRef}
            color="#ef4444"
            emissive="#ef4444"
            emissiveIntensity={0.54}
            roughness={0.2}
          />
        </mesh>

        {renderWheelAssembly(6, [0.88, WHEEL_RADIUS, -5.7], true, "left")}
        {renderWheelAssembly(7, [-0.88, WHEEL_RADIUS, -5.7], true, "right")}
        {renderWheelAssembly(8, [0.88, WHEEL_RADIUS, -6.68], true, "left")}
        {renderWheelAssembly(9, [-0.88, WHEEL_RADIUS, -6.68], true, "right")}
      </group>
    </group>
  );
}

"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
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
  isMobile?: boolean;
}

const WHEEL_RADIUS = 0.44;

/**
 * Procedural Class-8 Articulated Semi-Truck Fallback Model.
 *
 * NOTE (Asset Replacement): No external `.glb`/`.gltf` semi-truck model was
 * present in `public/`. This articulated multi-part Three.js model includes
 * a dedicated illuminated passenger-side PrixPack parcel bay with an animated
 * hinged hatch door so packages visibly enter/exit without clipping solid walls.
 */
export function SemiTruckModel({
  dampedProgressRef,
  cargoBayWorldPosRef,
  tractorWorldPosRef,
  truckHeadingRef,
  isMobile = false,
}: SemiTruckModelProps) {
  const tractorRef = useRef<THREE.Group>(null);
  const trailerRef = useRef<THREE.Group>(null);
  const cabDoorRef = useRef<THREE.Group>(null);
  const cargoDoorRef = useRef<THREE.Group>(null);
  const cargoAnchorRef = useRef<THREE.Object3D>(null);
  const wheelRefs = useRef<(THREE.Group | null)[]>([]);
  const brakeLeftMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const brakeRightMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const prixPackDecalRef = useRef<THREE.Mesh>(null);
  const prixPackDecalMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const heroRimLightRef = useRef<THREE.PointLight>(null);
  const lastProgressRef = useRef(-1);

  const tempTractorPos = useMemo(() => new THREE.Vector3(), []);
  const tempTractorAhead = useMemo(() => new THREE.Vector3(), []);
  const tempHitchWorld = useMemo(() => new THREE.Vector3(), []);
  const tempTrailerRear = useMemo(() => new THREE.Vector3(), []);
  const tempForward = useMemo(() => new THREE.Vector3(), []);

  const materials = useMemo(() => {
    const cabPaint = new THREE.MeshPhysicalMaterial({
      color: "#28302b",
      metalness: 0.56,
      roughness: 0.24,
      clearcoat: 0.92,
      clearcoatRoughness: 0.12,
    });
    const chassisMetal = new THREE.MeshStandardMaterial({
      color: "#121514",
      metalness: 0.65,
      roughness: 0.45,
    });
    const chrome = new THREE.MeshStandardMaterial({
      color: "#cfd6d2",
      metalness: 0.92,
      roughness: 0.16,
    });
    const darkGlass = new THREE.MeshPhysicalMaterial({
      color: "#090d0b",
      metalness: 0.1,
      roughness: 0.06,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
    });
    const rubber = new THREE.MeshStandardMaterial({
      color: "#141615",
      metalness: 0.04,
      roughness: 0.9,
    });
    const trailerBody = new THREE.MeshStandardMaterial({
      color: "#313934",
      metalness: 0.34,
      roughness: 0.44,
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
  }, []);

  const decals = useMemo(() => {
    if (typeof document === "undefined") {
      return {
        contactShadowTex: null,
        headlightBeamTex: null,
        prixPackDecalTex: null,
      };
    }
    return {
      contactShadowTex: createContactShadowTexture(),
      headlightBeamTex: createHeadlightBeamTexture(),
      prixPackDecalTex: createPrixPackTrailerDecalTexture(),
    };
  }, []);

  useEffect(() => {
    return () => {
      decals.contactShadowTex?.dispose();
      decals.headlightBeamTex?.dispose();
      decals.prixPackDecalTex?.dispose();
    };
  }, [decals]);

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

      // Fifth-wheel hitch world position (-1.35 along tractor local Z)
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

      // Read exact world position of the passenger-side cargo bay anchor
      if (cargoAnchorRef.current) {
        cargoAnchorRef.current.updateWorldMatrix(true, false);
        cargoAnchorRef.current.getWorldPosition(cargoBayWorldPosRef.current);
      }

      // Animate hinged passenger-side cargo locker door cleanly (swings outward toward -X/+Z)
      if (cargoDoorRef.current) {
        const openFactor = getCargoDoorOpenFactor(p);
        cargoDoorRef.current.rotation.z = -openFactor * (Math.PI * 0.48);
      }

      // Animate passenger-side cab pilot door (hinged at front A-pillar, swings outward toward -X)
      if (cabDoorRef.current) {
        const cabDoorOpen = getCabDoorOpenFactor(p);
        cabDoorRef.current.rotation.y = cabDoorOpen * (Math.PI * 0.42);
      }

      // Rotate all 18 wheels proportionally to road distance
      const wheelAngle = (s * CORRIDOR_LENGTH) / WHEEL_RADIUS;
      for (const wheel of wheelRefs.current) {
        if (wheel) wheel.rotation.x = wheelAngle;
      }

      // Fade out only the 1st-frame studio rim light as the journey begins; keep PrixPack logo permanent
      const rimOpacity = 1 - smoothstep(0.015, 0.08, p);
      if (heroRimLightRef.current) {
        heroRimLightRef.current.intensity = rimOpacity * (isMobile ? 4.5 : 7.0);
      }
    }

    // Dynamic brake light brightness
    const targetEmissive = getBrakeIntensity(p) * 3.0;
    if (brakeLeftMatRef.current) {
      brakeLeftMatRef.current.emissiveIntensity = THREE.MathUtils.damp(
        brakeLeftMatRef.current.emissiveIntensity,
        targetEmissive,
        8,
        delta,
      );
    }
    if (brakeRightMatRef.current) {
      brakeRightMatRef.current.emissiveIntensity = THREE.MathUtils.damp(
        brakeRightMatRef.current.emissiveIntensity,
        targetEmissive,
        8,
        delta,
      );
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
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow={!isMobile}>
          <cylinderGeometry args={[WHEEL_RADIUS, WHEEL_RADIUS, 0.26, 20]} />
          <primitive object={materials.rubber} attach="material" />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.26, 0.26, 0.27, 16]} />
          <primitive object={materials.chrome} attach="material" />
        </mesh>
        <mesh position={[dir * 0.13, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.11, 0.11, 0.06, 12]} />
          <primitive object={materials.chassisMetal} attach="material" />
        </mesh>
        {isDual ? (
          <mesh position={[-dir * 0.28, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[WHEEL_RADIUS, WHEEL_RADIUS, 0.24, 18]} />
            <primitive object={materials.rubber} attach="material" />
          </mesh>
        ) : null}
      </group>
    );
  };

  return (
    <group>
      {/* ARTICULATED CLASS-8 SLEEPER TRACTOR (local +Z = forward, -X = right/passenger side) */}
      <group ref={tractorRef}>
        <mesh position={[0, 0.52, -0.15]} castShadow={!isMobile}>
          <boxGeometry args={[0.92, 0.22, 4.35]} />
          <primitive object={materials.chassisMetal} attach="material" />
        </mesh>

        <mesh position={[0, 0.44, 2.08]} castShadow={!isMobile}>
          <boxGeometry args={[1.82, 0.3, 0.24]} />
          <primitive object={materials.chrome} attach="material" />
        </mesh>

        <mesh position={[0, 1.1, 1.38]} castShadow={!isMobile} receiveShadow>
          <boxGeometry args={[1.66, 0.88, 1.38]} />
          <primitive object={materials.cabPaint} attach="material" />
        </mesh>
        <mesh
          position={[0, 1.54, 1.35]}
          rotation={[0.14, 0, 0]}
          castShadow={!isMobile}
        >
          <boxGeometry args={[1.58, 0.16, 1.25]} />
          <primitive object={materials.cabPaint} attach="material" />
        </mesh>

        <mesh position={[0, 1.08, 2.08]}>
          <boxGeometry args={[1.12, 0.78, 0.06]} />
          <primitive object={materials.chrome} attach="material" />
        </mesh>
        <mesh position={[0, 1.08, 2.115]}>
          <boxGeometry args={[0.96, 0.64, 0.02]} />
          <primitive object={materials.chassisMetal} attach="material" />
        </mesh>
        {[-0.2, -0.07, 0.06, 0.19].map((yOffset, i) => (
          <mesh key={i} position={[0, 1.08 + yOffset, 2.125]}>
            <boxGeometry args={[0.94, 0.03, 0.02]} />
            <primitive object={materials.chrome} attach="material" />
          </mesh>
        ))}

        <mesh position={[0, 1.66, 0.18]} castShadow={!isMobile} receiveShadow>
          <boxGeometry args={[1.76, 1.64, 1.3]} />
          <primitive object={materials.cabPaint} attach="material" />
        </mesh>
        <mesh position={[0, 1.84, -0.82]} castShadow={!isMobile} receiveShadow>
          <boxGeometry args={[1.78, 2.0, 1.15]} />
          <primitive object={materials.cabPaint} attach="material" />
        </mesh>
        <mesh
          position={[0, 2.86, -0.25]}
          rotation={[0.26, 0, 0]}
          castShadow={!isMobile}
        >
          <boxGeometry args={[1.68, 0.24, 1.4]} />
          <primitive object={materials.cabPaint} attach="material" />
        </mesh>

        <mesh position={[0.892, 1.14, -0.45]}>
          <boxGeometry args={[0.015, 0.04, 1.65]} />
          <primitive object={materials.accentGreen} attach="material" />
        </mesh>
        <mesh position={[-0.892, 1.14, -0.45]}>
          <boxGeometry args={[0.015, 0.04, 1.65]} />
          <primitive object={materials.accentGreen} attach="material" />
        </mesh>

        <mesh position={[0, 1.98, 0.84]} rotation={[-0.18, 0, 0]}>
          <boxGeometry args={[1.56, 0.64, 0.05]} />
          <primitive object={materials.darkGlass} attach="material" />
        </mesh>
        <mesh position={[0.885, 1.98, 0.3]}>
          <boxGeometry args={[0.04, 0.5, 0.72]} />
          <primitive object={materials.darkGlass} attach="material" />
        </mesh>

        {[1, -1].map((sign) => (
          <group key={sign} position={[sign * 1.02, 1.92, 0.68]}>
            <mesh position={[-sign * 0.08, 0, 0]}>
              <boxGeometry args={[0.18, 0.03, 0.03]} />
              <primitive object={materials.chrome} attach="material" />
            </mesh>
            <mesh>
              <boxGeometry args={[0.07, 0.34, 0.14]} />
              <primitive object={materials.chrome} attach="material" />
            </mesh>
          </group>
        ))}

        {/* Driver-side (+X) static cab door */}
        <group>
          <mesh position={[0.884, 1.48, 0.28]}>
            <boxGeometry args={[0.012, 1.15, 0.78]} />
            <primitive object={materials.chassisMetal} attach="material" />
          </mesh>
          <mesh position={[0.892, 1.48, 0.28]}>
            <boxGeometry args={[0.01, 1.11, 0.74]} />
            <primitive object={materials.cabPaint} attach="material" />
          </mesh>
          <mesh position={[0.902, 1.38, 0.04]}>
            <boxGeometry args={[0.02, 0.045, 0.14]} />
            <primitive object={materials.chrome} attach="material" />
          </mesh>
        </group>

        {/* Passenger-side (-X) hinged cab pilot door (opens when driver exits, closes when driver sits) */}
        <group ref={cabDoorRef} position={[-0.89, 1.48, 0.65]}>
          <mesh position={[0.006, 0, -0.37]}>
            <boxGeometry args={[0.016, 1.15, 0.78]} />
            <primitive object={materials.chassisMetal} attach="material" />
          </mesh>
          <mesh position={[-0.002, 0, -0.37]}>
            <boxGeometry args={[0.014, 1.11, 0.74]} />
            <primitive object={materials.cabPaint} attach="material" />
          </mesh>
          <mesh position={[0.005, 0.5, -0.35]}>
            <boxGeometry args={[0.036, 0.5, 0.72]} />
            <primitive object={materials.darkGlass} attach="material" />
          </mesh>
          <mesh position={[-0.012, -0.1, -0.61]}>
            <boxGeometry args={[0.02, 0.045, 0.14]} />
            <primitive object={materials.chrome} attach="material" />
          </mesh>
        </group>

        {[0.82, -0.82].map((xPos, i) => (
          <mesh key={i} position={[xPos, 2.05, -1.42]} castShadow={!isMobile}>
            <cylinderGeometry args={[0.055, 0.055, 1.95, 12]} />
            <primitive object={materials.chrome} attach="material" />
          </mesh>
        ))}

        {[0.76, -0.76].map((xPos, i) => (
          <mesh
            key={i}
            position={[xPos, 0.54, 0.28]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <cylinderGeometry args={[0.22, 0.22, 1.18, 14]} />
            <primitive object={materials.chrome} attach="material" />
          </mesh>
        ))}

        <mesh position={[0, 0.72, -1.35]}>
          <cylinderGeometry args={[0.42, 0.42, 0.08, 16]} />
          <primitive object={materials.chassisMetal} attach="material" />
        </mesh>

        {[-0.68, 0.68].map((xPos, i) => (
          <group key={i}>
            <mesh position={[xPos, 0.84, 2.09]}>
              <boxGeometry args={[0.22, 0.12, 0.04]} />
              <primitive object={materials.headlight} attach="material" />
            </mesh>
            {/* Subtle warm automotive low-beam light cone on road ahead */}
            {decals.headlightBeamTex ? (
              <mesh
                position={[xPos * 0.88, 0.042, 6.75]}
                rotation={[-Math.PI / 2, 0, Math.PI]}
              >
                <planeGeometry args={[2.35, 9.2]} />
                <meshBasicMaterial
                  map={decals.headlightBeamTex}
                  transparent
                  depthWrite={false}
                  blending={THREE.AdditiveBlending}
                  opacity={isMobile ? 0.56 : 0.72}
                />
              </mesh>
            ) : null}
          </group>
        ))}
        <pointLight
          position={[0, 0.9, 3.6]}
          color="#ffecc4"
          intensity={isMobile ? 5.5 : 8.5}
          distance={16}
          decay={2}
        />

        {/* Soft tractor underbody contact shadow decal */}
        {decals.contactShadowTex ? (
          <mesh position={[0, 0.028, 0.12]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[2.55, 5.1]} />
            <meshBasicMaterial
              map={decals.contactShadowTex}
              transparent
              depthWrite={false}
              opacity={0.78}
            />
          </mesh>
        ) : null}

        {[-0.36, 0, 0.36].map((xPos, i) => (
          <mesh key={i} position={[xPos, 2.52, 0.76]}>
            <boxGeometry args={[0.07, 0.04, 0.05]} />
            <primitive object={materials.amberMarker} attach="material" />
          </mesh>
        ))}

        {renderWheelAssembly(0, [0.88, WHEEL_RADIUS, 1.52], false, "left")}
        {renderWheelAssembly(1, [-0.88, WHEEL_RADIUS, 1.52], false, "right")}
        {renderWheelAssembly(2, [0.88, WHEEL_RADIUS, -0.95], true, "left")}
        {renderWheelAssembly(3, [-0.88, WHEEL_RADIUS, -0.95], true, "right")}
        {renderWheelAssembly(4, [0.88, WHEEL_RADIUS, -1.92], true, "left")}
        {renderWheelAssembly(5, [-0.88, WHEEL_RADIUS, -1.92], true, "right")}
      </group>

      {/* ARTICULATED 53-FT DRY VAN TRAILER */}
      <group ref={trailerRef}>
        <mesh position={[0, 2.15, -3.5]} castShadow={!isMobile} receiveShadow>
          <boxGeometry args={[1.82, 2.38, 7.65]} />
          <primitive object={materials.trailerBody} attach="material" />
        </mesh>

        <mesh position={[0, 3.35, -3.5]}>
          <boxGeometry args={[1.85, 0.06, 7.68]} />
          <primitive object={materials.trailerTrim} attach="material" />
        </mesh>
        <mesh position={[0, 0.97, -3.5]}>
          <boxGeometry args={[1.85, 0.08, 7.68]} />
          <primitive object={materials.trailerTrim} attach="material" />
        </mesh>

        <mesh position={[0.918, 2.02, -2.4]}>
          <boxGeometry args={[0.012, 0.07, 4.4]} />
          <primitive object={materials.accentGreen} attach="material" />
        </mesh>
        <mesh position={[-0.918, 2.02, -2.4]}>
          <boxGeometry args={[0.012, 0.07, 4.4]} />
          <primitive object={materials.accentGreen} attach="material" />
        </mesh>

        {/* Opening-frame PrixPack branding on passenger-side trailer wall (fades out on scroll) */}
        {decals.prixPackDecalTex ? (
          <mesh
            ref={prixPackDecalRef}
            position={[-0.928, 2.64, -3.45]}
            rotation={[0, -Math.PI / 2, 0]}
          >
            <planeGeometry args={[4.6, 1.15]} />
            <meshStandardMaterial
              ref={prixPackDecalMatRef}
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

        {/* Broad 1st-frame studio fill light evenly illuminating trailer, storage bay & cab */}
        <pointLight
          ref={heroRimLightRef}
          position={[-6.5, 3.6, -2.8]}
          color="#d8f5e3"
          intensity={isMobile ? 4.5 : 7.0}
          distance={20}
          decay={2}
        />

        {/* Exterior structural trailer wall ribs catching streetlamp reflections */}
        {[-6.2, -4.85, -3.5, -2.15, -0.8].map((zPos, i) => (
          <group key={i}>
            <mesh position={[0.914, 2.15, zPos]}>
              <boxGeometry args={[0.014, 2.3, 0.04]} />
              <primitive object={materials.trailerTrim} attach="material" />
            </mesh>
            <mesh position={[-0.914, 2.15, zPos]}>
              <boxGeometry args={[0.014, 2.3, 0.04]} />
              <primitive object={materials.trailerTrim} attach="material" />
            </mesh>
          </group>
        ))}

        {/* Rear drive mudflaps */}
        {[-0.66, 0.66].map((xPos, i) => (
          <mesh key={i} position={[xPos, 0.42, -7.28]}>
            <boxGeometry args={[0.42, 0.48, 0.03]} />
            <primitive object={materials.rubber} attach="material" />
          </mesh>
        ))}

        {/* Soft 53ft trailer underbody contact shadow decal */}
        {decals.contactShadowTex ? (
          <mesh position={[0, 0.026, -3.55]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[2.55, 8.6]} />
            <meshBasicMaterial
              map={decals.contactShadowTex}
              transparent
              depthWrite={false}
              opacity={0.76}
            />
          </mesh>
        ) : null}

        {/* Left (driver-side) aero skirt */}
        <mesh position={[0.88, 0.68, -2.75]}>
          <boxGeometry args={[0.04, 0.48, 3.6]} />
          <primitive object={materials.chassisMetal} attach="material" />
        </mesh>

        {/* Right (passenger/camera-facing) side skirt split around dedicated PrixPack Parcel Bay */}
        <mesh position={[-0.88, 0.68, -4.0]}>
          <boxGeometry args={[0.04, 0.48, 1.5]} />
          <primitive object={materials.chassisMetal} attach="material" />
        </mesh>

        {/* PRIXPACK PASSENGER-SIDE BELLY PARCEL BAY (local -X = camera-facing side when driving +X) */}
        <group position={[-0.68, 0.72, -2.15]}>
          {/* Recessed bay floor, ceiling & back wall */}
          <mesh position={[0.06, -0.22, 0]}>
            <boxGeometry args={[0.52, 0.04, 0.96]} />
            <primitive object={materials.chassisMetal} attach="material" />
          </mesh>
          <mesh position={[0.06, 0.22, 0]}>
            <boxGeometry args={[0.52, 0.04, 0.96]} />
            <primitive object={materials.bayInterior} attach="material" />
          </mesh>
          <mesh position={[0.3, 0, 0]}>
            <boxGeometry args={[0.04, 0.44, 0.96]} />
            <primitive object={materials.bayInterior} attach="material" />
          </mesh>
          {/* Front & rear side walls of bay */}
          <mesh position={[0.06, 0, 0.46]}>
            <boxGeometry args={[0.52, 0.44, 0.04]} />
            <primitive object={materials.chassisMetal} attach="material" />
          </mesh>
          <mesh position={[0.06, 0, -0.46]}>
            <boxGeometry args={[0.52, 0.44, 0.04]} />
            <primitive object={materials.chassisMetal} attach="material" />
          </mesh>

          {/* Exact anchor where parcel rests cleanly inside the bay */}
          <object3D ref={cargoAnchorRef} position={[-0.02, -0.02, 0]} />

          {/* Hinged hatch door (pivots from top edge [-0.2, +0.22, 0] upward on rotation.z) */}
          <group ref={cargoDoorRef} position={[-0.2, 0.22, 0]}>
            <mesh position={[0, -0.22, 0]}>
              <boxGeometry args={[0.04, 0.46, 0.96]} />
              <primitive object={materials.cabPaint} attach="material" />
            </mesh>
            <mesh position={[-0.025, -0.22, 0]}>
              <boxGeometry args={[0.01, 0.045, 0.78]} />
              <primitive object={materials.accentGreen} attach="material" />
            </mesh>
          </group>
        </group>

        <mesh position={[0, 2.15, -7.33]}>
          <boxGeometry args={[1.76, 2.26, 0.04]} />
          <primitive object={materials.chassisMetal} attach="material" />
        </mesh>
        <mesh position={[0, 0.62, -7.32]}>
          <boxGeometry args={[1.72, 0.14, 0.12]} />
          <primitive object={materials.chrome} attach="material" />
        </mesh>

        {/* Rear tail / brake lights */}
        <mesh position={[-0.7, 0.84, -7.35]}>
          <boxGeometry args={[0.24, 0.09, 0.04]} />
          <meshStandardMaterial
            ref={brakeLeftMatRef}
            color="#ef4444"
            emissive="#ef4444"
            emissiveIntensity={0.6}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[0.7, 0.84, -7.35]}>
          <boxGeometry args={[0.24, 0.09, 0.04]} />
          <meshStandardMaterial
            ref={brakeRightMatRef}
            color="#ef4444"
            emissive="#ef4444"
            emissiveIntensity={0.6}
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

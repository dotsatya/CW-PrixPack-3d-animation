"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { TRUCK_STOP_A, TRUCK_STOP_B, smoothstep } from "./journeyPath";

interface DeliveryPackageProps {
  dampedProgressRef: React.MutableRefObject<number>;
  cargoBayWorldPosRef: React.MutableRefObject<THREE.Vector3>;
  driverHandsWorldPosRef: React.MutableRefObject<THREE.Vector3>;
  receiverHandsWorldPosRef?: React.MutableRefObject<THREE.Vector3>;
  truckHeadingRef: React.MutableRefObject<number>;
}

const tempPos = new THREE.Vector3();
const tempStart = new THREE.Vector3();
const tempEnd = new THREE.Vector3();

/**
 * Exact hand-held world coordinates in front of Shipper (Stop A) and Receiver (Stop B),
 * offset cleanly forward along each person's facing direction so the box NEVER clips inside them.
 */
const STOP_A_SHIPPER_HANDS = new THREE.Vector3(
  TRUCK_STOP_A.shipperPos.x - 0.18,
  1.06,
  TRUCK_STOP_A.shipperPos.z - 0.4,
);

const STOP_B_RECEIVER_HANDS = new THREE.Vector3(
  TRUCK_STOP_B.receiverPos.x - 0.18,
  1.06,
  TRUCK_STOP_B.receiverPos.z - 0.4,
);

/**
 * Independent 3D cardboard delivery parcel.
 * Rides smoothly between the user's hands, the animated driver's live hands
 * (`driverHandsWorldPosRef`), and the trailer's open cargo bay (`cargoBayWorldPosRef`).
 */
export function DeliveryPackage({
  dampedProgressRef,
  cargoBayWorldPosRef,
  driverHandsWorldPosRef,
  receiverHandsWorldPosRef,
  truckHeadingRef,
}: DeliveryPackageProps) {
  const packageRef = useRef<THREE.Group>(null);
  const showcasePackageRef = useRef<THREE.Group>(null);
  const lastPRef = useRef(-1);

  const shared = useMemo(() => {
    const boxGeo = new THREE.BoxGeometry(0.42, 0.28, 0.34);
    const tapeGeo = new THREE.BoxGeometry(0.425, 0.005, 0.075);
    const labelGeo = new THREE.BoxGeometry(0.14, 0.004, 0.095);
    const badgeGeo = new THREE.BoxGeometry(0.038, 0.004, 0.078);

    const boxMat = new THREE.MeshStandardMaterial({
      color: "#b98a58",
      roughness: 0.86,
      metalness: 0.02,
    });
    const tapeMat = new THREE.MeshStandardMaterial({
      color: "#d4b487",
      roughness: 0.52,
      metalness: 0.05,
    });
    const labelMat = new THREE.MeshStandardMaterial({
      color: "#f3f4ef",
      roughness: 0.7,
    });
    const badgeMat = new THREE.MeshStandardMaterial({
      color: "#27d968",
      emissive: "#27d968",
      emissiveIntensity: 0.22,
      roughness: 0.5,
    });

    return {
      geos: [boxGeo, tapeGeo, labelGeo, badgeGeo] as const,
      mats: [boxMat, tapeMat, labelMat, badgeMat] as const,
    };
  }, []);

  useEffect(() => {
    return () => {
      shared.geos.forEach((g) => g.dispose());
      shared.mats.forEach((m) => m.dispose());
    };
  }, [shared]);

  useFrame(() => {
    const pkg = packageRef.current;
    if (!pkg) return;

    const p = dampedProgressRef.current;
    if (Math.abs(p - lastPRef.current) < 1e-5) return;
    lastPRef.current = p;

    let rotY = 0;
    let scale = 1;

    if (p < 0.222) {
      tempPos.copy(STOP_A_SHIPPER_HANDS);
      rotY = 0.08;
    } else if (p < 0.256) {
      const t = smoothstep(0.222, 0.256, p);
      tempPos.copy(STOP_A_SHIPPER_HANDS).lerp(driverHandsWorldPosRef.current, t);
      tempPos.y += Math.sin(t * Math.PI) * 0.12;
      rotY = THREE.MathUtils.lerp(0.08, 0.36, t);
    } else if (p < 0.285) {
      tempPos.copy(driverHandsWorldPosRef.current);
      rotY = THREE.MathUtils.lerp(0.36, -2.42, smoothstep(0.256, 0.285, p));
    } else if (p < 0.31) {
      const t = smoothstep(0.285, 0.31, p);
      tempStart.copy(driverHandsWorldPosRef.current);
      tempEnd.copy(cargoBayWorldPosRef.current);
      tempPos.copy(tempStart).lerp(tempEnd, t);
      tempPos.y += Math.sin(t * Math.PI) * 0.15;
      scale = THREE.MathUtils.lerp(1, 0.82, t);
      rotY = THREE.MathUtils.lerp(-2.42, truckHeadingRef.current, t);
    } else if (p < 0.742) {
      tempPos.copy(cargoBayWorldPosRef.current);
      scale = 0.82;
      rotY = truckHeadingRef.current;
    } else if (p < 0.778) {
      const t = smoothstep(0.742, 0.778, p);
      tempStart.copy(cargoBayWorldPosRef.current);
      tempEnd.copy(driverHandsWorldPosRef.current);
      tempPos.copy(tempStart).lerp(tempEnd, t);
      tempPos.y += Math.sin(t * Math.PI) * 0.15;
      scale = THREE.MathUtils.lerp(0.82, 1, t);
      rotY = THREE.MathUtils.lerp(truckHeadingRef.current, -2.42, t);
    } else if (p < 0.805) {
      const t = smoothstep(0.778, 0.805, p);
      tempPos.copy(driverHandsWorldPosRef.current);
      rotY = THREE.MathUtils.lerp(-2.42, 0.36, t);
    } else if (p < 0.835) {
      const t = smoothstep(0.805, 0.835, p);
      tempPos.copy(driverHandsWorldPosRef.current).lerp(STOP_B_RECEIVER_HANDS, t);
      tempPos.y += Math.sin(t * Math.PI) * 0.12;
      rotY = THREE.MathUtils.lerp(0.36, -0.08, t);
    } else {
      tempPos.copy(receiverHandsWorldPosRef?.current ?? STOP_B_RECEIVER_HANDS);
      rotY = THREE.MathUtils.lerp(
        -0.08,
        Math.PI * 0.5,
        smoothstep(0.89, 0.915, p),
      );
    }

    pkg.position.copy(tempPos);
    pkg.rotation.y = rotY;
    pkg.scale.setScalar(scale);

    const showcase = showcasePackageRef.current;
    if (showcase) {
      if (p < 0.968) {
        showcase.visible = false;
      } else {
        showcase.visible = true;
        if (p < 0.984) {
          const t = smoothstep(0.97, 0.984, p);
          tempStart.copy(cargoBayWorldPosRef.current);
          tempEnd.copy(driverHandsWorldPosRef.current);
          showcase.position.copy(tempStart).lerp(tempEnd, t);
          showcase.position.y += Math.sin(t * Math.PI) * 0.14;
          showcase.scale.setScalar(THREE.MathUtils.lerp(0.82, 1, t));
          showcase.rotation.y = THREE.MathUtils.lerp(truckHeadingRef.current, -2.5, t);
        } else {
          const t = smoothstep(0.984, 0.997, p);
          showcase.position.copy(driverHandsWorldPosRef.current);
          showcase.scale.setScalar(1);
          showcase.rotation.y = THREE.MathUtils.lerp(-2.5, 0.12, t);
        }
      }
    }
  });

  const [boxGeo, tapeGeo, labelGeo, badgeGeo] = shared.geos;
  const [boxMat, tapeMat, labelMat, badgeMat] = shared.mats;

  const renderParcelMesh = () => (
    <>
      <mesh geometry={boxGeo} material={boxMat} castShadow receiveShadow />
      <mesh position={[0, 0.141, 0]} geometry={tapeGeo} material={tapeMat} />
      <mesh position={[0.08, 0.143, 0.08]} geometry={labelGeo} material={labelMat} />
      <mesh position={[0.045, 0.145, 0.08]} geometry={badgeGeo} material={badgeMat} />
    </>
  );

  return (
    <>
      <group ref={packageRef} position={STOP_A_SHIPPER_HANDS.toArray()}>
        {renderParcelMesh()}
      </group>
      <group ref={showcasePackageRef} visible={false}>
        {renderParcelMesh()}
      </group>
    </>
  );
}

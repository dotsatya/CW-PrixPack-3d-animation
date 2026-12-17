"use client";

import { useRef } from "react";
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
  TRUCK_STOP_A.shipperPos.z - 0.4
);

const STOP_B_RECEIVER_HANDS = new THREE.Vector3(
  TRUCK_STOP_B.receiverPos.x - 0.18,
  1.06,
  TRUCK_STOP_B.receiverPos.z - 0.4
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

  useFrame(() => {
    const pkg = packageRef.current;
    if (!pkg) return;

    const p = dampedProgressRef.current;
    let rotY = 0;
    let scale = 1;

    if (p < 0.222) {
      // Scene 1 / Arrival: Held cleanly by origin user waiting at Truck Stop A
      tempPos.copy(STOP_A_SHIPPER_HANDS);
      rotY = 0.08;
    } else if (p < 0.256) {
      // Pickup 1: Driver takes box directly from user's extended hands
      const t = smoothstep(0.222, 0.256, p);
      tempPos.copy(STOP_A_SHIPPER_HANDS).lerp(driverHandsWorldPosRef.current, t);
      tempPos.y += Math.sin(t * Math.PI) * 0.12;
      rotY = THREE.MathUtils.lerp(0.08, 0.36, t);
    } else if (p < 0.285) {
      // Pickup 2: Box turns smoothly in driver's hands toward the open truck storage bay
      const t = smoothstep(0.256, 0.285, p);
      tempPos.copy(driverHandsWorldPosRef.current);
      rotY = THREE.MathUtils.lerp(0.36, -2.42, t);
    } else if (p < 0.31) {
      // Pickup 3: Driver places box cleanly into open trailer storage bay
      const t = smoothstep(0.285, 0.31, p);
      tempStart.copy(driverHandsWorldPosRef.current);
      tempEnd.copy(cargoBayWorldPosRef.current);
      tempPos.copy(tempStart).lerp(tempEnd, t);
      tempPos.y += Math.sin(t * Math.PI) * 0.15;
      scale = THREE.MathUtils.lerp(1, 0.82, t);
      rotY = THREE.MathUtils.lerp(-2.42, truckHeadingRef.current, t);
    } else if (p < 0.742) {
      // Transit: Locked 1:1 inside truck cargo storage across highway & Stop B parking
      tempPos.copy(cargoBayWorldPosRef.current);
      scale = 0.82;
      rotY = truckHeadingRef.current;
    } else if (p < 0.778) {
      // Delivery 1: Driver lifts box out of open truck storage into their hands
      const t = smoothstep(0.742, 0.778, p);
      tempStart.copy(cargoBayWorldPosRef.current);
      tempEnd.copy(driverHandsWorldPosRef.current);
      tempPos.copy(tempStart).lerp(tempEnd, t);
      tempPos.y += Math.sin(t * Math.PI) * 0.15;
      scale = THREE.MathUtils.lerp(0.82, 1, t);
      rotY = THREE.MathUtils.lerp(truckHeadingRef.current, -2.42, t);
    } else if (p < 0.805) {
      // Delivery 2: Box rotates cleanly in driver's hands toward the waiting customer
      const t = smoothstep(0.778, 0.805, p);
      tempPos.copy(driverHandsWorldPosRef.current);
      rotY = THREE.MathUtils.lerp(-2.42, 0.36, t);
    } else if (p < 0.835) {
      // Delivery 3: Driver places box cleanly into customer's waiting hands
      const t = smoothstep(0.805, 0.835, p);
      tempPos.copy(driverHandsWorldPosRef.current).lerp(STOP_B_RECEIVER_HANDS, t);
      tempPos.y += Math.sin(t * Math.PI) * 0.12;
      rotY = THREE.MathUtils.lerp(0.36, -0.08, t);
    } else {
      // Delivered: Held cleanly by everyday customer as they walk away from Stop B
      tempPos.copy(receiverHandsWorldPosRef?.current ?? STOP_B_RECEIVER_HANDS);
      rotY = THREE.MathUtils.lerp(
        -0.08,
        Math.PI * 0.5,
        smoothstep(0.89, 0.915, p)
      );
    }

    pkg.position.copy(tempPos);
    pkg.rotation.y = rotY;
    pkg.scale.setScalar(scale);

    // Second showcase box lifted from cargo bay to show the website visitor at final hero pose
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

  const renderParcelMesh = () => (
    <>
      {/* Corrugated kraft cardboard body */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.42, 0.28, 0.34]} />
        <meshStandardMaterial color="#b98a58" roughness={0.86} metalness={0.02} />
      </mesh>

      {/* Packing tape seam */}
      <mesh position={[0, 0.141, 0]}>
        <boxGeometry args={[0.425, 0.005, 0.075]} />
        <meshStandardMaterial color="#d4b487" roughness={0.52} metalness={0.05} />
      </mesh>

      {/* Minimal restrained PrixPack green dispatch label */}
      <mesh position={[0.08, 0.143, 0.08]}>
        <boxGeometry args={[0.14, 0.004, 0.095]} />
        <meshStandardMaterial color="#f3f4ef" roughness={0.7} />
      </mesh>
      <mesh position={[0.045, 0.145, 0.08]}>
        <boxGeometry args={[0.038, 0.004, 0.078]} />
        <meshStandardMaterial
          color="#27d968"
          emissive="#27d968"
          emissiveIntensity={0.22}
          roughness={0.5}
        />
      </mesh>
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

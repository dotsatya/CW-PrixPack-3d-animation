"use client";

import {
  Component,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { DeliveryPackage } from "./DeliveryPackage";
import { HighwayEnvironment } from "./HighwayEnvironment";
import { SemiTruckModel } from "./SemiTruckModel";
import {
  CORRIDOR_CURVE,
  getTruckSplineProgress,
  sampleTruckTrackingCamera,
} from "./journeyPath";
import {
  createContactShadowTexture,
  createStudioCubeTexture,
} from "./proceduralTextures";

interface JourneySceneCanvasProps {
  progressRef: React.MutableRefObject<number>;
  invalidateRef?: React.MutableRefObject<(() => void) | null>;
  isActive: boolean;
  isMobile: boolean;
  onWebGLError?: () => void;
  onReady?: () => void;
}

class SceneErrorBoundary extends Component<
  { children: ReactNode; onError?: () => void },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError?.();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

/**
 * Orchestrates one shared damped scroll progress value and synchronized
 * truck-tracking camera rig under `frameloop="demand"`. Only schedules the next
 * frame while scroll damping, camera damping, or brake light transitions remain active.
 */
function SynchronizedJourneyRig({
  progressRef,
  invalidateRef,
  isActive,
  isMobile,
  mountEnvironment,
  sceneReady,
}: {
  progressRef: React.MutableRefObject<number>;
  invalidateRef?: React.MutableRefObject<(() => void) | null>;
  isActive: boolean;
  isMobile: boolean;
  mountEnvironment: boolean;
  sceneReady: boolean;
}) {
  const invalidate = useThree((s) => s.invalidate);
  const dampedProgressRef = useRef(0);
  const brakeSettlingRef = useRef(false);
  const tractorWorldPosRef = useRef(
    CORRIDOR_CURVE.getPointAt(getTruckSplineProgress(0)),
  );
  const cargoBayWorldPosRef = useRef(new THREE.Vector3(-16.1, 0.72, -1.8));
  const driverHandsWorldPosRef = useRef(new THREE.Vector3(-16.9, 1.04, -0.55));
  const receiverHandsWorldPosRef = useRef(
    new THREE.Vector3(32.22, 1.06, -0.15),
  );
  const truckHeadingRef = useRef(Math.PI / 2);

  const desiredPos = useRef(new THREE.Vector3());
  const desiredLook = useRef(new THREE.Vector3());
  const currentLook = useRef(new THREE.Vector3());
  const initialized = useRef(false);

  const sharedTextures = useMemo(() => {
    if (typeof document === "undefined") {
      return { contactShadowTex: null, studioCubeTex: null };
    }
    return {
      contactShadowTex: createContactShadowTexture(),
      studioCubeTex: createStudioCubeTexture(),
    };
  }, []);

  useEffect(() => {
    return () => {
      sharedTextures.contactShadowTex?.dispose();
      sharedTextures.studioCubeTex?.dispose();
    };
  }, [sharedTextures]);

  useEffect(() => {
    if (invalidateRef) {
      invalidateRef.current = invalidate;
      return () => {
        invalidateRef.current = null;
      };
    }
  }, [invalidate, invalidateRef]);

  useEffect(() => {
    if (isActive && sceneReady) {
      invalidate();
    }
  }, [isActive, sceneReady, invalidate]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    dampedProgressRef.current = THREE.MathUtils.damp(
      dampedProgressRef.current,
      progressRef.current,
      7.5,
      dt,
    );

    const aspect = state.size.width / Math.max(1, state.size.height);

    sampleTruckTrackingCamera(
      dampedProgressRef.current,
      tractorWorldPosRef.current,
      aspect,
      desiredPos.current,
      desiredLook.current,
    );

    if (!initialized.current) {
      state.camera.position.copy(desiredPos.current);
      currentLook.current.copy(desiredLook.current);
      state.camera.lookAt(currentLook.current);
      initialized.current = true;
      if (Math.abs(dampedProgressRef.current - progressRef.current) > 1e-4) {
        state.invalidate();
      }
      return;
    }

    state.camera.position.x = THREE.MathUtils.damp(
      state.camera.position.x,
      desiredPos.current.x,
      8.5,
      dt,
    );
    state.camera.position.y = THREE.MathUtils.damp(
      state.camera.position.y,
      desiredPos.current.y,
      8.5,
      dt,
    );
    state.camera.position.z = THREE.MathUtils.damp(
      state.camera.position.z,
      desiredPos.current.z,
      8.5,
      dt,
    );

    currentLook.current.x = THREE.MathUtils.damp(
      currentLook.current.x,
      desiredLook.current.x,
      8.5,
      dt,
    );
    currentLook.current.y = THREE.MathUtils.damp(
      currentLook.current.y,
      desiredLook.current.y,
      8.5,
      dt,
    );
    currentLook.current.z = THREE.MathUtils.damp(
      currentLook.current.z,
      desiredLook.current.z,
      8.5,
      dt,
    );

    state.camera.lookAt(currentLook.current);

    const progressDiff = Math.abs(
      dampedProgressRef.current - progressRef.current,
    );
    const posDiff = desiredPos.current.distanceToSquared(state.camera.position);
    const lookDiff = desiredLook.current.distanceToSquared(currentLook.current);

    if (
      progressDiff > 1e-4 ||
      posDiff > 1e-5 ||
      lookDiff > 1e-5 ||
      brakeSettlingRef.current
    ) {
      state.invalidate();
    }
  });

  return (
    <>
      {mountEnvironment ? (
        <HighwayEnvironment
          dampedProgressRef={dampedProgressRef}
          driverHandsWorldPosRef={driverHandsWorldPosRef}
          receiverHandsWorldPosRef={receiverHandsWorldPosRef}
          contactShadowTex={sharedTextures.contactShadowTex}
          isMobile={isMobile}
        />
      ) : null}
      <SemiTruckModel
        dampedProgressRef={dampedProgressRef}
        cargoBayWorldPosRef={cargoBayWorldPosRef}
        tractorWorldPosRef={tractorWorldPosRef}
        truckHeadingRef={truckHeadingRef}
        contactShadowTex={sharedTextures.contactShadowTex}
        envMap={sharedTextures.studioCubeTex}
        brakeSettlingRef={brakeSettlingRef}
        isMobile={isMobile}
      />
      <DeliveryPackage
        dampedProgressRef={dampedProgressRef}
        cargoBayWorldPosRef={cargoBayWorldPosRef}
        driverHandsWorldPosRef={driverHandsWorldPosRef}
        receiverHandsWorldPosRef={receiverHandsWorldPosRef}
        truckHeadingRef={truckHeadingRef}
      />
    </>
  );
}

/**
 * Yields across animation frames after the full scene mounts so PMREM setup and
 * `renderer.compileAsync` compile all shaders asynchronously on the GPU process
 * (`KHR_parallel_shader_compile`) before rendering Frame 1.
 */
function SceneAsyncWarmup({
  mountEnvironment,
  setMountEnvironment,
  onCompiled,
}: {
  mountEnvironment: boolean;
  setMountEnvironment: (v: boolean) => void;
  onCompiled: () => void;
}) {
  const { gl, scene, camera, invalidate } = useThree();
  const startedEnvRef = useRef(false);
  const compiledRef = useRef(false);

  useEffect(() => {
    if (startedEnvRef.current) return;
    startedEnvRef.current = true;
    const raf = window.requestAnimationFrame(() => {
      setMountEnvironment(true);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [setMountEnvironment]);

  useEffect(() => {
    if (!mountEnvironment || compiledRef.current) return;
    compiledRef.current = true;
    let cancelled = false;

    const raf = window.requestAnimationFrame(async () => {
      if (cancelled) return;
      try {
        if (typeof gl.compileAsync === "function") {
          await gl.compileAsync(scene, camera);
        }
      } catch {
        // Fallback: next invalidate() compiles synchronously if driver rejects compileAsync
      }
      if (!cancelled) {
        onCompiled();
        invalidate();
      }
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
    };
  }, [mountEnvironment, gl, scene, camera, invalidate, onCompiled]);

  return null;
}

export function JourneySceneCanvas({
  progressRef,
  invalidateRef,
  isActive,
  isMobile,
  onWebGLError,
  onReady,
}: JourneySceneCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mountEnvironment, setMountEnvironment] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const handleContextLost = (event: Event) => {
      event.preventDefault();
      onWebGLError?.();
    };
    el.addEventListener("webglcontextlost", handleContextLost, true);
    el.addEventListener("webglcontextcreationerror", handleContextLost, true);
    return () => {
      el.removeEventListener("webglcontextlost", handleContextLost, true);
      el.removeEventListener(
        "webglcontextcreationerror",
        handleContextLost,
        true,
      );
    };
  }, [onWebGLError]);

  const handleCompiled = () => {
    setSceneReady(true);
    onReady?.();
  };

  return (
    <div ref={containerRef} className="h-full w-full">
      <SceneErrorBoundary onError={onWebGLError}>
        <Canvas
          shadows={!isMobile}
          dpr={isMobile ? [1, 1.1] : [1, 1.15]}
          frameloop={!sceneReady ? "never" : isActive ? "demand" : "never"}
          onCreated={({ gl }) => {
            gl.debug.checkShaderErrors = false;
          }}
          camera={{
            position: [-26, 4.2, -1],
            fov: isMobile ? 54 : 42,
            near: 0.2,
            far: 200,
          }}
          gl={{
            antialias: true,
            powerPreference: "high-performance",
          }}
        >
          <color attach="background" args={["#0a1019"]} />
          <fogExp2 attach="fog" args={["#121c28", isMobile ? 0.014 : 0.0125]} />

          <hemisphereLight args={["#b0c4d9", "#1a2227", 1.18]} />
          <directionalLight
            position={[14, 24, 18]}
            intensity={2.6}
            color="#f5f8f6"
            castShadow={!isMobile}
            shadow-mapSize={[512, 512]}
            shadow-camera-left={-42}
            shadow-camera-right={54}
            shadow-camera-top={26}
            shadow-camera-bottom={-26}
            shadow-bias={-0.0004}
          />
          <directionalLight
            position={[20, 9, -20]}
            intensity={0.8}
            color="#d6e2dc"
          />

          <SynchronizedJourneyRig
            progressRef={progressRef}
            invalidateRef={invalidateRef}
            isActive={isActive}
            isMobile={isMobile}
            mountEnvironment={mountEnvironment}
            sceneReady={sceneReady}
          />
          <SceneAsyncWarmup
            mountEnvironment={mountEnvironment}
            setMountEnvironment={setMountEnvironment}
            onCompiled={handleCompiled}
          />
        </Canvas>
      </SceneErrorBoundary>
    </div>
  );
}

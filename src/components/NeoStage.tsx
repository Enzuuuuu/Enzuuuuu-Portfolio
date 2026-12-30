"use client";

import { useGLTF } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

const MODEL_URL = "/models/david-head/scene.gltf";

function DavidHead() {
  const gltf = useGLTF(MODEL_URL);

  const model = useMemo(() => {
    const source = gltf.scene.clone(true);
    const box = new THREE.Box3().setFromObject(source);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());

    source.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        const material = Array.isArray(object.material)
          ? object.material[0]
          : object.material;
        if (material instanceof THREE.MeshStandardMaterial) {
          const tinted = material.clone();
          tinted.color.set("#d8c7f5");
          tinted.roughness = 0.42;
          tinted.metalness = 0.28;
          object.material = tinted;
        }
      }
    });

    const wrapper = new THREE.Group();
    source.position.sub(center);
    wrapper.add(source);
    wrapper.scale.setScalar(2.35 / size.y);
    return wrapper;
  }, [gltf.scene]);

  return <primitive object={model} />;
}

function Sculpture({ playing }: { playing: boolean }) {
  const group = useRef<THREE.Group>(null);
  const elapsed = useRef(0);
  const dragging = useRef(false);
  const pointer = useRef({ x: 0, y: 0 });
  const canvas = useThree((state) => state.gl.domElement);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    const element = canvas;

    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      dragging.current = true;
      pointer.current = { x: event.clientX, y: event.clientY };
      element.setPointerCapture(event.pointerId);
      element.style.cursor = "grabbing";
      event.preventDefault();
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!dragging.current) return;
      const node = group.current;
      if (!node) return;

      const dx = event.clientX - pointer.current.x;
      const dy = event.clientY - pointer.current.y;
      pointer.current = { x: event.clientX, y: event.clientY };

      node.rotation.y += dx * 0.008;
      node.rotation.x = THREE.MathUtils.clamp(
        node.rotation.x + dy * 0.006,
        -1.05,
        1.05,
      );
      invalidate();
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (!dragging.current) return;
      dragging.current = false;
      element.style.cursor = "";
      if (element.hasPointerCapture(event.pointerId)) {
        element.releasePointerCapture(event.pointerId);
      }
    };

    element.addEventListener("pointerdown", handlePointerDown);
    element.addEventListener("pointermove", handlePointerMove);
    element.addEventListener("pointerup", handlePointerUp);
    element.addEventListener("pointercancel", handlePointerUp);

    return () => {
      element.removeEventListener("pointerdown", handlePointerDown);
      element.removeEventListener("pointermove", handlePointerMove);
      element.removeEventListener("pointerup", handlePointerUp);
      element.removeEventListener("pointercancel", handlePointerUp);
      element.style.cursor = "";
    };
  }, [canvas, invalidate]);

  useFrame((_, delta) => {
    const node = group.current;
    if (!node || !playing || dragging.current) return;

    const step = Math.min(delta, 0.05);
    elapsed.current += step;
    node.rotation.y += step * 0.26;
    const sway = Math.sin(elapsed.current * 0.32) * 0.14;
    node.rotation.x = THREE.MathUtils.lerp(
      node.rotation.x,
      sway,
      1 - Math.exp(-step * 2.2),
    );
    node.position.y = Math.sin(elapsed.current * 0.64) * 0.055;
  });

  return (
    <group ref={group}>
      <DavidHead />
      <mesh rotation={[Math.PI / 2.4, 0, 0.35]}>
        <torusGeometry args={[1.35, 0.008, 8, 140]} />
        <meshBasicMaterial color="#FF4FA3" transparent opacity={0.55} />
      </mesh>
      <mesh rotation={[Math.PI / 1.7, 0.4, -0.3]}>
        <torusGeometry args={[1.5, 0.006, 8, 140]} />
        <meshBasicMaterial color="#3EE6E0" transparent opacity={0.4} />
      </mesh>
    </group>
  );
}

export default function NeoStage({ playing }: { playing: boolean }) {
  return (
    <Canvas
      frameloop={playing ? "always" : "demand"}
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 4.35], fov: 36 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.55} color="#8E76FF" />
      <directionalLight position={[-3.2, 2.4, 3]} intensity={2.6} color="#FF9E5E" />
      <directionalLight position={[3, -1.2, 2.5]} intensity={1.5} color="#3EE6E0" />
      <pointLight position={[2.4, 1.6, 2.2]} intensity={26} color="#FF4FA3" distance={9} />
      <pointLight position={[-2.2, -1.8, 2]} intensity={16} color="#3EE6E0" distance={8} />
      <Suspense fallback={null}>
        <Sculpture playing={playing} />
      </Suspense>
    </Canvas>
  );
}

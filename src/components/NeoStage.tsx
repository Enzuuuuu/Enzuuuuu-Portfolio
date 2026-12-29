"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

function Sculpture({ playing }: { playing: boolean }) {
  const group = useRef<THREE.Group>(null);
  const elapsed = useRef(0);

  useFrame((_, delta) => {
    const node = group.current;
    if (!node || !playing) return;

    const step = Math.min(delta, 0.05);
    elapsed.current += step;
    node.rotation.y += step * 0.26;
    node.rotation.x = Math.sin(elapsed.current * 0.32) * 0.14;
    node.position.y = Math.sin(elapsed.current * 0.64) * 0.055;
  });

  return (
    <group ref={group}>
      <mesh>
        <sphereGeometry args={[1.08, 72, 48]} />
        <meshPhysicalMaterial
          color="#32185C"
          roughness={0.2}
          metalness={0.55}
          clearcoat={1}
          clearcoatRoughness={0.18}
        />
      </mesh>
      <mesh scale={1.012}>
        <icosahedronGeometry args={[1.08, 3]} />
        <meshBasicMaterial color="#FF9E5E" wireframe transparent opacity={0.13} />
      </mesh>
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
      <Sculpture playing={playing} />
    </Canvas>
  );
}

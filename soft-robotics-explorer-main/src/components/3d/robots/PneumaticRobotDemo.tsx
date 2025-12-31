import React, { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface PneumaticRobotDemoProps {
  play: boolean;
  speed: number;
  actuation: number; // 0..1
  showInternal: boolean;
}

const PneumaticRobotDemo: React.FC<PneumaticRobotDemoProps> = ({ play, speed, actuation, showInternal }) => {
  const groupRef = useRef<THREE.Group | null>(null);
  const chamberScales = useRef<number[]>([1, 1, 1]);

  useEffect(() => {
    chamberScales.current = [1, 1, 1];
  }, []);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime() * speed;

    // simple travelling wave of inflation along arm
    for (let i = 0; i < 3; i++) {
      const base = Math.sin(t * 2 + i * 0.8) * 0.5 * actuation + 1;
      chamberScales.current[i] = THREE.MathUtils.lerp(chamberScales.current[i], base, delta * 6);
    }

    // apply deformation to chamber meshes
    for (let i = 0; i < 3; i++) {
      const mesh = groupRef.current.getObjectByName(`chamber-${i}`) as THREE.Mesh | undefined;
      if (mesh) {
        const s = chamberScales.current[i];
        mesh.scale.set(1, s, 1);
      }
      const internal = groupRef.current.getObjectByName(`tube-${i}`) as THREE.Mesh | undefined;
      if (internal) {
        internal.visible = showInternal;
      }
    }

    // gentle base rotation
    groupRef.current.rotation.y = Math.sin(state.clock.getElapsedTime() * 0.2) * 0.15;
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {/* soft tapered segments approximated by scaled spheres/capsules */}
      {[0, 1, 2].map((i) => (
        <mesh key={i} name={`chamber-${i}`} position={[0, i * 0.6 - 0.6, 0]}>
          <sphereGeometry args={[0.45 - i * 0.08, 32, 32]} />
          <meshStandardMaterial color="#e0f2fe" roughness={0.35} metalness={0.05} transparent opacity={0.95} />
        </mesh>
      ))}

      {/* internal tubes/pipes (visible in internal view) */}
      {[0, 1, 2].map((i) => (
        <mesh key={`tube-${i}`} name={`tube-${i}`} position={[0.15, i * 0.6 - 0.6, 0]} visible={showInternal}>
          <cylinderGeometry args={[0.05, 0.05, 0.9, 12]} />
          <meshStandardMaterial color="#60a5fa" emissive="#60a5fa" emissiveIntensity={0.6} />
        </mesh>
      ))}

      {/* central controller */}
      <mesh position={[0, -1.2, 0]}>
        <cylinderGeometry args={[0.22, 0.22, 0.18, 16]} />
        <meshStandardMaterial color="#64748b" metalness={0.8} />
      </mesh>
    </group>
  );
};

export default PneumaticRobotDemo;

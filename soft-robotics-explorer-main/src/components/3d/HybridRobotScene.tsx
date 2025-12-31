import React, { useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import { SceneControls } from './PneumaticRobotScene';
import * as THREE from 'three';

// Simple hybrid soft–rigid module inspired by rotary + prismatic joints
const railLength = 4;
const bellowsLength = 2.2;

function StationaryBase() {
  return (
    <group>
      {/* Base block */}
      <mesh position={[-railLength * 0.4, -0.6, 0]}>
        <boxGeometry args={[2, 1.2, 1]} />
        <meshStandardMaterial color="#4b5563" />
      </mesh>
      {/* Vertical support */}
      <mesh position={[-railLength * 0.2, 0, 0]}>
        <boxGeometry args={[1.2, 1.6, 1]} />
        <meshStandardMaterial color="#6b7280" />
      </mesh>
    </group>
  );
}

function LinearRail() {
  return (
    <mesh position={[0.8, -0.2, 0]}>
      <boxGeometry args={[railLength, 0.4, 0.7]} />
      <meshStandardMaterial color="#9ca3af" />
    </mesh>
  );
}

function SlidingPart({ offset }: { offset: number }) {
  return (
    <mesh position={[0.8 + offset, 0.25, 0]}>
      <boxGeometry args={[1.2, 0.8, 0.8]} />
      <meshStandardMaterial color="#6b7280" />
    </mesh>
  );
}

function SoftBellows({ offset }: { offset: number }) {
  // Pleated soft segment between stationary rail and sliding part
  const groupRef = useRef<THREE.Group>(null);
  const pleatCount = 8;

  useFrame(() => {
    const g = groupRef.current;
    if (!g) return;
    g.children.forEach((child, i) => {
      const t = i / pleatCount;
      const local = offset * (0.3 + 0.7 * t);
      child.position.x = 0.8 - bellowsLength * 0.5 + t * bellowsLength + local * 0.5;
    });
  });

  return (
    <group ref={groupRef}>
      {Array.from({ length: pleatCount }).map((_, i) => (
        <mesh key={i} position={[0.8 - bellowsLength * 0.5 + (i / pleatCount) * bellowsLength, 0.25, 0]}>
          <boxGeometry args={[bellowsLength / pleatCount * 0.7, 0.7, 0.9]} />
          <meshStandardMaterial color="#e5e7eb" />
        </mesh>
      ))}
    </group>
  );
}

function HybridRobotModel({ controls }: { controls: SceneControls }) {
  const { playing = true, speed = 1, intensity = 1, softRigidRatio = 0.5, directionalX = 0, directionalY = 0, showInternal = true } = controls;
  const [phase, setPhase] = useState(0);

  useFrame((_, delta) => {
    if (!playing) return;
    setPhase((p) => p + delta * speed);
  });

  // Slide amount along the rail – scaled by soft/rigid mix
  const slide = (Math.sin(phase) * 0.5 + 0.5) * intensity * softRigidRatio * 1.8;

  return (
    <group rotation={[directionalX * 0.4, directionalY * 0.4, 0]}>
      <StationaryBase />
      <LinearRail />
      <SoftBellows offset={slide} />
      <SlidingPart offset={slide} />
      
      {/* Labels */}
      {showInternal && (
        <>
          <Html position={[0, -0.3, 0]} center distanceFactor={8}>
            <div className="px-3 py-2 rounded-lg bg-background/80 text-foreground border border-border/50 text-xs font-bold">
              Stationary Base
            </div>
          </Html>
          <Html position={[railLength / 2, 0.1, 0]} center distanceFactor={8}>
            <div className="px-3 py-2 rounded-lg bg-background/80 text-foreground border border-border/50 text-xs font-bold">
              Linear Rail
            </div>
          </Html>
          <Html position={[slide, 0.4, 0]} center distanceFactor={8}>
            <div className="px-3 py-2 rounded-lg bg-background/80 text-foreground border border-border/50 text-xs font-bold">
              Soft Bellows
            </div>
          </Html>
          <Html position={[slide + bellowsLength / 2, 0.7, 0]} center distanceFactor={8}>
            <div className="px-3 py-2 rounded-lg bg-background/80 text-foreground border border-border/50 text-xs font-bold">
              Sliding Part
            </div>
          </Html>
        </>
      )}
    </group>
  );
}

export default function HybridRobotScene({ controls }: { controls?: SceneControls }) {
  function CameraController({ preset }: { preset?: string }) {
    const { camera } = useThree();
    React.useEffect(() => {
      if (!preset) return;
      switch (preset) {
        case 'side':
          camera.position.set(8, 0, 0);
          break;
        case 'top':
          camera.position.set(0, 8, 0);
          break;
        case 'close':
          camera.position.set(0, 0, 3);
          break;
        case 'follow':
          camera.position.set(6, 2, 2);
          break;
        default:
          camera.position.set(0, 0, 8);
      }
      camera.lookAt(0, 0, 0);
    }, [preset, camera]);
    return null;
  }

  return (
    <Canvas camera={{ position: [0, 0, 8], fov: 50 }} shadows>
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 5, 5]} intensity={0.7} />
      <OrbitControls enablePan enableZoom enableRotate />
      <CameraController preset={controls?.cameraPreset} />
      <HybridRobotModel controls={controls || {}} />
    </Canvas>
  );
}

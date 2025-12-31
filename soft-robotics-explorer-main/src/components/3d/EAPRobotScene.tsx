import React, { useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { SceneControls } from './PneumaticRobotScene';
import { OrbitControls, Html } from '@react-three/drei';

const segmentCount = 18;
const segmentLength = 0.4;
const stripThickness = 0.08;
const stripWidth = 0.5;
const backboneThickness = 0.16;

function EAPBody({ activation, visible = true }: { activation: number; visible?: boolean }) {
  const backboneRef = useRef<THREE.Group>(null);
  const electrodeRef = useRef<THREE.Group>(null);

  useFrame(() => {
    const k = 0.45 * activation; // curvature factor
    const halfLen = (segmentCount - 1) * segmentLength * 0.5;

    [backboneRef, electrodeRef].forEach((ref, idx) => {
      const group = ref.current;
      if (!group) return;
      group.children.forEach((seg: THREE.Object3D, i) => {
        const x = i * segmentLength - halfLen;
        const y = 0.5 * k * (x * x) / (halfLen * halfLen); // gentle curve
        seg.position.set(x, y, idx === 0 ? 0 : stripThickness + 0.02);
        seg.rotation.z = k * (x / halfLen) * 0.9;
      });
    });
  });

  if (!visible) return null;

  return (
    <group>
      {/* Rigid backing beam */}
      <group ref={backboneRef}>
        {Array.from({ length: segmentCount }).map((_, i) => (
          <mesh key={`back-${i}`}>
            <boxGeometry args={[segmentLength * 0.95, backboneThickness, stripWidth]} />
            <meshStandardMaterial color="#111827" />
          </mesh>
        ))}
      </group>

      {/* Active polymer strip on top */}
      <group ref={electrodeRef}>
        {Array.from({ length: segmentCount }).map((_, i) => (
          <mesh key={`strip-${i}`}>
            <boxGeometry args={[segmentLength * 0.9, stripThickness, stripWidth * 0.9]} />
            <meshStandardMaterial
              color={activation > 0.2 ? "#a855f7" : "#e9d5ff"}
              emissive={activation > 0.2 ? "#c4b5fd" : "#000000"}
              emissiveIntensity={0.8 * activation}
            />
          </mesh>
        ))}
      </group>

      {/* Discrete electrode markers along the strip */}
      <group>
        {Array.from({ length: segmentCount }).map((_, i) => {
          const x = i * segmentLength - (segmentCount - 1) * segmentLength * 0.5;
          return (
            <mesh key={`dot-${i}`} position={[x, backboneThickness + stripThickness * 0.6, 0]}>
              <sphereGeometry args={[0.03, 12, 12]} />
              <meshStandardMaterial
                color={activation > 0.2 ? "#facc15" : "#9ca3af"}
                emissive={activation > 0.2 ? "#fbbf24" : "#000000"}
                emissiveIntensity={activation * 1.4}
              />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

function EAPRobotModel({ controls }: { controls: SceneControls }) {
  const { playing = true, speed = 1, intensity = 1, showInternal = true } = controls;
  const [activation, setActivation] = useState(0);
  useFrame((state) => {
    if (!playing) return;
    setActivation(Math.max(0, Math.sin(state.clock.getElapsedTime() * 2 * speed) * intensity));
  });
  return (
    <>
      <EAPBody activation={activation} visible />
      {/* Labels */}
      {showInternal && (
        <>
          <Html position={[0, backboneThickness * 0.5, 0]} center distanceFactor={8}>
            <div className="px-3 py-2 rounded-lg bg-background/80 text-foreground border border-border/50 text-xs font-bold">
              Rigid Backbone
            </div>
          </Html>
          <Html position={[segmentCount * segmentLength / 4, backboneThickness + stripThickness * 0.5, 0]} center distanceFactor={8}>
            <div className="px-3 py-2 rounded-lg bg-background/80 text-foreground border border-border/50 text-xs font-bold">
              EAP Strip
            </div>
          </Html>
          <Html position={[segmentCount * segmentLength / 2, backboneThickness + stripThickness * 1.2, 0]} center distanceFactor={8}>
            <div className="px-3 py-2 rounded-lg bg-background/80 text-foreground border border-border/50 text-xs font-bold">
              Electrodes
            </div>
          </Html>
        </>
      )}
    </>
  );
}

export default function EAPRobotScene({ controls }: { controls?: SceneControls }) {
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
          camera.position.set(0, 0, 6);
      }
      camera.lookAt(0, 0, 0);
    }, [preset, camera]);
    return null;
  }

  return (
    <Canvas camera={{ position: [0, 0, 6], fov: 50 }} shadows>
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 5, 5]} intensity={0.8} />
      <OrbitControls enablePan enableZoom enableRotate />
      <CameraController preset={controls?.cameraPreset} />
      <EAPRobotModel controls={controls || {}} />
    </Canvas>
  );
}

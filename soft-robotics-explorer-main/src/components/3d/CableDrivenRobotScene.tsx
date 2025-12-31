import React, { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import * as THREE from 'three';

// Define SceneControls interface (adjust based on your project)
interface SceneControls {
  playing?: boolean;
  speed?: number;
  intensity?: number;
  showInternal?: boolean;
  showChassis?: boolean;
  directionalX?: number;
  directionalY?: number;
  cameraPreset?: string;
}

const segmentCount = 8;
const segmentLength = 0.9;
const bodyWidth = 0.7;   // in Z
const bodyHeight = 0.7;  // in Y
const cableCount = 3;
const cableGuideDepth = bodyWidth * 0.5;
const cableOffsetZ = bodyWidth * 0.55; // sits just outside the side wall

function CableGuides() {
  // Rectangular cut-out style guides on one side, like the reference diagram
  return (
    <>
      {Array.from({ length: segmentCount }).map((_, segIdx) => (
        Array.from({ length: cableCount }).map((_, cableIdx) => {
          const yOffset = (cableIdx - (cableCount - 1) / 2) * (bodyHeight / cableCount);
          return (
            <mesh
              key={`guide-${segIdx}-${cableIdx}`}
              position={[
                segIdx * segmentLength - (segmentCount * segmentLength) / 2,
                yOffset,
                cableOffsetZ,
              ]}
            >
              <boxGeometry args={[segmentLength * 0.3, bodyHeight / cableCount, bodyWidth * 0.2]} />
              <meshStandardMaterial color="#94a3b8" />
            </mesh>
          );
        })
      ))}
    </>
  );
}

function Cables({ pulls, visible = true }: { pulls: number[]; visible?: boolean }) {
  // Draw three tendons running along one side of the actuator
  if (!visible) return null;
  
  return (
    <>
      {Array.from({ length: cableCount }).map((_, cableIdx) => {
        const yOffset = (cableIdx - (cableCount - 1) / 2) * (bodyHeight / cableCount);
        const points = Array.from({ length: segmentCount }).map((_, segIdx) => {
          const pull = pulls[cableIdx] * (segIdx / segmentCount);
          return [
            segIdx * segmentLength - (segmentCount * segmentLength) / 2,
            yOffset,
            cableOffsetZ - pull,
          ];
        });
        return (
          <line key={`cable-${cableIdx}`}>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                count={points.length}
                array={new Float32Array(points.flat())}
                itemSize={3}
              />
            </bufferGeometry>
            <lineBasicMaterial color="#ff7043" linewidth={2} />
          </line>
        );
      })}
    </>
  );
}

function CableDrivenBody({ pulls, showChassis = true, directionalX = 0, directionalY = 0 }: { pulls: number[]; showChassis?: boolean; directionalX?: number; directionalY?: number }) {
  // Each segment bends slightly depending on cable pulls, approximating continuum bending
  const group = useRef<any>();

  useFrame(() => {
    if (!group.current) return;
    const children = group.current.children as any[];
    const maxPull = Math.max(...pulls);
    const strongestIdx = pulls.findIndex((v) => v === maxPull);
    const bendDir = strongestIdx === -1 ? 0 : 1; // always bend toward cable side

    children.forEach((seg, i) => {
      if (!seg || !seg.rotation) return;
      const t = i / segmentCount;
      const localBend = maxPull * t * 0.4 * bendDir;
      seg.rotation.z = -localBend;
    });
  });

  return (
    <group rotation={[directionalX * 0.6, directionalY * 0.6, 0]} ref={group}>
      {Array.from({ length: segmentCount }).map((_, idx) => (
        <mesh
          key={idx}
          position={[idx * segmentLength - (segmentCount * segmentLength) / 2, 0, 0]}
          visible={showChassis}
        >
          <boxGeometry args={[segmentLength * 0.9, bodyHeight, bodyWidth]} />
          <meshStandardMaterial color="#fed7aa" />
        </mesh>
      ))}
    </group>
  );
}

function CableDrivenRobotModel({ controls }: { controls: SceneControls }) {
  const { playing = true, speed = 1, intensity = 1, showInternal = true, showChassis = true, directionalX = 0, directionalY = 0 } = controls;
  const [pulls, setPulls] = useState([0, 0, 0]);
  const timeRef = useRef(0);
  useFrame((state, delta) => {
    if (!playing) return;
    timeRef.current += delta * speed;
    const t = state.clock.getElapsedTime() * speed;
    setPulls([
      Math.max(0, Math.sin(t) * intensity),
      Math.max(0, Math.sin(t - 1) * intensity),
      Math.max(0, Math.sin(t - 2) * intensity),
    ]);
  });
  return (
    <group>
      <CableDrivenBody pulls={pulls} showChassis={showChassis} directionalX={directionalX} directionalY={directionalY} />
      <CableGuides />
      <Cables pulls={pulls} visible={showInternal} />
      
      {/* Labels */}
      {showInternal && (
        <>
          <Html position={[0, bodyHeight * 0.6, 0]} center distanceFactor={8}>
            <div className="px-3 py-2 rounded-lg bg-background/80 text-foreground border border-border/50 text-xs font-bold">
              Segmented Body
            </div>
          </Html>
          <Html position={[segmentCount * segmentLength / 4, -bodyHeight * 0.7, 0]} center distanceFactor={8}>
            <div className="px-3 py-2 rounded-lg bg-background/80 text-foreground border border-border/50 text-xs font-bold">
              Tendon Cables
            </div>
          </Html>
          <Html position={[segmentCount * segmentLength / 2, bodyHeight * 0.5, cableOffsetZ]} center distanceFactor={8}>
            <div className="px-3 py-2 rounded-lg bg-background/80 text-foreground border border-border/50 text-xs font-bold">
              Cable Guides
            </div>
          </Html>
        </>
      )}
    </group>
  );
}

export default function CableDrivenRobotScene({ controls }: { controls?: SceneControls }) {
  function CameraController({ preset }: { preset?: string }) {
    const { camera } = useThree();
    useEffect(() => {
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
      <CableDrivenRobotModel controls={controls || {}} />
    </Canvas>
  );
}
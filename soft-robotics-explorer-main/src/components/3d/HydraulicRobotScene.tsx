import React, { useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { SceneControls } from './PneumaticRobotScene';
import { OrbitControls, Html } from '@react-three/drei';

// Geometry roughly inspired by segmented hydraulic bellows in literature
const chamberCount = 10;
const chamberSpacing = 0.8;
const chamberWidth = 0.6;   // X extent of each chamber
const chamberHeight = 0.7;  // Y (bulges with pressure)
const chamberDepth = 0.8;   // Z
const backboneThickness = 0.25;
const tubeLength = chamberCount * chamberSpacing;

function FluidChambers({ swelling, visible = true }: { swelling: number[]; visible?: boolean }) {
  // Render individual hydraulic chambers that swell under pressure
  return (
    <>
      {Array.from({ length: chamberCount }).map((_, i) => (
        <mesh
          key={i}
          position={[
            i * chamberSpacing - tubeLength / 2,
            backboneThickness / 2 + (chamberHeight * (1 + swelling[i]) / 2),
            0,
          ]}
        >
          <boxGeometry
            args={[
              chamberWidth,
              chamberHeight * (1 + swelling[i]),
              chamberDepth,
            ]}
          />
          <meshStandardMaterial
            color={swelling[i] > 0.1 ? '#60a5fa' : '#93c5fd'}
            emissive={swelling[i] > 0.2 ? '#1d4ed8' : '#1e3a8a'}
            emissiveIntensity={0.35}
            transparent
            opacity={visible ? 0.95 : 0}
          />
        </mesh>
      ))}
    </>
  );
}

function TubingNetwork() {
  // Simple visual for tubing network
  return (
    <group>
      {/* Main supply line along the side */}
      <mesh position={[0, -backboneThickness, chamberDepth * 0.7]}>
        <cylinderGeometry args={[0.06, 0.06, tubeLength * 0.95, 16]} />
        <meshStandardMaterial color="#1d4ed8" />
      </mesh>
      {/* Small connectors into chambers */}
      {Array.from({ length: chamberCount }).map((_, i) => (
        <mesh
          key={`tube-${i}`}
          position={[
            i * chamberSpacing - tubeLength / 2,
            backboneThickness / 2,
            chamberDepth * 0.5,
          ]}
        >
          <cylinderGeometry args={[0.03, 0.03, chamberDepth * 0.6, 12]} />
          <meshStandardMaterial color="#2563eb" />
        </mesh>
      ))}
    </group>
  );
}

function HydraulicBody({ swelling, visible = true }: { swelling: number[]; visible?: boolean }) {
  // Stiff blue backbone that carries the hydraulic chambers
  const maxSwell = Math.max(...swelling);
  return (
    <group visible={visible}>
      {/* Backbone plate */}
      <mesh position={[0, backboneThickness / 2, 0]}>
        <boxGeometry args={[tubeLength * 1.05, backboneThickness, chamberDepth * 1.1]} />
        <meshStandardMaterial color="#1e3a8a" />
      </mesh>
      {/* Soft outer skin slightly bulging with pressure */}
      <mesh position={[0, backboneThickness + (chamberHeight * 0.4), 0]}>
        <boxGeometry
          args={[
            tubeLength * 1.05,
            chamberHeight * (1.1 + maxSwell * 0.3),
            chamberDepth * 1.15,
          ]}
        />
        <meshStandardMaterial
          color="#bfdbfe"
          transparent
          opacity={0.18}
          roughness={0.3}
        />
      </mesh>
    </group>
  );
}

function HydraulicRobotModel({ controls }: { controls: SceneControls }) {
  const { playing = true, speed = 1, intensity = 1, showInternal = true, showChassis = true, directionalX = 0, directionalY = 0 } = controls;
  const [swelling, setSwelling] = useState(Array(chamberCount).fill(0));
  const timeRef = useRef(0);
  // Animate swelling with a slow, sequential pattern
  useFrame((state, delta) => {
    if (!playing) return;
    timeRef.current += delta * speed;
    const t = state.clock.getElapsedTime() * speed;
    setSwelling(prev => {
      let next = [...prev];
      for (let i = 0; i < chamberCount; i++) {
        next[i] = Math.max(0, Math.sin(t * 0.6 - i * 0.5) * intensity);
      }
      return next;
    });
  });
  return (
    <group rotation={[directionalX * 0.6, directionalY * 0.6, 0]}>
      <HydraulicBody swelling={swelling} visible={showChassis} />
      <FluidChambers swelling={swelling} visible={showInternal} />
      <TubingNetwork />
      
      {/* Labels */}
      {showInternal && (
        <>
          <Html position={[0, chamberHeight * 0.8, 0]} center distanceFactor={8}>
            <div className="px-3 py-2 rounded-lg bg-background/80 text-foreground border border-border/50 text-xs font-bold">
              Backbone
            </div>
          </Html>
          <Html position={[chamberCount * chamberSpacing / 4, chamberHeight * 0.3, 0]} center distanceFactor={8}>
            <div className="px-3 py-2 rounded-lg bg-background/80 text-foreground border border-border/50 text-xs font-bold">
              Fluid Chambers
            </div>
          </Html>
          <Html position={[0, -chamberHeight * 0.5, chamberDepth * 0.8]} center distanceFactor={8}>
            <div className="px-3 py-2 rounded-lg bg-background/80 text-foreground border border-border/50 text-xs font-bold">
              Tubing Network
            </div>
          </Html>
        </>
      )}
    </group>
  );
}

export default function HydraulicRobotScene({ controls }: { controls?: SceneControls }) {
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
      <HydraulicRobotModel controls={controls || {}} />
    </Canvas>
  );
}

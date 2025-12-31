import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import { Vector3 } from 'three';
import * as THREE from 'three';

export interface SceneControls {
  playing?: boolean;
  speed?: number; // multiplier
  intensity?: number; // 0-1
  showInternal?: boolean;
  showChassis?: boolean;
  directionalX?: number;
  directionalY?: number;
  cameraPreset?: string;
  graspForce?: number;
  movementMode?: "idle" | "crawling" | "reaching" | "wrapping";
  chamberPressure?: number[];
}

// Helper to create chamber positions and corrugation
const chamberCount = 8;
const chamberSpacing = 1;
const chamberRadius = 0.38;
const tubeLength = chamberCount * chamberSpacing + 0.4;

function PneumaticChambers({ inflation, visible }: { inflation: number[]; visible: boolean }) {
  return (
    <>
      {Array.from({ length: chamberCount }).map((_, i) => (
        <mesh
          key={i}
          position={[i * chamberSpacing - tubeLength / 2 + 0.2, 0, 0]}
        >
          <sphereGeometry args={[chamberRadius * 0.7 * (1 + inflation[i]), 20, 20]} />
          <meshStandardMaterial
            color={inflation[i] > 0.1 ? '#7dd3fc' : '#bae6fd'}
            emissive={inflation[i] > 0.2 ? '#67e8f9' : '#0ea5e9'}
            emissiveIntensity={0.35}
            transparent
            opacity={visible ? 0.9 : 0}
          />
        </mesh>
      ))}
    </>
  );
}

function CorrugatedShell({ visible = true }: { visible?: boolean }) {
  const latheGeo = useMemo(() => {
    const points: THREE.Vector2[] = [];
    const segments = 80;
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const x = t * tubeLength - tubeLength / 2;
      const corrugation = 0.11 * Math.sin(t * Math.PI * chamberCount * 1.2);
      const r = chamberRadius + corrugation;
      points.push(new THREE.Vector2(r, x));
    }
    return new THREE.LatheGeometry(points, 60);
  }, []);

  return (
    <mesh geometry={latheGeo} visible={visible} rotation={[0, 0, Math.PI / 2]}>
      <meshStandardMaterial
        color="#f5f3ff"
        transparent
        opacity={0.28}
        roughness={0.2}
        metalness={0}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function BraidedSleeve() {
  const sleeveGeo = useMemo(() => new THREE.CylinderGeometry(chamberRadius * 1.05, chamberRadius * 1.05, tubeLength + 0.05, 24, 60, true), []);
  return (
    <mesh geometry={sleeveGeo} rotation={[0, 0, Math.PI / 2]}>
      <meshStandardMaterial
        color="#cbd5e1"
        wireframe
        opacity={0.35}
        transparent
      />
    </mesh>
  );
}

function EndCaps() {
  return (
    <>
      <mesh position={[-tubeLength / 2 - 0.1, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[chamberRadius * 1.1, chamberRadius * 1.05, 0.25, 24]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.5} metalness={0.2} />
      </mesh>
      <mesh position={[tubeLength / 2 + 0.1, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[chamberRadius * 1.05, chamberRadius * 1.1, 0.25, 24]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.5} metalness={0.2} />
      </mesh>
    </>
  );
}

function PneumaticRobotModel({ controls }: { controls: SceneControls }) {
  const { 
    playing = true, 
    speed = 1, 
    intensity = 1, 
    showInternal = true, 
    showChassis = true, 
    directionalX = 0, 
    directionalY = 0,
    movementMode = "idle",
    chamberPressure,
  } = controls;
  const [inflation, setInflation] = useState(Array(chamberCount).fill(0));
  const timeRef = useRef(0);
  const groupRef = useRef<any>();
  const tipRef = useRef<any>();
  const objectRef = useRef<any>();
  const [attached, setAttached] = useState(false);
  const baseRotation = useRef({ x: 0, y: 0, z: 0 });

  useFrame((state, delta) => {
    if (!playing) return;
    timeRef.current += delta * speed;
    const t = state.clock.getElapsedTime() * speed;
    
    // Update inflation based on movement mode and manual chamber pressure
    setInflation(prev => {
      let next = [...prev];
      if (chamberPressure && chamberPressure.length === chamberCount) {
        // Use manual chamber pressure if provided
        for (let i = 0; i < chamberCount; i++) {
          next[i] = chamberPressure[i] * intensity;
        }
      } else {
        // Generate inflation based on movement mode
        for (let i = 0; i < chamberCount; i++) {
          switch (movementMode) {
            case "idle":
              next[i] = Math.max(0, Math.sin(t * 0.5 - i * 0.2) * intensity * 0.3);
              break;
            case "crawling":
              next[i] = Math.max(0, Math.sin(t * 1.5 - i * 0.4) * intensity);
              break;
            case "reaching":
              // Progressive inflation from base to tip
              const reachPhase = (t * 0.8) % (Math.PI * 2);
              next[i] = Math.max(0, Math.sin(reachPhase - i * 0.5) * intensity * (1 - i * 0.15));
              break;
            case "wrapping":
              // Simultaneous inflation for wrapping motion
              next[i] = Math.max(0, (Math.sin(t * 1.2) + 1) * 0.5 * intensity * 0.8);
              break;
            default:
              next[i] = Math.max(0, Math.sin(t - i * 0.3) * intensity);
          }
        }
      }
      return next;
    });

    // Movement based on mode
    if (groupRef.current) {
      const phase = inflation.reduce((s, v) => s + v, 0) / chamberCount;
      
      switch (movementMode) {
        case "crawling":
          groupRef.current.position.x = Math.sin(t * 0.5) * phase * 1.5;
          groupRef.current.position.y = Math.abs(Math.sin(t * 0.8)) * 0.2;
          break;
        case "reaching":
          groupRef.current.position.x = Math.sin(t * 0.3) * 2;
          groupRef.current.position.y = Math.sin(t * 0.4) * 1.5;
          baseRotation.current.y = Math.sin(t * 0.3) * 0.5;
          break;
        case "wrapping":
          baseRotation.current.z = Math.sin(t * 0.6) * 0.3;
          baseRotation.current.x = Math.sin(t * 0.4) * 0.2;
          break;
        default:
          // idle - minimal movement
          groupRef.current.position.x = Math.sin(t * 0.2) * 0.3;
      }
      
      groupRef.current.rotation.x = baseRotation.current.x + directionalX * 0.6;
      groupRef.current.rotation.y = baseRotation.current.y + directionalY * 0.6;
      groupRef.current.rotation.z = baseRotation.current.z;
    }

    // Grabbing logic
    if (tipRef.current && objectRef.current) {
      const tipPos = new THREE.Vector3();
      tipRef.current.getWorldPosition(tipPos);
      const objPos = new THREE.Vector3();
      objectRef.current.getWorldPosition(objPos);
      const dist = tipPos.distanceTo(objPos);
      const graspThreshold = 0.6;
      const engage = (controls.graspForce || 0) * (inflation[0] || 0);
      if (!attached && dist < graspThreshold && engage > 0.35) setAttached(true);
      if (attached && (engage < 0.15 || dist > graspThreshold * 2)) setAttached(false);
      if (attached) {
        objectRef.current.position.lerp(tipPos, 0.25);
      }
    }
  });

  return (
    <group ref={groupRef} rotation={[directionalX * 0.6, directionalY * 0.6, 0]}>
      {/* Corrugated translucent shell */}
      <CorrugatedShell visible={showChassis} />
      {/* Braided sleeve */}
      {showChassis && <BraidedSleeve />}
      {/* Internal chambers */}
      <PneumaticChambers inflation={inflation} visible={showInternal} />
      {/* End caps */}
      <EndCaps />
      {/* tip for grabbing */}
      <mesh ref={tipRef} position={[tubeLength / 2 + 0.15, 0, 0]}>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshStandardMaterial color="#ffcc80" />
      </mesh>
      {/* grabbable object */}
      <mesh ref={objectRef} position={[3, 0, 0.4]}>
        <sphereGeometry args={[0.25, 24, 24]} />
        <meshStandardMaterial color={attached ? '#ffab91' : '#90a4ae'} />
      </mesh>
      
      {/* Labels */}
      {showInternal && (
        <>
          <Html position={[0, chamberRadius * 1.5, 0]} center distanceFactor={8}>
            <div className="px-3 py-2 rounded-lg bg-background/80 text-foreground border border-border/50 text-xs font-bold">
              Corrugated Shell
            </div>
          </Html>
          <Html position={[tubeLength / 4, 0, 0]} center distanceFactor={8}>
            <div className="px-3 py-2 rounded-lg bg-background/80 text-foreground border border-border/50 text-xs font-bold">
              Air Chambers
            </div>
          </Html>
          <Html position={[-tubeLength / 2 - 0.2, 0, 0]} center distanceFactor={8}>
            <div className="px-3 py-2 rounded-lg bg-background/80 text-foreground border border-border/50 text-xs font-bold">
              End Cap
            </div>
          </Html>
          <Html position={[3, 0.5, 0.4]} center distanceFactor={8}>
            <div className="px-3 py-2 rounded-lg bg-background/80 text-foreground border border-border/50 text-xs font-bold">
              Target Object
            </div>
          </Html>
        </>
      )}
    </group>
  );
}

function CameraController({ preset }: { preset?: string }) {
  const { camera } = useThree();
  React.useEffect(() => {
    if (!preset) return;
    switch (preset) {
      case 'side':
        camera.position.set(8, 0, 0);
        camera.lookAt(0, 0, 0);
        break;
      case 'top':
        camera.position.set(0, 8, 0);
        camera.lookAt(0, 0, 0);
        break;
      case 'close':
        camera.position.set(0, 0, 3);
        camera.lookAt(0, 0, 0);
        break;
      case 'follow':
        camera.position.set(6, 2, 2);
        camera.lookAt(0, 0, 0);
        break;
      case 'cutaway':
        camera.position.set(0, 2, 6);
        camera.lookAt(0, 0, 0);
        break;
      default:
        camera.position.set(0, 0, 8);
        camera.lookAt(0, 0, 0);
    }
  }, [preset, camera]);
  return null;
}

export default function PneumaticRobotScene({ controls }: { controls?: SceneControls }) {
  return (
    <Canvas camera={{ position: [0, 0, 8], fov: 50 }} shadows>
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 5, 5]} intensity={0.7} />
      <OrbitControls enablePan enableZoom enableRotate />
      <CameraController preset={controls?.cameraPreset} />
      <PneumaticRobotModel controls={controls || {}} />
    </Canvas>
  );
}

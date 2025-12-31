import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Environment, ContactShadows, PerspectiveCamera } from "@react-three/drei";
import { Physics } from "@react-three/cannon";
import InteractiveRobotModel from "./InteractiveRobotModel";
import SpawnControls from "./SpawnControls";
import SpawnedObject from './SpawnedObject';
import { useState, useRef, useEffect } from 'react';
import { Suspense } from "react";

interface InteractiveRobotSceneProps {
  robotType: "pneumatic" | "cable" | "hydraulic" | "electroactive";
  environment?: "lab" | "underwater" | "industrial" | "medical";
  exploded: boolean;
  showLabels: boolean;
  highlightPart: string | null;
}

const EnvironmentLighting = ({ environment }: { environment: string }) => {
  switch (environment) {
    case "underwater":
      return (
        <>
          <ambientLight intensity={0.4} color="#0ea5e9" />
          <directionalLight position={[0, 10, 5]} intensity={0.6} color="#22d3ee" />
          <pointLight position={[-5, 5, -5]} intensity={0.4} color="#06b6d4" />
          <pointLight position={[5, -3, 5]} intensity={0.2} color="#0284c7" />
        </>
      );
    case "lab":
      return (
        <>
          <ambientLight intensity={0.6} color="#f8fafc" />
          <directionalLight position={[5, 10, 5]} intensity={0.9} color="#ffffff" />
          <pointLight position={[-5, 5, 5]} intensity={0.5} color="#22d3ee" />
          <spotLight position={[0, 8, 0]} intensity={0.4} angle={0.5} penumbra={1} />
        </>
      );
    case "industrial":
      return (
        <>
          <ambientLight intensity={0.5} color="#fbbf24" />
          <directionalLight position={[0, 10, 0]} intensity={0.8} color="#f97316" />
          <pointLight position={[5, 3, 5]} intensity={0.6} color="#ea580c" />
          <pointLight position={[-5, 3, -5]} intensity={0.3} color="#dc2626" />
        </>
      );
    case "medical":
      return (
        <>
          <ambientLight intensity={0.7} color="#ffffff" />
          <directionalLight position={[5, 10, 5]} intensity={1} color="#ffffff" />
          <pointLight position={[-5, 5, 5]} intensity={0.4} color="#22d3ee" />
          <spotLight position={[0, 10, 0]} intensity={0.5} angle={0.4} penumbra={0.5} color="#f0fdff" />
        </>
      );
    default:
      return (
        <>
          <ambientLight intensity={0.5} />
          <directionalLight position={[5, 10, 5]} intensity={0.7} />
        </>
      );
  }
};

const LoadingFallback = () => (
  <mesh>
    <sphereGeometry args={[0.5, 16, 16]} />
    <meshStandardMaterial color="#22d3ee" wireframe />
  </mesh>
);

const InteractiveRobotScene = ({
  robotType,
  environment = "lab",
  exploded,
  showLabels,
  highlightPart,
}: InteractiveRobotSceneProps) => {
  const [objects, setObjects] = useState<Array<{ id: number; type: 'box' | 'sphere'; position: [number, number, number]; grasped?: boolean }>>([]);
  const [graspedIds, setGraspedIds] = useState<number[]>([]);
  const positionsRef = useRef<Map<number, [number, number, number]>>(new Map());
  // simple grip point in robot local/world coords (tweak as needed)
  const gripPoint: [number, number, number] = [0, 0.3, 0.9];
  const gripOffsets = useRef<Map<number, [number, number, number]>>(new Map());
  // robot position and keyboard movement
  const [robotPosition, setRobotPosition] = useState<[number, number, number]>([0, 0, 0]);
  const robotPosRef = useRef<[number, number, number]>([0, 0, 0]);
  const keysPressed = useRef<Record<string, boolean>>({});

  useEffect(() => {
    const down = (e: KeyboardEvent) => { keysPressed.current[e.key.toLowerCase()] = true; };
    const up = (e: KeyboardEvent) => { keysPressed.current[e.key.toLowerCase()] = false; };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  // small mover component inside the canvas to update robot position each frame
  const RobotMover = () => {
    useFrame((_, delta) => {
      const speed = 2.0; // units per second
      const kp = keysPressed.current;
      const p = [...robotPosRef.current] as [number, number, number];
      if (kp['w']) p[2] -= delta * speed; // forward
      if (kp['s']) p[2] += delta * speed; // back
      if (kp['a']) p[0] -= delta * speed; // left
      if (kp['d']) p[0] += delta * speed; // right
      if (kp['q']) p[1] += delta * speed * 0.6; // up
      if (kp['e']) p[1] -= delta * speed * 0.6; // down
      robotPosRef.current = p;
      setRobotPosition([...p]);
    });
    return null;
  };

  const spawnBox = () => {
    const id = Date.now();
    setObjects((s) => [...s, { id, type: 'box', position: [Math.random() - 0.5, 2.2, Math.random() - 0.5] }]);
  };

  const spawnSphere = () => {
    const id = Date.now();
    setObjects((s) => [...s, { id, type: 'sphere', position: [Math.random() - 0.5, 2.2, Math.random() - 0.5] }]);
  };

  const clearAll = () => {
    releaseAll();
    setObjects([]);
  };

  const removeObject = (id: number) => {
    gripOffsets.current.delete(id);
    setObjects((s) => s.filter((o) => o.id !== id));
  };


  const grabNearby = () => {
    const THRESH = 0.9;
    const nearby: number[] = [];
    positionsRef.current.forEach((pos, id) => {
      const dx = pos[0] - gripPoint[0];
      const dy = pos[1] - gripPoint[1];
      const dz = pos[2] - gripPoint[2];
      const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (d < THRESH) nearby.push(id);
    });

    // compute offsets so objects keep their relative transform to the grip
    nearby.forEach((id) => {
      const pos = positionsRef.current.get(id);
      if (!pos) return;
      const offset: [number, number, number] = [pos[0] - gripPoint[0], pos[1] - gripPoint[1], pos[2] - gripPoint[2]];
      gripOffsets.current.set(id, offset);
    });

    setGraspedIds((s) => Array.from(new Set([...s, ...nearby])));
  };

  const releaseAll = () => {
    setGraspedIds([]);
    gripOffsets.current.clear();
  };

  const toggleGrab = () => {
    if (graspedIds.length > 0) releaseAll();
    else grabNearby();
  };

  return (
    <div className="w-full h-full min-h-[400px] rounded-2xl overflow-hidden relative">
          <SpawnControls onSpawnBox={spawnBox} onSpawnSphere={spawnSphere} clearAll={clearAll} grabNearby={grabNearby} isGrabbing={graspedIds.length > 0} toggleGrab={toggleGrab} />

      <Canvas gl={{ antialias: true, alpha: true }}>
        <PerspectiveCamera makeDefault position={[0, 2, 6]} fov={45} />
        
        <Suspense fallback={<LoadingFallback />}>
          <EnvironmentLighting environment={environment} />

          <Physics gravity={[0, -9.81, 0]}>
            <group position={robotPosition}>
              <InteractiveRobotModel 
                type={robotType} 
                exploded={exploded}
                showLabels={showLabels}
                highlightPart={highlightPart}
                isGrabbing={graspedIds.length > 0}
                gripPoint={gripPoint}
              />
            </group>
            <RobotMover />

            {/* Spawned objects (simple local physics) */}
            {objects.map((o) => (
              <SpawnedObject
                key={o.id}
                id={o.id}
                type={o.type}
                position={o.position}
                remove={removeObject}
                grasped={graspedIds.includes(o.id)}
                gripPos={gripPoint}
                gripOffset={gripOffsets.current.get(o.id)}
                release={() => {
                  gripOffsets.current.delete(o.id);
                  setGraspedIds((s) => s.filter((id) => id !== o.id));
                }}
                onUpdatePosition={(id, pos) => positionsRef.current.set(id, pos)}
              />
            ))}

            {/* Ground plane for objects to collide with */}
            <mesh receiveShadow position={[0, -2, 0] as any}>
              <boxGeometry args={[50, 0.5, 50]} />
              <meshStandardMaterial color="#111827" />
            </mesh>
          </Physics>

          <ContactShadows
            position={[0, -2, 0]}
            opacity={0.4}
            scale={10}
            blur={2}
            far={4}
          />

          <OrbitControls
            enableZoom={true}
            enablePan={true}
            autoRotate={!exploded}
            autoRotateSpeed={0.8}
            minDistance={3}
            maxDistance={12}
            maxPolarAngle={Math.PI / 1.3}
            minPolarAngle={Math.PI / 6}
            dampingFactor={0.05}
            enableDamping
          />

          <Environment preset="city" />
        </Suspense>
      </Canvas>
    </div>
  );
};

export default InteractiveRobotScene;

import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, useGLTF, Html } from '@react-three/drei';
import { Suspense, useRef } from 'react';
import * as THREE from 'three';

interface CustomModelViewerProps {
  modelPath: string;
  scale?: number | [number, number, number];
  position?: [number, number, number];
  rotation?: [number, number, number];
  autoRotate?: boolean;
  autoRotateSpeed?: number;
  cameraPosition?: [number, number, number];
}

function Model({
  modelPath,
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  autoRotate = false,
}: {
  modelPath: string;
  scale?: number | [number, number, number];
  position?: [number, number, number];
  rotation?: [number, number, number];
  autoRotate?: boolean;
}) {
  const { scene } = useGLTF(modelPath);
  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (autoRotate && groupRef.current) {
      groupRef.current.rotation.y += 0.005;
    }
  });

  // Clone the scene to avoid issues with multiple instances
  const clonedScene = scene.clone();

  return (
    <group ref={groupRef} position={position} rotation={rotation} scale={scale}>
      <primitive object={clonedScene} />
    </group>
  );
}

function LoadingFallback() {
  return (
    <Html center>
      <div className="text-white">Loading 3D model...</div>
    </Html>
  );
}

export default function CustomModelViewer({
  modelPath,
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  autoRotate = false,
  autoRotateSpeed = 1,
  cameraPosition = [0, 0, 5],
}: CustomModelViewerProps) {
  return (
    <Canvas
      camera={{ position: cameraPosition, fov: 50 }}
      shadows
      gl={{ antialias: true, alpha: true }}
    >
      {/* Increased ambient light for overall brightness */}
      <ambientLight intensity={1.2} />
      
      {/* Main directional lights for better illumination */}
      <directionalLight position={[5, 5, 5]} intensity={1.5} castShadow />
      <directionalLight position={[-5, 5, -5]} intensity={1.0} />
      <directionalLight position={[0, 10, 0]} intensity={0.8} />
      
      {/* Additional point lights for fill lighting */}
      <pointLight position={[-5, -5, -5]} intensity={0.8} />
      <pointLight position={[5, -5, 5]} intensity={0.6} />
      
      <Suspense fallback={<LoadingFallback />}>
        <Model
          modelPath={modelPath}
          scale={scale}
          position={position}
          rotation={rotation}
          autoRotate={autoRotate}
        />
      </Suspense>

      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        autoRotate={autoRotate}
        autoRotateSpeed={autoRotateSpeed}
        minDistance={1}
        maxDistance={20}
      />
    </Canvas>
  );
}

// Preload function - call this to preload your model
export function preloadModel(modelPath: string) {
  useGLTF.preload(modelPath);
}


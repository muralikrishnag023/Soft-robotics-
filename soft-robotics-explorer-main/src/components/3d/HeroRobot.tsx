import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Environment } from "@react-three/drei";
import * as THREE from "three";
import { Suspense } from "react";

const AnimatedBlob = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.MeshStandardMaterial>(null);

  const geometry = useMemo(() => {
    const geo = new THREE.IcosahedronGeometry(2, 4);
    return geo;
  }, []);

  useFrame((state) => {
    if (!meshRef.current) return;

    const time = state.clock.getElapsedTime();

    // Organic deformation
    const positions = meshRef.current.geometry.attributes.position;
    const originalPositions = geometry.attributes.position;

    for (let i = 0; i < positions.count; i++) {
      const x = originalPositions.getX(i);
      const y = originalPositions.getY(i);
      const z = originalPositions.getZ(i);

      const noise =
        Math.sin(x * 2 + time * 0.8) * 0.15 +
        Math.sin(y * 2 + time * 0.6) * 0.15 +
        Math.sin(z * 2 + time * 0.7) * 0.15;

      const length = Math.sqrt(x * x + y * y + z * z);
      const scale = 1 + noise;

      positions.setXYZ(i, (x / length) * 2 * scale, (y / length) * 2 * scale, (z / length) * 2 * scale);
    }

    positions.needsUpdate = true;
    meshRef.current.geometry.computeVertexNormals();

    // Rotate slowly
    meshRef.current.rotation.y = time * 0.1;
    meshRef.current.rotation.x = Math.sin(time * 0.2) * 0.1;
  });

  return (
    <mesh ref={meshRef} geometry={geometry}>
      <meshStandardMaterial
        ref={materialRef}
        color="#22d3ee"
        emissive="#0ea5e9"
        emissiveIntensity={0.4}
        roughness={0.2}
        metalness={0.3}
        transparent
        opacity={0.85}
      />
    </mesh>
  );
};

const Tendrils = () => {
  const groupRef = useRef<THREE.Group>(null);
  const tendrilRefs = useRef<THREE.Mesh[]>([]);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();

    tendrilRefs.current.forEach((tendril, i) => {
      if (!tendril) return;
      const offset = i * 0.5;
      tendril.rotation.z = Math.sin(time * 0.8 + offset) * 0.4;
      tendril.rotation.x = Math.cos(time * 0.6 + offset) * 0.3;
    });

    if (groupRef.current) {
      groupRef.current.rotation.y = time * 0.1;
    }
  });

  return (
    <group ref={groupRef}>
      {[0, 1, 2, 3, 4].map((i) => (
        <group key={i} rotation={[0, (i * Math.PI * 2) / 5, 0]}>
          <mesh
            ref={(m) => {
              if (m) tendrilRefs.current[i] = m;
            }}
            position={[2, 0, 0]}
          >
            <capsuleGeometry args={[0.15, 1.5, 8, 16]} />
            <meshStandardMaterial
              color="#f97316"
              emissive="#ea580c"
              emissiveIntensity={0.3}
              roughness={0.4}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
};

const Particles = () => {
  const particlesRef = useRef<THREE.Points>(null);

  const [positions, colors] = useMemo(() => {
    const pos = new Float32Array(200 * 3);
    const cols = new Float32Array(200 * 3);

    for (let i = 0; i < 200; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      const r = 3 + Math.random() * 2;

      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);

      // Teal to coral gradient
      const t = Math.random();
      cols[i * 3] = 0.13 + t * 0.84;
      cols[i * 3 + 1] = 0.83 - t * 0.53;
      cols[i * 3 + 2] = 0.93 - t * 0.84;
    }

    return [pos, cols];
  }, []);

  useFrame((state) => {
    if (!particlesRef.current) return;
    particlesRef.current.rotation.y = state.clock.getElapsedTime() * 0.05;
  });

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={200}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={200}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial size={0.05} vertexColors transparent opacity={0.8} />
    </points>
  );
};

const HeroRobot = () => {
  return (
    <div className="absolute inset-0 -z-10">
      <Canvas
        camera={{ position: [0, 0, 8], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.3} />
          <directionalLight position={[5, 10, 5]} intensity={0.5} color="#22d3ee" />
          <pointLight position={[-5, 5, 5]} intensity={0.3} color="#f97316" />

          <Float speed={1.5} rotationIntensity={0.3} floatIntensity={0.5}>
            <AnimatedBlob />
            <Tendrils />
          </Float>

          <Particles />

          <Environment preset="night" />
        </Suspense>
      </Canvas>
    </div>
  );
};

export default HeroRobot;

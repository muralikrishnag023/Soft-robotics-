import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface SoftRobotModelProps {
  type: "pneumatic" | "cable" | "hydraulic" | "electroactive";
  isActive?: boolean;
}

const SoftRobotModel = ({ type, isActive = true }: SoftRobotModelProps) => {
  const groupRef = useRef<THREE.Group>(null);
  const meshRefs = useRef<THREE.Mesh[]>([]);

  const colors = useMemo(() => {
    switch (type) {
      case "pneumatic":
        return { main: "#22d3ee", accent: "#0ea5e9", glow: "#06b6d4" };
      case "cable":
        return { main: "#f97316", accent: "#ea580c", glow: "#fb923c" };
      case "hydraulic":
        return { main: "#3b82f6", accent: "#2563eb", glow: "#60a5fa" };
      case "electroactive":
        return { main: "#a855f7", accent: "#9333ea", glow: "#c084fc" };
      default:
        return { main: "#22d3ee", accent: "#0ea5e9", glow: "#06b6d4" };
    }
  }, [type]);

  useFrame((state) => {
    if (!groupRef.current || !isActive) return;

    const time = state.clock.getElapsedTime();

    // Rotate the whole group slowly
    groupRef.current.rotation.y = Math.sin(time * 0.3) * 0.3;

    // Animate individual segments based on robot type
    meshRefs.current.forEach((mesh, index) => {
      if (!mesh) return;

      const offset = index * 0.5;

      switch (type) {
        case "pneumatic":
          // Inflation/deflation animation
          const scale = 1 + Math.sin(time * 2 + offset) * 0.2;
          mesh.scale.set(scale, 1, scale);
          break;
        case "cable":
          // Bending animation like a tendril
          mesh.rotation.z = Math.sin(time * 1.5 + offset) * 0.3;
          mesh.rotation.x = Math.cos(time * 1.5 + offset) * 0.2;
          break;
        case "hydraulic":
          // Wave-like flowing motion
          mesh.position.y = Math.sin(time * 1.2 + offset) * 0.3;
          mesh.scale.x = 1 + Math.sin(time * 2 + offset) * 0.15;
          break;
        case "electroactive":
          // Quick twitching/deformation
          const twitch = Math.sin(time * 4 + offset) * 0.1;
          mesh.scale.set(1 + twitch, 1 - twitch * 0.5, 1 + twitch);
          mesh.rotation.z = Math.sin(time * 3 + offset) * 0.15;
          break;
      }
    });
  });

  const addMeshRef = (mesh: THREE.Mesh | null, index: number) => {
    if (mesh) meshRefs.current[index] = mesh;
  };

  const renderRobotGeometry = () => {
    switch (type) {
      case "pneumatic":
        // Soft gripper-like segments
        return (
          <>
            {[0, 1, 2].map((i) => (
              <group key={i} rotation={[0, (i * Math.PI * 2) / 3, 0]}>
                {[0, 1, 2, 3].map((j) => (
                  <mesh
                    key={j}
                    ref={(m) => addMeshRef(m, i * 4 + j)}
                    position={[1.5, j * 0.5 - 0.75, 0]}
                  >
                    <capsuleGeometry args={[0.25 - j * 0.03, 0.4, 8, 16]} />
                    <meshStandardMaterial
                      color={colors.main}
                      emissive={colors.glow}
                      emissiveIntensity={0.3}
                      roughness={0.3}
                      metalness={0.1}
                      transparent
                      opacity={0.9}
                    />
                  </mesh>
                ))}
              </group>
            ))}
            <mesh position={[0, -1, 0]}>
              <sphereGeometry args={[0.6, 32, 32]} />
              <meshStandardMaterial
                color={colors.accent}
                emissive={colors.glow}
                emissiveIntensity={0.2}
                roughness={0.4}
              />
            </mesh>
          </>
        );

      case "cable":
        // Tendril-like structure with segments
        return (
          <>
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <mesh
                key={i}
                ref={(m) => addMeshRef(m, i)}
                position={[0, i * 0.4 - 1.2, 0]}
              >
                <torusGeometry args={[0.8 - i * 0.08, 0.15, 16, 32]} />
                <meshStandardMaterial
                  color={colors.main}
                  emissive={colors.glow}
                  emissiveIntensity={0.25}
                  roughness={0.4}
                  metalness={0.2}
                />
              </mesh>
            ))}
            {/* Cable lines */}
            {[0, 1, 2].map((i) => (
              <mesh
                key={`cable-${i}`}
                position={[Math.cos((i * Math.PI * 2) / 3) * 0.4, 0, Math.sin((i * Math.PI * 2) / 3) * 0.4]}
              >
                <cylinderGeometry args={[0.02, 0.02, 3, 8]} />
                <meshStandardMaterial
                  color={colors.accent}
                  emissive={colors.accent}
                  emissiveIntensity={0.5}
                />
              </mesh>
            ))}
          </>
        );

      case "hydraulic":
        // Flowing, organic tentacle shape
        return (
          <>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <mesh
                key={i}
                ref={(m) => addMeshRef(m, i)}
                position={[0, i * 0.5 - 1.25, 0]}
              >
                <sphereGeometry args={[0.5 - i * 0.05, 32, 32]} />
                <meshStandardMaterial
                  color={colors.main}
                  emissive={colors.glow}
                  emissiveIntensity={0.3}
                  roughness={0.2}
                  metalness={0.3}
                  transparent
                  opacity={0.85}
                />
              </mesh>
            ))}
            {/* Fluid core */}
            <mesh>
              <cylinderGeometry args={[0.15, 0.15, 2.5, 16]} />
              <meshStandardMaterial
                color={colors.accent}
                emissive={colors.glow}
                emissiveIntensity={0.6}
                transparent
                opacity={0.7}
              />
            </mesh>
          </>
        );

      case "electroactive":
        // Membrane-like structure with deformable surface
        return (
          <>
            <mesh ref={(m) => addMeshRef(m, 0)}>
              <icosahedronGeometry args={[1.2, 2]} />
              <meshStandardMaterial
                color={colors.main}
                emissive={colors.glow}
                emissiveIntensity={0.4}
                roughness={0.2}
                metalness={0.4}
                wireframe
              />
            </mesh>
            <mesh ref={(m) => addMeshRef(m, 1)}>
              <icosahedronGeometry args={[1, 1]} />
              <meshStandardMaterial
                color={colors.accent}
                emissive={colors.glow}
                emissiveIntensity={0.3}
                transparent
                opacity={0.6}
              />
            </mesh>
            {/* Electrode points */}
            {[...Array(12)].map((_, i) => {
              const phi = Math.acos(-1 + (2 * i) / 12);
              const theta = Math.sqrt(12 * Math.PI) * phi;
              return (
                <mesh
                  key={i}
                  position={[
                    Math.cos(theta) * Math.sin(phi) * 1.1,
                    Math.sin(theta) * Math.sin(phi) * 1.1,
                    Math.cos(phi) * 1.1,
                  ]}
                >
                  <sphereGeometry args={[0.05, 8, 8]} />
                  <meshStandardMaterial
                    color="#ffffff"
                    emissive="#ffffff"
                    emissiveIntensity={1}
                  />
                </mesh>
              );
            })}
          </>
        );

      default:
        return null;
    }
  };

  return (
    <group ref={groupRef}>
      {renderRobotGeometry()}
    </group>
  );
};

export default SoftRobotModel;

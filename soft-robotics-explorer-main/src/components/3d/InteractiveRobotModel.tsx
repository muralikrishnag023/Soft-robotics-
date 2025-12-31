import { useRef, useState, useMemo, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";

interface InteractiveRobotModelProps {
  type: "pneumatic" | "cable" | "hydraulic" | "electroactive";
  exploded: boolean;
  showLabels: boolean;
  highlightPart: string | null;
  // optional soft gripper state coming from the scene
  isGrabbing?: boolean;
  gripPoint?: [number, number, number];
}

interface PartInfo {
  name: string;
  description: string;
}

const InteractiveRobotModel = ({ 
  type, 
  exploded, 
  showLabels,
  highlightPart ,
  isGrabbing = false,
  gripPoint = [0, 0.3, 0]
}: InteractiveRobotModelProps) => {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  // soft gripper animation state
  const gripperRadius = useRef(0.45);
  const animatedGrip = useRef(0.45);
  const fingerRefs = [useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null)];

  const colors = useMemo(() => {
    switch (type) {
      case "pneumatic":
        return { main: "#22d3ee", accent: "#0ea5e9", glow: "#06b6d4", internal: "#ff6b6b" };
      case "cable":
        return { main: "#f97316", accent: "#ea580c", glow: "#fb923c", internal: "#4ade80" };
      case "hydraulic":
        return { main: "#3b82f6", accent: "#2563eb", glow: "#60a5fa", internal: "#fbbf24" };
      case "electroactive":
        return { main: "#a855f7", accent: "#9333ea", glow: "#c084fc", internal: "#f472b6" };
      default:
        return { main: "#22d3ee", accent: "#0ea5e9", glow: "#06b6d4", internal: "#ff6b6b" };
    }
  }, [type]);

  const explodeDistance = exploded ? 1.5 : 0;
  const animatedExplode = useRef(0);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    
    // Smooth explode animation
    animatedExplode.current = THREE.MathUtils.lerp(
      animatedExplode.current,
      explodeDistance,
      delta * 3
    );

    // Gentle rotation when not exploded
    if (!exploded) {
      groupRef.current.rotation.y += delta * 0.3;
    }

    // soft gripper interpolation
    const targetGrip = isGrabbing ? 0.16 : gripperRadius.current;
    animatedGrip.current = THREE.MathUtils.lerp(animatedGrip.current, targetGrip, delta * 6);

    // per-type subtle animation params
    const typeScale = {
      pneumatic: 1.05,
      cable: 0.9,
      hydraulic: 1.15,
      electroactive: 1.0,
    }[type] || 1.0;

    const gp = gripPoint;
    for (let i = 0; i < 3; i++) {
      const ref = fingerRefs[i]?.current;
      if (!ref) continue;
      const theta = (i * Math.PI * 2) / 3;
      const wave = type === 'electroactive' ? Math.sin(state.clock.elapsedTime * 6 + i) * 0.02 : 0;
      const tx = gp[0] + Math.cos(theta) * (animatedGrip.current * typeScale + wave);
      const ty = gp[1] - 0.05;
      const tz = gp[2] + Math.sin(theta) * (animatedGrip.current * typeScale + wave);
      ref.position.x += (tx - ref.position.x) * Math.min(1, delta * 12);
      ref.position.y += (ty - ref.position.y) * Math.min(1, delta * 12);
      ref.position.z += (tz - ref.position.z) * Math.min(1, delta * 12);
      ref.lookAt(gp[0], gp[1], gp[2]);
      // slight scale pulse for pneumatic/hydraulic
      const baseScale = 1 + (type === 'hydraulic' ? 0.08 : type === 'pneumatic' ? 0.04 : 0);
      const pulse = isGrabbing ? 0.9 : 1.0;
      ref.scale.set(baseScale * pulse, baseScale * pulse, baseScale * pulse);
    }
  });

  const getPartInfo = (partName: string): PartInfo => {
    const partInfoMap: Record<string, Record<string, PartInfo>> = {
      pneumatic: {
        chamber: { name: "Air Chamber", description: "Inflatable elastomer chamber that expands with air pressure" },
        valve: { name: "Micro Valve", description: "Controls air flow into individual chambers" },
        sensor: { name: "Pressure Sensor", description: "Monitors internal pressure for feedback control" },
        controller: { name: "Pneumatic Controller", description: "Central unit managing air distribution" },
        skin: { name: "Silicone Skin", description: "Soft exterior membrane providing flexibility" },
      },
      cable: {
        tendon: { name: "Tendon Cable", description: "High-strength cable that pulls to create bending" },
        motor: { name: "Servo Motor", description: "Precisely controls tendon tension and position" },
        pulley: { name: "Pulley System", description: "Guides cables and changes pulling direction" },
        encoder: { name: "Position Encoder", description: "Tracks exact position of each segment" },
        joint: { name: "Flexible Joint", description: "Soft articulation point between segments" },
      },
      hydraulic: {
        reservoir: { name: "Fluid Reservoir", description: "Stores hydraulic fluid under pressure" },
        pump: { name: "Micro Pump", description: "Generates fluid pressure for actuation" },
        channel: { name: "Fluid Channel", description: "Directs pressurized fluid to actuators" },
        membrane: { name: "Flexible Membrane", description: "Deforms with fluid pressure changes" },
        sensor: { name: "Flow Sensor", description: "Monitors fluid movement and pressure" },
      },
      electroactive: {
        electrode: { name: "Electrode Array", description: "Applies voltage to polymer material" },
        polymer: { name: "EAP Material", description: "Electroactive polymer that changes shape" },
        circuit: { name: "Control Circuit", description: "Manages voltage distribution patterns" },
        sensor: { name: "Strain Sensor", description: "Measures deformation for feedback" },
        core: { name: "Flexible Core", description: "Central structure with embedded electrodes" },
      },
    };
    return partInfoMap[type]?.[partName] || { name: partName, description: "" };
  };

  const isHighlighted = (partName: string) => {
    return hovered === partName || highlightPart === partName;
  };

  const PartLabel = ({ position, partName }: { position: [number, number, number]; partName: string }) => {
    if (!showLabels && !isHighlighted(partName)) return null;
    const info = getPartInfo(partName);
    
    return (
      <Html position={position} center distanceFactor={8}>
        <div 
          className={`
            px-3 py-2 rounded-lg backdrop-blur-md transition-all duration-300
            ${isHighlighted(partName) 
              ? 'bg-primary/90 text-primary-foreground scale-110' 
              : 'bg-background/80 text-foreground border border-border/50'
            }
          `}
          style={{ whiteSpace: 'nowrap', fontSize: '11px', pointerEvents: 'none' }}
        >
          <div className="font-bold">{info.name}</div>
          {isHighlighted(partName) && (
            <div className="text-[10px] opacity-80 max-w-[150px] whitespace-normal mt-1">
              {info.description}
            </div>
          )}
        </div>
      </Html>
    );
  };

  const renderPneumaticRobot = () => {
    const e = animatedExplode.current;
    
    return (
      <>
        {/* Outer skin/chambers */}
        {[0, 1, 2].map((i) => (
          <group key={i} rotation={[0, (i * Math.PI * 2) / 3, 0]}>
            {[0, 1, 2, 3].map((j) => (
              <mesh
                key={j}
                position={[1.5 + e * 0.5, j * 0.5 - 0.75 + e * (j - 1.5) * 0.3, 0]}
                onPointerOver={() => setHovered('chamber')}
                onPointerOut={() => setHovered(null)}
              >
                <capsuleGeometry args={[0.25 - j * 0.03, 0.35, 8, 16]} />
                <meshStandardMaterial
                  color={isHighlighted('chamber') ? "#ffffff" : colors.main}
                  emissive={colors.glow}
                  emissiveIntensity={isHighlighted('chamber') ? 0.8 : 0.3}
                  roughness={0.3}
                  metalness={0.1}
                  transparent
                  opacity={exploded ? 0.7 : 0.9}
                />
              </mesh>
            ))}
          </group>
        ))}

        {/* Internal valves */}
        {[0, 1, 2].map((i) => (
          <mesh
            key={`valve-${i}`}
            position={[
              Math.cos((i * Math.PI * 2) / 3) * (0.8 + e * 0.3),
              -0.5,
              Math.sin((i * Math.PI * 2) / 3) * (0.8 + e * 0.3),
            ]}
            onPointerOver={() => setHovered('valve')}
            onPointerOut={() => setHovered(null)}
          >
            <boxGeometry args={[0.15, 0.1, 0.15]} />
            <meshStandardMaterial
              color={isHighlighted('valve') ? "#ffffff" : colors.internal}
              emissive={colors.internal}
              emissiveIntensity={isHighlighted('valve') ? 1 : 0.5}
              metalness={0.8}
            />
            <PartLabel position={[0, 0.3, 0]} partName="valve" />
          </mesh>
        ))}

        {/* Pressure sensors */}
        {[0, 1, 2].map((i) => (
          <mesh
            key={`sensor-${i}`}
            position={[
              Math.cos((i * Math.PI * 2) / 3 + 0.5) * (1.2 + e * 0.4),
              0.3,
              Math.sin((i * Math.PI * 2) / 3 + 0.5) * (1.2 + e * 0.4),
            ]}
            onPointerOver={() => setHovered('sensor')}
            onPointerOut={() => setHovered(null)}
          >
            <cylinderGeometry args={[0.08, 0.08, 0.15, 8]} />
            <meshStandardMaterial
              color={isHighlighted('sensor') ? "#ffffff" : "#4ade80"}
              emissive="#4ade80"
              emissiveIntensity={isHighlighted('sensor') ? 1 : 0.6}
              metalness={0.9}
            />
            <PartLabel position={[0, 0.3, 0]} partName="sensor" />
          </mesh>
        ))}

        {/* Central controller */}
        <mesh
          position={[0, -1 - e * 0.5, 0]}
          onPointerOver={() => setHovered('controller')}
          onPointerOut={() => setHovered(null)}
        >
          <cylinderGeometry args={[0.4, 0.5, 0.3, 16]} />
          <meshStandardMaterial
            color={isHighlighted('controller') ? "#ffffff" : colors.accent}
            emissive={colors.glow}
            emissiveIntensity={isHighlighted('controller') ? 0.8 : 0.3}
            metalness={0.6}
          />
          <PartLabel position={[0, 0.4, 0]} partName="controller" />
        </mesh>

        {/* Air tubes */}
        {[0, 1, 2].map((i) => (
          <mesh
            key={`tube-${i}`}
            position={[
              Math.cos((i * Math.PI * 2) / 3) * 0.3,
              -0.3 - e * 0.2,
              Math.sin((i * Math.PI * 2) / 3) * 0.3,
            ]}
            rotation={[0, 0, Math.PI / 8 * (i - 1)]}
          >
            <cylinderGeometry args={[0.03, 0.03, 1 + e * 0.5, 8]} />
            <meshStandardMaterial
              color="#94a3b8"
              transparent
              opacity={0.8}
              metalness={0.3}
            />
          </mesh>
        ))}

        <PartLabel position={[1.8, 0, 0]} partName="chamber" />
      </>
    );
  };

  const renderCableRobot = () => {
    const e = animatedExplode.current;
    
    return (
      <>
        {/* Flexible joints/segments */}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <mesh
            key={i}
            position={[0, i * 0.4 - 1.2 + e * (i - 3) * 0.2, 0]}
            onPointerOver={() => setHovered('joint')}
            onPointerOut={() => setHovered(null)}
          >
            <torusGeometry args={[0.6 - i * 0.06, 0.12, 16, 32]} />
            <meshStandardMaterial
              color={isHighlighted('joint') ? "#ffffff" : colors.main}
              emissive={colors.glow}
              emissiveIntensity={isHighlighted('joint') ? 0.8 : 0.25}
              roughness={0.4}
              metalness={0.2}
              transparent
              opacity={exploded ? 0.7 : 1}
            />
          </mesh>
        ))}

        {/* Tendon cables */}
        {[0, 1, 2].map((i) => (
          <group key={`cable-group-${i}`}>
            <mesh
              position={[
                Math.cos((i * Math.PI * 2) / 3) * (0.3 + e * 0.3),
                0,
                Math.sin((i * Math.PI * 2) / 3) * (0.3 + e * 0.3),
              ]}
              onPointerOver={() => setHovered('tendon')}
              onPointerOut={() => setHovered(null)}
            >
              <cylinderGeometry args={[0.02, 0.02, 2.5 + e * 0.5, 8]} />
              <meshStandardMaterial
                color={isHighlighted('tendon') ? "#ffffff" : "#fbbf24"}
                emissive="#fbbf24"
                emissiveIntensity={isHighlighted('tendon') ? 1 : 0.6}
              />
            </mesh>
          </group>
        ))}

        {/* Servo motors at base */}
        {[0, 1, 2].map((i) => (
          <mesh
            key={`motor-${i}`}
            position={[
              Math.cos((i * Math.PI * 2) / 3) * (0.5 + e * 0.6),
              -1.5 - e * 0.3,
              Math.sin((i * Math.PI * 2) / 3) * (0.5 + e * 0.6),
            ]}
            onPointerOver={() => setHovered('motor')}
            onPointerOut={() => setHovered(null)}
          >
            <boxGeometry args={[0.2, 0.25, 0.15]} />
            <meshStandardMaterial
              color={isHighlighted('motor') ? "#ffffff" : colors.internal}
              emissive={colors.internal}
              emissiveIntensity={isHighlighted('motor') ? 1 : 0.5}
              metalness={0.8}
            />
            <PartLabel position={[0, 0.35, 0]} partName="motor" />
          </mesh>
        ))}

        {/* Pulleys */}
        {[0, 1, 2, 3].map((i) => (
          <mesh
            key={`pulley-${i}`}
            position={[
              0.15 + e * 0.2,
              i * 0.6 - 0.9,
              0.15 + e * 0.2,
            ]}
            rotation={[Math.PI / 2, 0, 0]}
            onPointerOver={() => setHovered('pulley')}
            onPointerOut={() => setHovered(null)}
          >
            <torusGeometry args={[0.08, 0.03, 8, 16]} />
            <meshStandardMaterial
              color={isHighlighted('pulley') ? "#ffffff" : "#94a3b8"}
              metalness={0.9}
              roughness={0.1}
            />
          </mesh>
        ))}

        {/* Position encoders */}
        {[0, 1, 2].map((i) => (
          <mesh
            key={`encoder-${i}`}
            position={[
              Math.cos((i * Math.PI * 2) / 3 + 0.3) * (0.7 + e * 0.4),
              i * 0.5 - 0.5,
              Math.sin((i * Math.PI * 2) / 3 + 0.3) * (0.7 + e * 0.4),
            ]}
            onPointerOver={() => setHovered('encoder')}
            onPointerOut={() => setHovered(null)}
          >
            <sphereGeometry args={[0.06, 16, 16]} />
            <meshStandardMaterial
              color={isHighlighted('encoder') ? "#ffffff" : "#22d3ee"}
              emissive="#22d3ee"
              emissiveIntensity={isHighlighted('encoder') ? 1 : 0.8}
            />
            <PartLabel position={[0, 0.25, 0]} partName="encoder" />
          </mesh>
        ))}

        <PartLabel position={[0.8, 0.5, 0]} partName="tendon" />
        <PartLabel position={[0.8, -0.5, 0]} partName="joint" />
        <PartLabel position={[0.3, 1, 0.3]} partName="pulley" />
      </>
    );
  };

  const renderHydraulicRobot = () => {
    const e = animatedExplode.current;
    
    return (
      <>
        {/* Outer membrane segments */}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <mesh
            key={i}
            position={[0, i * 0.5 - 1.25 + e * (i - 2.5) * 0.25, 0]}
            onPointerOver={() => setHovered('membrane')}
            onPointerOut={() => setHovered(null)}
          >
            <sphereGeometry args={[0.45 - i * 0.04, 32, 32]} />
            <meshStandardMaterial
              color={isHighlighted('membrane') ? "#ffffff" : colors.main}
              emissive={colors.glow}
              emissiveIntensity={isHighlighted('membrane') ? 0.8 : 0.3}
              roughness={0.2}
              metalness={0.3}
              transparent
              opacity={exploded ? 0.6 : 0.85}
            />
          </mesh>
        ))}

        {/* Internal fluid channels */}
        <mesh
          position={[0, e * -0.2, 0]}
          onPointerOver={() => setHovered('channel')}
          onPointerOut={() => setHovered(null)}
        >
          <cylinderGeometry args={[0.12, 0.12, 2.2 + e * 0.3, 16]} />
          <meshStandardMaterial
            color={isHighlighted('channel') ? "#ffffff" : colors.accent}
            emissive={colors.glow}
            emissiveIntensity={isHighlighted('channel') ? 1 : 0.6}
            transparent
            opacity={0.8}
          />
          <PartLabel position={[0, 1.2, 0]} partName="channel" />
        </mesh>

        {/* Fluid reservoir */}
        <mesh
          position={[0, -1.8 - e * 0.5, 0]}
          onPointerOver={() => setHovered('reservoir')}
          onPointerOut={() => setHovered(null)}
        >
          <cylinderGeometry args={[0.35, 0.4, 0.5, 16]} />
          <meshStandardMaterial
            color={isHighlighted('reservoir') ? "#ffffff" : colors.internal}
            emissive={colors.internal}
            emissiveIntensity={isHighlighted('reservoir') ? 1 : 0.4}
            metalness={0.7}
          />
          <PartLabel position={[0, 0.5, 0]} partName="reservoir" />
        </mesh>

        {/* Micro pump */}
        <mesh
          position={[0.5 + e * 0.4, -1.5 - e * 0.3, 0]}
          onPointerOver={() => setHovered('pump')}
          onPointerOut={() => setHovered(null)}
        >
          <boxGeometry args={[0.25, 0.2, 0.2]} />
          <meshStandardMaterial
            color={isHighlighted('pump') ? "#ffffff" : "#4ade80"}
            emissive="#4ade80"
            emissiveIntensity={isHighlighted('pump') ? 1 : 0.5}
            metalness={0.8}
          />
          <PartLabel position={[0, 0.35, 0]} partName="pump" />
        </mesh>

        {/* Flow sensors */}
        {[0, 1, 2].map((i) => (
          <mesh
            key={`sensor-${i}`}
            position={[
              Math.cos((i * Math.PI * 2) / 3) * (0.25 + e * 0.3),
              i * 0.6 - 0.6,
              Math.sin((i * Math.PI * 2) / 3) * (0.25 + e * 0.3),
            ]}
            onPointerOver={() => setHovered('sensor')}
            onPointerOut={() => setHovered(null)}
          >
            <sphereGeometry args={[0.05, 16, 16]} />
            <meshStandardMaterial
              color={isHighlighted('sensor') ? "#ffffff" : "#f472b6"}
              emissive="#f472b6"
              emissiveIntensity={isHighlighted('sensor') ? 1 : 0.8}
            />
          </mesh>
        ))}

        <PartLabel position={[0.5, 0, 0]} partName="membrane" />
        <PartLabel position={[0.4, -0.6, 0.4]} partName="sensor" />
      </>
    );
  };

  const renderElectroactiveRobot = () => {
    const e = animatedExplode.current;
    
    return (
      <>
        {/* Outer polymer shell - wireframe */}
        <mesh
          onPointerOver={() => setHovered('polymer')}
          onPointerOut={() => setHovered(null)}
          scale={[1 + e * 0.2, 1 + e * 0.2, 1 + e * 0.2]}
        >
          <icosahedronGeometry args={[1.2, 2]} />
          <meshStandardMaterial
            color={isHighlighted('polymer') ? "#ffffff" : colors.main}
            emissive={colors.glow}
            emissiveIntensity={isHighlighted('polymer') ? 0.8 : 0.4}
            roughness={0.2}
            metalness={0.4}
            wireframe
          />
        </mesh>

        {/* Inner polymer core */}
        <mesh
          onPointerOver={() => setHovered('core')}
          onPointerOut={() => setHovered(null)}
          scale={[1 - e * 0.1, 1 - e * 0.1, 1 - e * 0.1]}
        >
          <icosahedronGeometry args={[0.8, 1]} />
          <meshStandardMaterial
            color={isHighlighted('core') ? "#ffffff" : colors.accent}
            emissive={colors.glow}
            emissiveIntensity={isHighlighted('core') ? 0.8 : 0.3}
            transparent
            opacity={exploded ? 0.5 : 0.6}
          />
          <PartLabel position={[0, 0, 1]} partName="core" />
        </mesh>

        {/* Electrode points */}
        {[...Array(12)].map((_, i) => {
          const phi = Math.acos(-1 + (2 * i) / 12);
          const theta = Math.sqrt(12 * Math.PI) * phi;
          const radius = 1.1 + e * 0.4;
          return (
            <mesh
              key={i}
              position={[
                Math.cos(theta) * Math.sin(phi) * radius,
                Math.sin(theta) * Math.sin(phi) * radius,
                Math.cos(phi) * radius,
              ]}
              onPointerOver={() => setHovered('electrode')}
              onPointerOut={() => setHovered(null)}
            >
              <sphereGeometry args={[0.06 + (isHighlighted('electrode') ? 0.02 : 0), 8, 8]} />
              <meshStandardMaterial
                color={isHighlighted('electrode') ? "#ffffff" : colors.internal}
                emissive={colors.internal}
                emissiveIntensity={isHighlighted('electrode') ? 1.5 : 1}
              />
            </mesh>
          );
        })}

        {/* Control circuit */}
        <mesh
          position={[0, -1.5 - e * 0.5, 0]}
          onPointerOver={() => setHovered('circuit')}
          onPointerOut={() => setHovered(null)}
        >
          <boxGeometry args={[0.5, 0.1, 0.3]} />
          <meshStandardMaterial
            color={isHighlighted('circuit') ? "#ffffff" : "#22c55e"}
            emissive="#22c55e"
            emissiveIntensity={isHighlighted('circuit') ? 1 : 0.4}
            metalness={0.9}
          />
          <PartLabel position={[0, 0.3, 0]} partName="circuit" />
        </mesh>

        {/* Wiring to electrodes */}
        {[0, 1, 2, 3].map((i) => (
          <mesh
            key={`wire-${i}`}
            position={[
              Math.cos((i * Math.PI * 2) / 4) * (0.3 + e * 0.2),
              -0.7 - e * 0.2,
              Math.sin((i * Math.PI * 2) / 4) * (0.3 + e * 0.2),
            ]}
            rotation={[0, 0, Math.PI / 6 * (i % 2 === 0 ? 1 : -1)]}
          >
            <cylinderGeometry args={[0.015, 0.015, 1.5 + e * 0.3, 8]} />
            <meshStandardMaterial
              color="#fbbf24"
              emissive="#fbbf24"
              emissiveIntensity={0.3}
            />
          </mesh>
        ))}

        {/* Strain sensors */}
        {[0, 1, 2, 3].map((i) => (
          <mesh
            key={`strain-${i}`}
            position={[
              Math.cos((i * Math.PI * 2) / 4 + 0.4) * (0.9 + e * 0.3),
              Math.sin(i * 1.2) * 0.3,
              Math.sin((i * Math.PI * 2) / 4 + 0.4) * (0.9 + e * 0.3),
            ]}
            onPointerOver={() => setHovered('sensor')}
            onPointerOut={() => setHovered(null)}
          >
            <boxGeometry args={[0.08, 0.04, 0.12]} />
            <meshStandardMaterial
              color={isHighlighted('sensor') ? "#ffffff" : "#f472b6"}
              emissive="#f472b6"
              emissiveIntensity={isHighlighted('sensor') ? 1 : 0.6}
              metalness={0.8}
            />
          </mesh>
        ))}

        <PartLabel position={[1.3, 0.5, 0]} partName="electrode" />
        <PartLabel position={[1.4, 0, 0]} partName="polymer" />
        <PartLabel position={[1.1, -0.3, 0.5]} partName="sensor" />
      </>
    );
  };

  const renderRobotGeometry = () => {
    switch (type) {
      case "pneumatic":
        return renderPneumaticRobot();
      case "cable":
        return renderCableRobot();
      case "hydraulic":
        return renderHydraulicRobot();
      case "electroactive":
        return renderElectroactiveRobot();
      default:
        return null;
    }
  };

  return (
    <group ref={groupRef}>
      {renderRobotGeometry()}

      {/* Soft gripper - three soft fingers that close toward `gripPoint` */}
      {[0, 1, 2].map((i) => (
        <mesh key={`grip-${i}`} ref={fingerRefs[i]} position={[gripPoint[0], gripPoint[1], gripPoint[2]]}>
          <capsuleGeometry args={[0.06, 0.28, 6, 12]} />
          <meshStandardMaterial
            color={isGrabbing ? '#f97316' : '#94a3b8'}
            emissive={isGrabbing ? '#f97316' : '#94a3b8'}
            emissiveIntensity={isGrabbing ? 0.9 : 0.2}
            roughness={0.35}
            metalness={0.1}
            transparent
            opacity={0.95}
          />
        </mesh>
      ))}
    </group>
  );
};

export default InteractiveRobotModel;

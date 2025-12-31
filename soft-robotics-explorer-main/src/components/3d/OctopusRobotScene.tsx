import React, { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import * as THREE from 'three';

/* ---------------- CONSTANTS ---------------- */
const ARM_LENGTH = 4.5;
const BODY_RADIUS = 0.9;

/* ---------------- OCTOPUS ARM (with Tendons and Sensors) ---------------- */
function OctopusTentacle({
  radial,
  longitudinal,
  asymmetric,
  angle,
  radius,
  armRef,
}: any) {
  const group = useRef<any>();
  const tendonRef = useRef<any>();

  // Natural octopus curl path (adjusted for tendon-driven feel)
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.3, -1.2, 0),
    new THREE.Vector3(0.6, -2.8, 0),
    new THREE.Vector3(0.2, -ARM_LENGTH, 0),
  ]);

  useFrame(() => {
    if (!group.current) return;
    group.current.rotation.z = asymmetric * 0.8;
    group.current.scale.y = 1 - longitudinal * 0.15;
    group.current.scale.x = group.current.scale.z = 1 + radial * 0.2;

    // Animate tendon strings (simulating servo pulls)
    if (tendonRef.current) {
      tendonRef.current.scale.y = 1 + radial * 0.3; // Stretch based on actuation
    }
  });

  useEffect(() => {
    if (armRef) armRef.current = group.current;
  }, [armRef]);

  const baseX = Math.cos(angle) * radius;
  const baseZ = Math.sin(angle) * radius;

  return (
    <group
      ref={group}
      position={[baseX, BODY_RADIUS * 0.2, baseZ]}
      rotation={[0, angle + Math.PI, 0]}
    >
      {/* Arm body (soft, flexible material) */}
      <mesh>
        <tubeGeometry args={[curve, 50, 0.18, 16, false]} />
        <meshStandardMaterial
          color="#c26b6b"  // Soft pinkish tone for biomimicry
          roughness={0.8}
          metalness={0.05}
        />
      </mesh>

      {/* Suckers (inner side only, for gripping) */}
      {Array.from({ length: 14 }).map((_, i) => {
        const t = i / 14;
        const p = curve.getPointAt(t);
        return (
          <mesh key={i} position={[p.x + 0.18, p.y, p.z]}>
            <circleGeometry args={[0.06 * (1 - t * 0.4), 16]} />
            <meshStandardMaterial color="#8b4f4f" />
          </mesh>
        );
      })}

      {/* Tendon Strings (visible lines from base to tip, simulating your string-servo system) */}
      <line ref={tendonRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={2}
            array={new Float32Array([0, 0, 0, 0, -ARM_LENGTH, 0])}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#00ffff" linewidth={2} />  {/* Neon cyan for strings */}
      </line>

      {/* Sensor Glow (neon blue, representing camera/pressure sensors) */}
      <mesh position={[0, -ARM_LENGTH * 0.5, 0]}>
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshStandardMaterial
          color="#00aaff"
          emissive="#00aaff"
          emissiveIntensity={0.5}  // Glow effect
        />
      </mesh>
    </group>
  );
}

/* ---------------- OCTOPUS BODY (with Processor Base) ---------------- */
function OctopusBody() {
  return (
    <group>
      {/* Mantle (soft body) */}
      <mesh scale={[1.1, 0.9, 1.2]} position={[0, 0.6, 0]}>
        <sphereGeometry args={[BODY_RADIUS, 48, 48]} />
        <meshStandardMaterial
          color="#d78b8b"
          roughness={0.7}
          metalness={0.08}
        />
      </mesh>

      {/* Eyes */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.45, 0.75, 0.45]}>
          <mesh>
            <sphereGeometry args={[0.18, 16, 16]} />
            <meshStandardMaterial color="white" />
          </mesh>
          <mesh position={[0, 0, 0.08]}>
            <sphereGeometry args={[0.1, 16, 16]} />
            <meshStandardMaterial color="black" />
          </mesh>
        </group>
      ))}

      {/* Processor Base (representing Raspberry Pi, with neon glow) */}
      <mesh position={[0, -0.5, 0]}>
        <boxGeometry args={[0.8, 0.2, 0.6]} />
        <meshStandardMaterial
          color="#333333"
          emissive="#00ff00"  // Neon green glow for "powered" effect
          emissiveIntensity={0.3}
        />
      </mesh>
    </group>
  );
}

/* ---------------- OCTOPUS MODEL (with Grasping Simulation) ---------------- */
function OctopusModel({ controls }: any) {
  const {
    playing = true,
    speed = 1,
    intensity = 1,
    graspForce = 0,
    cameraPreset,
  } = controls || {};

  const [radial, setRadial] = useState(0);
  const [longitudinal, setLongitudinal] = useState(0);
  const [asymmetric, setAsymmetric] = useState(0);
  const [attached, setAttached] = useState(false);

  const armRef = useRef<any>();
  const objectRef = useRef<any>();

  useEffect(() => {
    if (objectRef.current) {
      objectRef.current.position.set(0, -ARM_LENGTH * 0.8, 0);
    }
  }, []);

  useFrame((state) => {
    if (!playing) return;

    const t = state.clock.getElapsedTime() * speed;
    const r = Math.max(0, Math.sin(t * 1.2) * intensity);
    const l = Math.max(0, Math.sin(t * 0.8 + 1) * intensity);
    const a = Math.sin(t * 0.7) * intensity;

    setRadial(r);
    setLongitudinal(l);
    setAsymmetric(a);

    // Grasping logic (mimics tendon actuation and sensor feedback)
    if (armRef.current && objectRef.current) {
      const tip = new THREE.Vector3();
      armRef.current.getWorldPosition(tip);

      const objPos = new THREE.Vector3();
      objectRef.current.getWorldPosition(objPos);

      const dist = tip.distanceTo(objPos);
      const engage = graspForce * r;  // Force based on servo tension

      if (!attached && dist < 0.6 && engage > 0.35) setAttached(true);
      if (attached && engage < 0.15) setAttached(false);

      if (attached) {
        objectRef.current.position.lerp(tip, 0.25);  // Smooth pull
      }
    }
  });

  return (
    <group>
      <OctopusBody />

      {/* 8 arms with tendons */}
      {Array.from({ length: 8 }).map((_, i) => (
        <OctopusTentacle
          key={i}
          radial={radial}
          longitudinal={longitudinal}
          asymmetric={asymmetric}
          angle={(i / 8) * Math.PI * 2}
          radius={BODY_RADIUS * 0.75}
          armRef={i === 0 ? armRef : undefined}
        />
      ))}

      {/* Target object (fragile item, like in your project) */}
      <mesh ref={objectRef}>
        <sphereGeometry args={[0.25, 24, 24]} />
        <meshStandardMaterial color={attached ? '#ffab91' : '#90a4ae'} />
      </mesh>
    </group>
  );
}

/* ---------------- CAMERA CONTROL ---------------- */
function CameraController({ preset }: any) {
  const { camera } = useThree();

  useEffect(() => {
    if (!preset) return;
    const pos =
      preset === 'side'
        ? [8, 0, 0]
        : preset === 'top'
        ? [0, 8, 0]
        : preset === 'close'
        ? [0, 0, 3]
        : [0, 0, 10];
    camera.position.set(...pos);
    camera.lookAt(0, 0, 0);
  }, [preset, camera]);

  return null;
}

/* ---------------- MAIN SCENE COMPONENT ---------------- */
export default function OctopusRobotScene({ controls }: any) {
  return (
    <Canvas camera={{ position: [0, 0, 10], fov: 50 }} shadows>
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 5, 5]} intensity={0.7} />
      <OrbitControls />
      <CameraController preset={controls?.cameraPreset} />
      <OctopusModel controls={controls} />
    </Canvas>
  );
}
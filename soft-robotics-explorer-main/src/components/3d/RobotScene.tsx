import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment, Float, Stars } from "@react-three/drei";
import SoftRobotModel from "./SoftRobotModel";
import { Suspense } from "react";

interface RobotSceneProps {
  robotType: "pneumatic" | "cable" | "hydraulic" | "electroactive";
  environment?: "lab" | "underwater" | "industrial" | "medical";
  autoRotate?: boolean;
}

const EnvironmentLighting = ({ environment }: { environment: string }) => {
  switch (environment) {
    case "underwater":
      return (
        <>
          <ambientLight intensity={0.3} color="#0ea5e9" />
          <directionalLight position={[0, 10, 5]} intensity={0.5} color="#22d3ee" />
          <pointLight position={[-5, 5, -5]} intensity={0.3} color="#06b6d4" />
          <Stars radius={100} depth={50} count={1000} factor={4} fade speed={1} />
        </>
      );
    case "lab":
      return (
        <>
          <ambientLight intensity={0.5} color="#f0f0f0" />
          <directionalLight position={[5, 10, 5]} intensity={0.8} color="#ffffff" />
          <pointLight position={[-5, 5, 5]} intensity={0.4} color="#22d3ee" />
        </>
      );
    case "industrial":
      return (
        <>
          <ambientLight intensity={0.4} color="#fbbf24" />
          <directionalLight position={[0, 10, 0]} intensity={0.7} color="#f97316" />
          <pointLight position={[5, 3, 5]} intensity={0.5} color="#ea580c" />
        </>
      );
    case "medical":
      return (
        <>
          <ambientLight intensity={0.6} color="#ffffff" />
          <directionalLight position={[5, 10, 5]} intensity={0.9} color="#ffffff" />
          <pointLight position={[-5, 5, 5]} intensity={0.3} color="#22d3ee" />
        </>
      );
    default:
      return (
        <>
          <ambientLight intensity={0.4} />
          <directionalLight position={[5, 10, 5]} intensity={0.6} />
        </>
      );
  }
};

const RobotScene = ({
  robotType,
  environment = "lab",
  autoRotate = true,
}: RobotSceneProps) => {
  return (
    <div className="w-full h-full min-h-[400px] rounded-2xl overflow-hidden">
      <Canvas
        camera={{ position: [0, 2, 5], fov: 50 }}
        gl={{ antialias: true, alpha: true }}
      >
        <Suspense fallback={null}>
          <EnvironmentLighting environment={environment} />
          
          <Float
            speed={2}
            rotationIntensity={0.5}
            floatIntensity={0.5}
          >
            <SoftRobotModel type={robotType} />
          </Float>

          <OrbitControls
            enableZoom={true}
            enablePan={false}
            autoRotate={autoRotate}
            autoRotateSpeed={1}
            minDistance={3}
            maxDistance={10}
            maxPolarAngle={Math.PI / 1.5}
            minPolarAngle={Math.PI / 4}
          />

          <Environment preset="city" />
        </Suspense>
      </Canvas>
    </div>
  );
};

export default RobotScene;

import React, { useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, ContactShadows, Environment, PerspectiveCamera } from '@react-three/drei';
import PneumaticRobotDemo from './robots/PneumaticRobotDemo';
import LabControls from './ui/LabControls';

interface SoftRobotLabProps {
  robotType: 'pneumatic' | 'cable' | 'hydraulic' | 'electroactive' | 'hybrid';
}

const SoftRobotLab: React.FC<SoftRobotLabProps> = ({ robotType }) => {
  const [showInternal, setShowInternal] = useState(true);
  const [play, setPlay] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [actuation, setActuation] = useState(0.6);

  return (
    <div className="w-full h-[720px] rounded-xl overflow-hidden relative bg-white">
      <Canvas camera={{ position: [0, 2.5, 6], fov: 45 }} shadows>
        <PerspectiveCamera makeDefault position={[0, 2.5, 6]} fov={45} />
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 10, 5]} intensity={0.8} />

        <Suspense fallback={null}>
          <group position={[0, -0.5, 0]}>
            {robotType === 'pneumatic' && (
              <PneumaticRobotDemo
                play={play}
                speed={speed}
                actuation={actuation}
                showInternal={showInternal}
              />
            )}
            {/* Additional robot types will be added here */}
          </group>

          <ContactShadows position={[0, -2, 0]} opacity={0.4} blur={2} scale={10} />
          <Environment preset="studio" />
        </Suspense>

        <OrbitControls makeDefault enablePan enableZoom />
      </Canvas>

      <LabControls
        play={play}
        onPlayToggle={() => setPlay((p) => !p)}
        speed={speed}
        onSpeed={(v) => setSpeed(v)}
        actuation={actuation}
        onActuation={(v) => setActuation(v)}
        showInternal={showInternal}
        onToggleInternal={() => setShowInternal((s) => !s)}
      />
    </div>
  );
};

export default SoftRobotLab;

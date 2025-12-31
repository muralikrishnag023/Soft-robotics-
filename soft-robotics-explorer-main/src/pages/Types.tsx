import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import Navigation from "@/components/layout/Navigation";
import RobotTypeCard from "@/components/RobotTypeCard";
import InteractiveRobotScene from "@/components/3d/InteractiveRobotScene";
import RobotControls from "@/components/RobotControls";
import { Button } from "@/components/ui/button";

type RobotType = "pneumatic" | "cable" | "hydraulic" | "electroactive";

interface RobotInfo {
  type: RobotType;
  title: string;
  shortDesc: string;
  fullDesc: string;
  mechanism: string;
  applications: string[];
  environment: "lab" | "underwater" | "industrial" | "medical";
  color: "teal" | "orange" | "blue" | "purple";
  icon: React.ReactNode;
  parts: { id: string; name: string }[];
}

const robotTypes: RobotInfo[] = [
  {
    type: "pneumatic",
    title: "Pneumatic Soft Robots",
    shortDesc: "Air-powered flexible actuators for gripping and medical applications.",
    fullDesc: "Pneumatic soft robots use air pressure to create movement and are commonly used in soft grippers and medical devices. By inflating and deflating chambers of flexible material, these robots can perform complex bending, stretching, and grasping motions.",
    mechanism: "Compressed air inflates elastic chambers, causing controlled deformation. Multiple chambers arranged in specific patterns enable sophisticated movements like bending, twisting, and gripping.",
    applications: ["Soft grippers", "Surgical tools", "Rehabilitation devices", "Food handling"],
    environment: "medical",
    color: "teal",
    icon: (
      <svg className="w-7 h-7 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
      </svg>
    ),
    parts: [
      { id: "chamber", name: "Air Chamber" },
      { id: "valve", name: "Micro Valve" },
      { id: "sensor", name: "Pressure Sensor" },
      { id: "controller", name: "Controller" },
      { id: "skin", name: "Silicone Skin" },
    ],
  },
  {
    type: "cable",
    title: "Cable-Driven Robots",
    shortDesc: "Tendon-controlled systems mimicking biological muscle movement.",
    fullDesc: "Cable-driven soft robots rely on tendons or strings to mimic muscle contraction, enabling precise bending and flexible locomotion. This biomimetic approach creates natural, lifelike movements ideal for delicate manipulation tasks.",
    mechanism: "Cables or tendons run through the flexible body, attached at strategic points. Pulling these cables causes the structure to bend and flex, similar to how tendons control our fingers.",
    applications: ["Robotic hands", "Snake-like robots", "Endoscopes", "Wearable exoskeletons"],
    environment: "lab",
    color: "orange",
    icon: (
      <svg className="w-7 h-7 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
      </svg>
    ),
    parts: [
      { id: "tendon", name: "Tendon Cable" },
      { id: "motor", name: "Servo Motor" },
      { id: "pulley", name: "Pulley System" },
      { id: "encoder", name: "Position Encoder" },
      { id: "joint", name: "Flexible Joint" },
    ],
  },
  {
    type: "hydraulic",
    title: "Hydraulic Soft Robots",
    shortDesc: "Fluid-powered systems for high-force underwater applications.",
    fullDesc: "Hydraulic soft robots use fluid pressure to generate high force and are especially suited for underwater and heavy-load applications. The incompressibility of liquids allows for precise control and powerful actuation.",
    mechanism: "Fluid is pumped through channels in the soft body, creating pressure that deforms the structure. The hydraulic system provides smooth, powerful movements with excellent force transmission.",
    applications: ["Underwater vehicles", "Heavy lifting", "Deep-sea exploration", "Industrial manipulation"],
    environment: "underwater",
    color: "blue",
    icon: (
      <svg className="w-7 h-7 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
      </svg>
    ),
    parts: [
      { id: "reservoir", name: "Fluid Reservoir" },
      { id: "pump", name: "Micro Pump" },
      { id: "channel", name: "Fluid Channel" },
      { id: "membrane", name: "Flex Membrane" },
      { id: "sensor", name: "Flow Sensor" },
    ],
  },
  {
    type: "electroactive",
    title: "Electroactive Polymer Robots",
    shortDesc: "Electrically responsive materials for precise micro-movements.",
    fullDesc: "Electroactive polymer robots deform under electrical stimulation, enabling precise, rapid movements at small scales. These materials can respond to electrical signals with immediate shape changes, making them ideal for applications requiring fine control.",
    mechanism: "When voltage is applied, the polymer material expands, contracts, or bends. Different configurations allow for various movement patterns, from simple expansion to complex undulating motions.",
    applications: ["Artificial muscles", "Micro-robotics", "Haptic devices", "Biomedical sensors"],
    environment: "lab",
    color: "purple",
    icon: (
      <svg className="w-7 h-7 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
    parts: [
      { id: "electrode", name: "Electrode Array" },
      { id: "polymer", name: "EAP Material" },
      { id: "circuit", name: "Control Circuit" },
      { id: "sensor", name: "Strain Sensor" },
      { id: "core", name: "Flexible Core" },
    ],
  },
];

const Types = () => {
  const [selectedType, setSelectedType] = useState<RobotType>("pneumatic");
  const [exploded, setExploded] = useState(false);
  const [showLabels, setShowLabels] = useState(false);
  const [highlightPart, setHighlightPart] = useState<string | null>(null);
  const [sceneKey, setSceneKey] = useState(0);

  const selectedRobot = useMemo(
    () => robotTypes.find((r) => r.type === selectedType)!,
    [selectedType]
  );

  const handleReset = () => {
    setExploded(false);
    setShowLabels(false);
    setHighlightPart(null);
    setSceneKey((prev) => prev + 1);
  };

  const handleTypeChange = (type: RobotType) => {
    setSelectedType(type);
    setExploded(false);
    setShowLabels(false);
    setHighlightPart(null);
  };

  return (
    <div className="min-h-screen bg-gradient-hero">
      <Navigation />

      {/* Header */}
      <section className="pt-32 pb-8 px-6">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-3xl mx-auto text-center"
          >
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Types of <span className="text-gradient">Soft Robots</span>
            </h1>
            <p className="text-muted-foreground">
              Explore interactive 3D models with exploded views showing internal motors, sensors, and mechanisms.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-8 px-6">
        <div className="container mx-auto">
          <div className="grid lg:grid-cols-12 gap-8">
            {/* Robot Type Cards */}
            <div className="lg:col-span-3 space-y-4">
              {robotTypes.map((robot, index) => (
                <motion.div
                  key={robot.type}
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <RobotTypeCard
                    title={robot.title}
                    description={robot.shortDesc}
                    icon={robot.icon}
                    color={robot.color}
                    isActive={selectedType === robot.type}
                    onClick={() => handleTypeChange(robot.type)}
                  />
                </motion.div>
              ))}
              
              {/* CTA to Lab */}
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: robotTypes.length * 0.1 }}
                className="mt-6"
              >
                <Button asChild variant="glow" className="w-full" size="lg">
                  <Link to="/lab">
                    <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                    Interactive 3D Lab
                  </Link>
                </Button>
              </motion.div>
            </div>

            {/* 3D Viewer and Info */}
            <div className="lg:col-span-9">
              <div className="glass-card rounded-3xl overflow-hidden">
                {/* 3D Scene */}
                <div className="h-[450px] md:h-[550px] relative">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`${selectedType}-${sceneKey}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="absolute inset-0"
                    >
                      <InteractiveRobotScene
                        robotType={selectedType}
                        environment={selectedRobot.environment}
                        exploded={exploded}
                        showLabels={showLabels}
                        highlightPart={highlightPart}
                      />
                    </motion.div>
                  </AnimatePresence>

                  {/* Environment badge */}
                  <div className="absolute top-4 right-4 glass-card rounded-lg px-3 py-2 text-xs font-medium">
                    {selectedRobot.environment === "underwater" && "🌊 Underwater Environment"}
                    {selectedRobot.environment === "lab" && "🔬 Laboratory Setting"}
                    {selectedRobot.environment === "medical" && "🏥 Medical Environment"}
                    {selectedRobot.environment === "industrial" && "🏭 Industrial Setting"}
                  </div>

                  {/* Mode indicator */}
                  <div className="absolute top-4 left-4 glass-card rounded-lg px-3 py-2 text-xs font-medium">
                    {exploded ? "🔧 Exploded View" : "🤖 Assembled View"}
                  </div>
                </div>

                {/* Controls Panel */}
                <div className="p-6 border-t border-border/30 bg-background/30">
                  <RobotControls
                    exploded={exploded}
                    setExploded={setExploded}
                    showLabels={showLabels}
                    setShowLabels={setShowLabels}
                    onReset={handleReset}
                    partsList={selectedRobot.parts}
                    highlightPart={highlightPart}
                    setHighlightPart={setHighlightPart}
                  />
                </div>

                {/* Robot Info Panel */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedType}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.4 }}
                    className="p-8 border-t border-border/30"
                  >
                    <h2 className="text-2xl font-bold mb-4">{selectedRobot.title}</h2>
                    
                    <p className="text-muted-foreground mb-6 leading-relaxed">
                      {selectedRobot.fullDesc}
                    </p>

                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h3 className="text-sm font-semibold text-primary mb-3 uppercase tracking-wide">
                          How It Works
                        </h3>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {selectedRobot.mechanism}
                        </p>
                      </div>

                      <div>
                        <h3 className="text-sm font-semibold text-secondary mb-3 uppercase tracking-wide">
                          Applications
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {selectedRobot.applications.map((app) => (
                            <span
                              key={app}
                              className="px-3 py-1 rounded-full bg-muted text-sm text-muted-foreground"
                            >
                              {app}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-border/30 mt-16">
        <div className="container mx-auto text-center text-sm text-muted-foreground">
          <p>Soft Robotics Educational Platform • Explore the Future of Flexible Machines</p>
        </div>
      </footer>
    </div>
  );
};

export default Types;

import React, { useMemo, useState } from "react";
import Navigation from "@/components/layout/Navigation";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

// Import scenes
import PneumaticRobotScene from "@/components/3d/PneumaticRobotScene";
import CableDrivenRobotScene from "@/components/3d/CableDrivenRobotScene";
import HydraulicRobotScene from "@/components/3d/HydraulicRobotScene";
import EAPRobotScene from "@/components/3d/EAPRobotScene";
import HybridRobotScene from "@/components/3d/HybridRobotScene";
import OctopusRobotScene from "@/components/3d/OctopusRobotScene";

type RobotType = "pneumatic" | "cable" | "hydraulic" | "eap" | "hybrid" | "octopus";
type MovementMode = "idle" | "crawling" | "reaching" | "wrapping";

const robotDetails: Record<RobotType, {
  name: string;
  overview: string;
  movement: string;
  parts: { id: string; label: string; role: string }[];
}> = {
  pneumatic: {
    name: "Pneumatic Soft Robot",
    overview:
      "Air-filled chambers inside a compliant silicone body expand and contract. By controlling pressure in each chamber, the robot bends smoothly along its length and wraps around objects.",
    movement:
      "Compressed air flows into selected chambers through micro‑valves. As a chamber inflates it pushes on the surrounding silicone skin, causing local bending. Sequencing inflation from base to tip produces crawling or reaching motions, while inflating many chambers together creates a wrapping grasp.",
    parts: [
      { id: "chamber", label: "Air Chambers", role: "Elastic cavities that inflate to create bending and extension." },
      { id: "valve", label: "Micro Valves", role: "Regulate airflow into each chamber to pattern the deformation." },
      { id: "sensor", label: "Pressure Sensors", role: "Measure internal pressure for closed‑loop control." },
      { id: "skin", label: "Silicone Skin", role: "Flexible outer body that transmits chamber expansion into motion." },
      { id: "controller", label: "Controller", role: "Coordinates valve timing to generate gaits and grasps." },
    ],
  },
  cable: {
    name: "Cable‑Driven Soft Robot",
    overview:
      "Tendons routed through a flexible backbone pull the structure into curved shapes. Pulling different cables changes the curvature and direction of bending.",
    movement:
      "Motors reel in tendons anchored along the soft body. When a cable is tensioned it shortens along one side, causing the backbone to bend toward that cable. Combining several tendons produces S‑shapes, twists, and precise finger‑like grasps.",
    parts: [
      { id: "tendon", label: "Tendon Cables", role: "High‑strength lines that transmit motor torque into bending." },
      { id: "motor", label: "Servo Motors", role: "Pull and release tendons to change tension." },
      { id: "pulley", label: "Pulleys & Guides", role: "Route tendons through the soft body without cutting it." },
      { id: "joint", label: "Flexible Backbone", role: "Continuously bendable structure that follows tendon pulls." },
      { id: "encoder", label: "Position Encoders", role: "Measure motor rotation to estimate tendon displacement." },
    ],
  },
  hydraulic: {
    name: "Hydraulic Soft Robot",
    overview:
      "Liquid is pumped into internal channels and chambers. Because the fluid is incompressible, small volume changes create strong, smooth deformations.",
    movement:
      "A micro‑pump drives fluid from a reservoir into targeted chambers. As pressure rises, walls of the flexible channels bulge, bending or extending the body. Coordinated pressurisation enables powerful underwater strokes or high‑force grasps.",
    parts: [
      { id: "reservoir", label: "Fluid Reservoir", role: "Stores working fluid for the hydraulic circuit." },
      { id: "pump", label: "Micro Pump", role: "Generates flow and pressure inside the channels." },
      { id: "channel", label: "Fluid Channels", role: "Embedded paths that carry fluid along the soft body." },
      { id: "membrane", label: "Flexible Membranes", role: "Thin walls that bow outward when pressurised." },
      { id: "sensor", label: "Flow / Pressure Sensors", role: "Monitor hydraulic state for control and safety." },
    ],
  },
  eap: {
    name: "Electroactive Polymer Robot",
    overview:
      "Thin polymer layers act like artificial muscles. When voltage is applied, the material changes shape, producing fast, precise motion.",
    movement:
      "Electrodes apply an electric field across the polymer. The charged layers attract or repel, causing the sheet to expand, contract, or bend. By patterning electrodes into zones, the robot can generate travelling waves, fine fingertip motion, or haptic feedback.",
    parts: [
      { id: "electrode", label: "Electrode Array", role: "Patterned conductors that define activation regions." },
      { id: "polymer", label: "EAP Layer", role: "Active material that deforms under electric field." },
      { id: "circuit", label: "Drive Electronics", role: "Boosts and switches voltage to each electrode zone." },
      { id: "sensor", label: "Strain / Position Sensors", role: "Measure deformation for precise control." },
      { id: "core", label: "Flexible Substrate", role: "Carries electrodes and supports repeated bending." },
    ],
  },
  hybrid: {
    name: "Hybrid Soft–Rigid Robot",
    overview:
      "Rigid links are combined with soft segments. Rigid parts provide precision and load‑bearing; soft sections add compliance and safe interaction.",
    movement:
      "Traditional motors move the rigid joints, while soft segments deform in response to embedded actuators (air, cables, or EAP). By tuning stiffness along the body, the robot can be stiff where accuracy is needed and soft where contact occurs.",
    parts: [
      { id: "rigid-spine", label: "Rigid Spine", role: "Carries high loads and anchors soft modules." },
      { id: "soft-module", label: "Soft Modules", role: "Compliant segments that deform around objects." },
      { id: "joint", label: "Hybrid Joints", role: "Interfaces that transfer force between rigid and soft parts." },
      { id: "sensor", label: "Force / Tactile Sensors", role: "Detect contact and interaction forces." },
      { id: "controller", label: "Hybrid Controller", role: "Blends position control of joints with deformation control of soft parts." },
    ],
  },
  octopus: {
    name: "Octopus‑Inspired Continuum Arm",
    overview:
      "A continuous soft arm with distributed muscles mimics an octopus tentacle. It can bend, extend, and wrap around objects along its entire length.",
    movement:
      "Arrays of radial and longitudinal actuators create muscle‑like contractions. Activating radial elements makes the arm stiffen and curl; actuating longitudinal elements produces extension or reaching. Combining patterns lets the arm conform tightly around complex shapes.",
    parts: [
      { id: "radial", label: "Radial Muscles", role: "Control local diameter and stiffness of the arm." },
      { id: "longitudinal", label: "Longitudinal Muscles", role: "Drive overall reaching and retraction." },
      { id: "suckers", label: "Contact Pads / Suckers", role: "Increase friction and grip on objects." },
      { id: "skin", label: "Elastic Skin", role: "Keeps internal actuators bundled and transmits forces." },
      { id: "core", label: "Central Backbone", role: "Helps the arm return to a neutral shape." },
    ],
  },
};

const Lab = () => {
  const [robotType, setRobotType] = useState<RobotType>("pneumatic");
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [intensity, setIntensity] = useState(0.9);
  const [showInternal, setShowInternal] = useState(true);
  const [showChassis, setShowChassis] = useState(true);
  const [graspForce, setGraspForce] = useState(0.5);
  const [directionalX, setDirectionalX] = useState(0);
  const [directionalY, setDirectionalY] = useState(0);
  const [cameraPreset, setCameraPreset] = useState<string>("free");
  const [resetKey, setResetKey] = useState(0);
  const [movementMode, setMovementMode] = useState<MovementMode>("idle");
  
  // Robot-specific controls
  const [chamberPressure, setChamberPressure] = useState([0.5, 0.5, 0.5, 0.5, 0.5]);
  const [tendonTension, setTendonTension] = useState([0.5, 0.5, 0.5]);
  const [fluidPressure, setFluidPressure] = useState(0.5);
  const [voltage, setVoltage] = useState(0.5);
  const [softRigidRatio, setSoftRigidRatio] = useState(0.5);

  const controls = useMemo(
    () => ({ 
      playing, 
      speed, 
      intensity, 
      showInternal, 
      showChassis, 
      cameraPreset, 
      graspForce, 
      directionalX, 
      directionalY,
      movementMode,
      chamberPressure,
      tendonTension,
      fluidPressure,
      voltage,
      softRigidRatio,
    }),
    [playing, speed, intensity, showInternal, showChassis, cameraPreset, graspForce, directionalX, directionalY, movementMode, chamberPressure, tendonTension, fluidPressure, voltage, softRigidRatio]
  );

  function renderScene() {
    const sceneKey = `${robotType}-${resetKey}`;
    const sceneProps = { controls } as any;
    switch (robotType) {
      case "pneumatic":
        return <PneumaticRobotScene key={sceneKey} {...sceneProps} />;
      case "cable":
        return <CableDrivenRobotScene key={sceneKey} {...sceneProps} />;
      case "hydraulic":
        return <HydraulicRobotScene key={sceneKey} {...sceneProps} />;
      case "eap":
        return <EAPRobotScene key={sceneKey} {...sceneProps} />;
      case "hybrid":
        return <HybridRobotScene key={sceneKey} {...sceneProps} />;
      case "octopus":
        return <OctopusRobotScene key={sceneKey} {...sceneProps} />;
      default:
        return null;
    }
  }

  const getRobotSpecificControls = () => {
    switch (robotType) {
      case "pneumatic":
        return (
          <div className="space-y-4">
            <div>
              <Label className="text-sm font-medium mb-2 block">Individual Chamber Control</Label>
              {chamberPressure.map((pressure, i) => (
                <div key={i} className="mb-3">
                  <div className="flex justify-between mb-1">
                    <span className="text-xs text-muted-foreground">Chamber {i + 1}</span>
                    <span className="text-xs text-muted-foreground">{(pressure * 100).toFixed(0)}%</span>
                  </div>
                  <Slider
                    value={[pressure]}
                    min={0}
                    max={1}
                    step={0.01}
                    onValueChange={(v) => {
                      const newPressures = [...chamberPressure];
                      newPressures[i] = Array.isArray(v) ? v[0] : Number(v);
                      setChamberPressure(newPressures);
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        );
      case "cable":
        return (
          <div className="space-y-4">
            <div>
              <Label className="text-sm font-medium mb-2 block">Tendon Tension Control</Label>
              {tendonTension.map((tension, i) => (
                <div key={i} className="mb-3">
                  <div className="flex justify-between mb-1">
                    <span className="text-xs text-muted-foreground">Tendon {i + 1}</span>
                    <span className="text-xs text-muted-foreground">{(tension * 100).toFixed(0)}%</span>
                  </div>
                  <Slider
                    value={[tension]}
                    min={0}
                    max={1}
                    step={0.01}
                    onValueChange={(v) => {
                      const newTensions = [...tendonTension];
                      newTensions[i] = Array.isArray(v) ? v[0] : Number(v);
                      setTendonTension(newTensions);
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        );
      case "hydraulic":
        return (
          <div className="space-y-4">
            <div>
              <Label className="text-sm font-medium mb-2 block">Fluid Pressure</Label>
              <div className="flex items-center gap-4">
                <Slider
                  value={[fluidPressure]}
                  min={0}
                  max={1}
                  step={0.01}
                  onValueChange={(v) => setFluidPressure(Array.isArray(v) ? v[0] : Number(v))}
                />
                <div className="w-12 text-right text-sm">{(fluidPressure * 100).toFixed(0)}%</div>
              </div>
            </div>
          </div>
        );
      case "eap":
        return (
          <div className="space-y-4">
            <div>
              <Label className="text-sm font-medium mb-2 block">Voltage Intensity</Label>
              <div className="flex items-center gap-4">
                <Slider
                  value={[voltage]}
                  min={0}
                  max={1}
                  step={0.01}
                  onValueChange={(v) => setVoltage(Array.isArray(v) ? v[0] : Number(v))}
                />
                <div className="w-12 text-right text-sm">{(voltage * 100).toFixed(0)}%</div>
              </div>
            </div>
          </div>
        );
      case "hybrid":
        return (
          <div className="space-y-4">
            <div>
              <Label className="text-sm font-medium mb-2 block">Soft vs Rigid Ratio</Label>
              <div className="flex items-center gap-4">
                <Slider
                  value={[softRigidRatio]}
                  min={0}
                  max={1}
                  step={0.01}
                  onValueChange={(v) => setSoftRigidRatio(Array.isArray(v) ? v[0] : Number(v))}
                />
                <div className="w-12 text-right text-sm">{(softRigidRatio * 100).toFixed(0)}%</div>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                {softRigidRatio < 0.3 ? "Rigid Mode" : softRigidRatio > 0.7 ? "Soft Mode" : "Hybrid Mode"}
              </p>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-hero">
      <Navigation />
      <main className="pt-24 container mx-auto px-6 pb-12">
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-2">
            Soft Robot <span className="text-gradient">Types & Lab</span>
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl">
            Choose a soft robot family and explore its actuation, deformation, and grasping behaviour in a single interactive 3D workspace.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* 3D Scene + textual explanation */}
          <div className="lg:col-span-8 space-y-4">
            <div className="h-[720px] rounded-2xl overflow-hidden border border-border/20 bg-card shadow-lg">
              {renderScene()}
            </div>

            {/* How it moves + labeled parts */}
            <Card className="glass-card border-border/30">
              <CardHeader>
                <CardTitle>How this robot moves</CardTitle>
                <CardDescription>
                  {robotDetails[robotType].name}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-muted-foreground leading-relaxed">
                <p>{robotDetails[robotType].overview}</p>
                <p>{robotDetails[robotType].movement}</p>

                <Separator className="my-2" />

                <div>
                  <div className="text-xs font-semibold uppercase tracking-wide mb-2 text-primary">
                    Labeled parts in the 3D view
                  </div>
                  <ul className="space-y-1.5">
                    {robotDetails[robotType].parts.map((part) => (
                      <li key={part.id} className="flex gap-2">
                        <span className="font-medium text-foreground min-w-[110px]">
                          {part.label}
                        </span>
                        <span className="text-muted-foreground">
                          {part.role}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Controls Panel */}
          <aside className="lg:col-span-4 space-y-4">
            <Card className="glass-card border-border/30">
              <CardHeader>
                <CardTitle>Robot Selection</CardTitle>
                <CardDescription>Choose a robot type to explore</CardDescription>
              </CardHeader>
              <CardContent>
                <Select onValueChange={(v) => setRobotType(v as RobotType)} defaultValue="pneumatic">
                  <SelectTrigger>
                    <SelectValue placeholder="Select robot" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pneumatic">Pneumatic Soft Robot</SelectItem>
                    <SelectItem value="cable">Cable-Driven Robot</SelectItem>
                    <SelectItem value="hydraulic">Hydraulic Robot</SelectItem>
                    <SelectItem value="eap">Electroactive Polymer</SelectItem>
                    <SelectItem value="hybrid">Hybrid Soft-Rigid</SelectItem>
                    <SelectItem value="octopus">Octopus-Inspired</SelectItem>
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>

            <Card className="glass-card border-border/30">
              <CardHeader>
                <CardTitle>Playback Controls</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Button onClick={() => setPlaying(true)} variant={playing ? "default" : "outline"} className="flex-1">
                    Play
                  </Button>
                  <Button onClick={() => setPlaying(false)} variant={!playing ? "default" : "outline"} className="flex-1">
                    Pause
                  </Button>
                  <Button variant="ghost" onClick={() => { setResetKey(k => k + 1); setPlaying(true); }}>
                    Reset
                  </Button>
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <Label className="text-sm font-medium">Speed</Label>
                    <span className="text-sm text-muted-foreground">{speed.toFixed(1)}x</span>
                  </div>
                  <Slider
                    value={[speed]}
                    min={0.1}
                    max={3}
                    step={0.1}
                    onValueChange={(v) => setSpeed(Array.isArray(v) ? v[0] : Number(v))}
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card border-border/30">
              <CardHeader>
                <CardTitle>Movement Modes</CardTitle>
                <CardDescription>Control how the robot moves</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    size="sm"
                    variant={movementMode === "idle" ? "default" : "outline"}
                    onClick={() => setMovementMode("idle")}
                  >
                    Idle
                  </Button>
                  <Button
                    size="sm"
                    variant={movementMode === "crawling" ? "default" : "outline"}
                    onClick={() => setMovementMode("crawling")}
                  >
                    Crawling
                  </Button>
                  <Button
                    size="sm"
                    variant={movementMode === "reaching" ? "default" : "outline"}
                    onClick={() => setMovementMode("reaching")}
                  >
                    Reaching
                  </Button>
                  <Button
                    size="sm"
                    variant={movementMode === "wrapping" ? "default" : "outline"}
                    onClick={() => setMovementMode("wrapping")}
                  >
                    Wrapping
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card border-border/30">
              <CardHeader>
                <CardTitle>Actuation Controls</CardTitle>
                <CardDescription>Adjust actuation parameters</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <Label className="text-sm font-medium">Actuation Intensity</Label>
                    <span className="text-sm text-muted-foreground">{(intensity * 100).toFixed(0)}%</span>
                  </div>
                  <Slider
                    value={[intensity]}
                    min={0}
                    max={1}
                    step={0.01}
                    onValueChange={(v) => setIntensity(Array.isArray(v) ? v[0] : Number(v))}
                  />
                </div>

                <Separator />

                {getRobotSpecificControls()}
              </CardContent>
            </Card>

            <Card className="glass-card border-border/30">
              <CardHeader>
                <CardTitle>Directional Control</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <Label className="text-sm font-medium">Bending X</Label>
                    <span className="text-sm text-muted-foreground">{directionalX.toFixed(2)}</span>
                  </div>
                  <Slider
                    value={[directionalX]}
                    min={-1}
                    max={1}
                    step={0.01}
                    onValueChange={(v) => setDirectionalX(Array.isArray(v) ? v[0] : Number(v))}
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <Label className="text-sm font-medium">Bending Y</Label>
                    <span className="text-sm text-muted-foreground">{directionalY.toFixed(2)}</span>
                  </div>
                  <Slider
                    value={[directionalY]}
                    min={-1}
                    max={1}
                    step={0.01}
                    onValueChange={(v) => setDirectionalY(Array.isArray(v) ? v[0] : Number(v))}
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card border-border/30">
              <CardHeader>
                <CardTitle>Grasping</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <Label className="text-sm font-medium">Grasp Force</Label>
                    <span className="text-sm text-muted-foreground">{(graspForce * 100).toFixed(0)}%</span>
                  </div>
                  <Slider
                    value={[graspForce]}
                    min={0}
                    max={1}
                    step={0.01}
                    onValueChange={(v) => setGraspForce(Array.isArray(v) ? v[0] : Number(v))}
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Adjust grasp force to control how strongly the robot grips objects. Higher values create stronger grips.
                </p>
              </CardContent>
            </Card>

            <Card className="glass-card border-border/30">
              <CardHeader>
                <CardTitle>View Options</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-sm font-medium">Internal View</Label>
                    <p className="text-xs text-muted-foreground">Show internal structures</p>
                  </div>
                  <Switch checked={showInternal} onCheckedChange={(v) => setShowInternal(Boolean(v))} />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-sm font-medium">Chassis</Label>
                    <p className="text-xs text-muted-foreground">
                      {showChassis ? "Constrained movement" : "Full freedom"}
                    </p>
                  </div>
                  <Switch checked={showChassis} onCheckedChange={(v) => setShowChassis(Boolean(v))} />
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card border-border/30">
              <CardHeader>
                <CardTitle>Camera Presets</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    size="sm"
                    variant={cameraPreset === "free" ? "default" : "outline"}
                    onClick={() => setCameraPreset("free")}
                  >
                    Orbit
                  </Button>
                  <Button
                    size="sm"
                    variant={cameraPreset === "top" ? "default" : "outline"}
                    onClick={() => setCameraPreset("top")}
                  >
                    Top
                  </Button>
                  <Button
                    size="sm"
                    variant={cameraPreset === "side" ? "default" : "outline"}
                    onClick={() => setCameraPreset("side")}
                  >
                    Side
                  </Button>
                  <Button
                    size="sm"
                    variant={cameraPreset === "close" ? "default" : "outline"}
                    onClick={() => setCameraPreset("close")}
                  >
                    Close
                  </Button>
                  <Button
                    size="sm"
                    variant={cameraPreset === "follow" ? "default" : "outline"}
                    onClick={() => setCameraPreset("follow")}
                    className="col-span-2"
                  >
                    Follow Movement
                  </Button>
                  <Button
                    size="sm"
                    variant={cameraPreset === "cutaway" ? "default" : "outline"}
                    onClick={() => setCameraPreset("cutaway")}
                    className="col-span-2"
                  >
                    Cutaway View
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card border-border/30">
              <CardHeader>
                <CardTitle>Research Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Use the controls above to explore how internal actuation (pressure, cables, fluid, or EAP layers) 
                  produces bending and grasping. Toggle "Internal View" to inspect chambers and cables. Adjust 
                  "Chassis" to see how constrained movement affects stability and precision.
                </p>
              </CardContent>
            </Card>
          </aside>
        </div>
      </main>
    </div>
  );
};

export default Lab;

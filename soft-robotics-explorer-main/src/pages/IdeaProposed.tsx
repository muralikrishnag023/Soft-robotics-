import { motion } from "framer-motion";
import { useState } from "react";
import Navigation from "@/components/layout/Navigation";
import CustomModelViewer from "@/components/3d/CustomModelViewer";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const IdeaProposed = () => {
  // Your 3D model file path (served from public/)
  const CUSTOM_MODEL_PATH = "/models/octopus.glb";
  
  const [customModelScale, setCustomModelScale] = useState(1);
  const [customModelPosition, setCustomModelPosition] = useState<[number, number, number]>([0, 0, 0]);
  const [autoRotate, setAutoRotate] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-hero">
      <Navigation />

      {/* Hero Section */}
      <section className="pt-32 pb-16 px-6">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl mx-auto text-center"
          >
            <span className="inline-block px-4 py-2 rounded-full bg-secondary/10 border border-secondary/20 text-secondary text-sm font-medium mb-6">
              Proposed Design
            </span>
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              <span className="text-gradient">Idea Proposed</span>
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Explore our proposed design through an interactive 3D model.
            </p>
          </motion.div>
        </div>
      </section>

      {/* 3D Model Section */}
      <section className="py-16 px-6">
        <div className="container mx-auto">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* 3D Model Display */}
            <div className="lg:col-span-2">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8 }}
                className="glass-card rounded-3xl p-6 relative overflow-hidden h-[600px]"
              >
                <div className="absolute inset-0 bg-gradient-glow opacity-30" />
                <div className="relative z-10 h-full">
                  <CustomModelViewer
                    modelPath={CUSTOM_MODEL_PATH}
                    scale={customModelScale}
                    position={customModelPosition}
                    autoRotate={autoRotate}
                    autoRotateSpeed={1}
                    cameraPosition={[0, 0, 5]}
                  />
                </div>
              </motion.div>
            </div>

            {/* Controls Panel */}
            <div className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
              >
                <Card className="glass-card border-border/30">
                  <CardHeader>
                    <CardTitle>Model Controls</CardTitle>
                    <CardDescription>
                      Adjust the 3D model visualization settings
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Model Controls */}
                    <div className="space-y-2">
                      <Label htmlFor="scale">
                        Scale: {customModelScale.toFixed(2)}x
                      </Label>
                      <Slider
                        id="scale"
                        min={0.1}
                        max={5}
                        step={0.1}
                        value={[customModelScale]}
                        onValueChange={([value]) => setCustomModelScale(value)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <Label htmlFor="autoRotate">Auto Rotate</Label>
                      <Switch
                        id="autoRotate"
                        checked={autoRotate}
                        onCheckedChange={setAutoRotate}
                      />
                    </div>

                    <div className="pt-4 border-t text-sm text-muted-foreground">
                      <p className="mb-2"><strong>Controls:</strong></p>
                      <ul className="space-y-1 list-disc list-inside">
                        <li>Left-click + drag: Rotate</li>
                        <li>Right-click + drag: Pan</li>
                        <li>Scroll: Zoom</li>
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Description Section */}
      <section className="py-16 px-6">
        <div className="container mx-auto max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="glass-card rounded-3xl p-8"
          >
            <h2 className="text-3xl font-bold mb-6">
              About This Design
            </h2>
            <div className="space-y-4 text-muted-foreground leading-relaxed">
              <p>
                This 3D model represents our proposed design concept. Explore the interactive model above 
                to examine the details, structure, and features of our innovative solution.
              </p>
              <p>
                Use the controls on the right to adjust the model scale and enable auto-rotation. 
                You can interact with the model directly using your mouse to rotate, zoom, and pan for 
                a closer look at all aspects of the design.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-border/30">
        <div className="container mx-auto text-center text-sm text-muted-foreground">
          <p>Soft Robotics Educational Platform • Explore the Future of Flexible Machines</p>
        </div>
      </footer>
    </div>
  );
};

export default IdeaProposed;


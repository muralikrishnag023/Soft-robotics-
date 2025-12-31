import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Layers, Layers2, RotateCcw, ZoomIn, Tag, Tags } from "lucide-react";

interface RobotControlsProps {
  exploded: boolean;
  setExploded: (value: boolean) => void;
  showLabels: boolean;
  setShowLabels: (value: boolean) => void;
  onReset: () => void;
  partsList: { id: string; name: string }[];
  highlightPart: string | null;
  setHighlightPart: (value: string | null) => void;
}

const RobotControls = ({
  exploded,
  setExploded,
  showLabels,
  setShowLabels,
  onReset,
  partsList,
  highlightPart,
  setHighlightPart,
}: RobotControlsProps) => {
  return (
    <div className="space-y-4">
      {/* Main Controls */}
      <div className="flex flex-wrap gap-2">
        <Button
          variant={exploded ? "default" : "outline"}
          size="sm"
          onClick={() => setExploded(!exploded)}
          className="gap-2"
        >
          {exploded ? <Layers className="w-4 h-4" /> : <Layers2 className="w-4 h-4" />}
          {exploded ? "Assembled View" : "Exploded View"}
        </Button>

        <Button
          variant={showLabels ? "default" : "outline"}
          size="sm"
          onClick={() => setShowLabels(!showLabels)}
          className="gap-2"
        >
          {showLabels ? <Tag className="w-4 h-4" /> : <Tags className="w-4 h-4" />}
          {showLabels ? "Hide Labels" : "Show Labels"}
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={onReset}
          className="gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          Reset View
        </Button>
      </div>

      {/* Parts List */}
      <div className="glass-card rounded-xl p-4">
        <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <ZoomIn className="w-4 h-4 text-primary" />
          Internal Components
        </h4>
        <p className="text-xs text-muted-foreground mb-3">
          Click to highlight • Hover in 3D view for details
        </p>
        <div className="flex flex-wrap gap-2">
          {partsList.map((part) => (
            <motion.button
              key={part.id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setHighlightPart(highlightPart === part.id ? null : part.id)}
              className={`
                px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200
                ${highlightPart === part.id 
                  ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/30' 
                  : 'bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground'
                }
              `}
            >
              {part.name}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Instructions */}
      <div className="text-xs text-muted-foreground space-y-1">
        <p>🖱️ <span className="text-foreground/80">Drag</span> to rotate the model</p>
        <p>🔍 <span className="text-foreground/80">Scroll</span> to zoom in/out</p>
        <p>👆 <span className="text-foreground/80">Hover</span> over parts for details</p>
        <p>💡 <span className="text-foreground/80">Explode</span> to see internal components</p>
      </div>
    </div>
  );
};

export default RobotControls;

import React from 'react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

interface SpawnControlsProps {
  onSpawnBox: () => void;
  onSpawnSphere: () => void;
  onSpawnCylinder?: () => void;
  onSpawnIrregular?: () => void;
  clearAll: () => void;
  grabNearby: () => void;
  isGrabbing?: boolean;
  toggleGrab?: () => void;
}

const SpawnControls: React.FC<SpawnControlsProps> = ({ 
  onSpawnBox, 
  onSpawnSphere, 
  onSpawnCylinder,
  onSpawnIrregular,
  clearAll, 
  grabNearby 
}) => {
  return (
    <div className="absolute top-4 left-4 z-30 flex flex-col gap-2 glass-card rounded-lg p-3 border border-border/30">
      <div className="text-xs font-semibold mb-2 text-muted-foreground uppercase tracking-wide">Spawn Objects</div>
      <div className="grid grid-cols-2 gap-2">
        <Button
          size="sm"
          variant="outline"
          className="text-xs"
          onClick={onSpawnBox}
        >
          Cube
        </Button>
        <Button
          size="sm"
          variant="outline"
          className="text-xs"
          onClick={onSpawnSphere}
        >
          Sphere
        </Button>
        {onSpawnCylinder && (
          <Button
            size="sm"
            variant="outline"
            className="text-xs"
            onClick={onSpawnCylinder}
          >
            Cylinder
          </Button>
        )}
        {onSpawnIrregular && (
          <Button
            size="sm"
            variant="outline"
            className="text-xs"
            onClick={onSpawnIrregular}
          >
            Irregular
          </Button>
        )}
      </div>
      <Separator className="my-2" />
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="outline"
          className="text-xs"
          onClick={grabNearby}
        >
          Grab Nearby
        </Button>
        <Button
          size="sm"
          variant={isGrabbing ? 'destructive' : 'outline'}
          className="text-xs"
          onClick={toggleGrab}
        >
          {isGrabbing ? 'Release' : 'Grab'}
        </Button>
      </div>
      <Button
        size="sm"
        variant="destructive"
        className="text-xs"
        onClick={clearAll}
      >
        Clear All
      </Button>
    </div>
  );
};

export default SpawnControls;

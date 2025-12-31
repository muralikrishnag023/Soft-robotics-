import React from 'react';

interface LabControlsProps {
  play: boolean;
  onPlayToggle: () => void;
  speed: number;
  onSpeed: (v: number) => void;
  actuation: number;
  onActuation: (v: number) => void;
  showInternal: boolean;
  onToggleInternal: () => void;
}

const LabControls: React.FC<LabControlsProps> = ({ play, onPlayToggle, speed, onSpeed, actuation, onActuation, showInternal, onToggleInternal }) => {
  return (
    <div className="absolute right-4 top-4 z-40 w-72 p-4 bg-white/90 rounded-lg shadow">
      <div className="flex items-center justify-between mb-2">
        <button onClick={onPlayToggle} className="px-3 py-1 rounded bg-primary text-white">{play ? 'Pause' : 'Play'}</button>
        <button onClick={() => { onSpeed(Math.max(0.1, speed - 0.25)); }} className="px-2 py-1 border rounded">-</button>
        <div className="px-2">Speed: {speed.toFixed(2)}</div>
        <button onClick={() => { onSpeed(speed + 0.25); }} className="px-2 py-1 border rounded">+</button>
      </div>

      <div className="mb-2">
        <label className="block text-sm">Actuation</label>
        <input type="range" min={0} max={1} step={0.01} value={actuation} onChange={(e) => onActuation(Number(e.target.value))} className="w-full" />
      </div>

      <div className="mb-2">
        <label className="block text-sm">Internal Anatomy</label>
        <button onClick={onToggleInternal} className="mt-1 px-3 py-1 border rounded">{showInternal ? 'Hide' : 'Show'}</button>
      </div>

      <div className="text-xs text-muted-foreground">Controls: drag the model, use camera presets, toggle internal view for cutaway anatomy. Double-click demo objects to remove.</div>
    </div>
  );
};

export default LabControls;

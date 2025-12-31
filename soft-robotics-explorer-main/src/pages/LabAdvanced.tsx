import React, { useState } from 'react';
import SoftRobotLab from '../components/3d/SoftRobotLab';

const LabAdvanced: React.FC = () => {
  const [robotType, setRobotType] = useState<'pneumatic' | 'cable' | 'hydraulic' | 'electroactive' | 'hybrid'>('pneumatic');

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Soft Robotics Interactive Lab (Advanced)</h1>
      <div className="flex gap-4">
        <div className="w-3/4">
          <SoftRobotLab robotType={robotType} />
        </div>
        <aside className="w-1/4">
          <div className="space-y-2">
            <label className="font-medium">Robot Type</label>
            <select value={robotType} onChange={(e) => setRobotType(e.target.value as any)} className="w-full p-2 border rounded">
              <option value="pneumatic">Pneumatic</option>
              <option value="cable">Cable-driven</option>
              <option value="hydraulic">Hydraulic</option>
              <option value="electroactive">EAP</option>
              <option value="hybrid">Hybrid</option>
            </select>
            <div className="text-sm text-muted-foreground mt-4">This lab demonstrates internal-actuation-driven deformation. Start with the Pneumatic demo for a research-ready example.</div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default LabAdvanced;

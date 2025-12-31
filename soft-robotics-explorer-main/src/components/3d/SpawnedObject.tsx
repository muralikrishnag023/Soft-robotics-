import React, { useRef, useState, useEffect } from 'react';
import { useBox } from '@react-three/cannon';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

type SpawnedObjectProps = {
  id: number;
  type: 'box' | 'sphere' | 'cylinder' | 'irregular';
  position?: [number, number, number];
  remove: (id: number) => void;
  grasped?: boolean;
  gripPos?: [number, number, number];
  gripOffset?: [number, number, number];
  onUpdatePosition?: (id: number, pos: [number, number, number]) => void;
};

const SpawnedObject: React.FC<SpawnedObjectProps> = ({
  id,
  type,
  position = [0, 2, 0],
  remove,
  grasped = false,
  gripPos,
  onUpdatePosition,
}) => {
  const { camera, raycaster, gl } = useThree();
  const [isDragging, setIsDragging] = useState(false);
  const [nearGrip, setNearGrip] = useState(false);

  const target = useRef<[number, number, number]>(position);

  /* ---------------- PHYSICS BODY ---------------- */
  // Use useBox for all types to avoid conditional hook calls
  // Configure args based on type
  const getPhysicsArgs = (): [number, number, number] => {
    switch (type) {
      case 'box':
        return [0.6, 0.6, 0.6];
      case 'cylinder':
        return [0.4, 0.8, 0.4]; // Approximate cylinder with box
      case 'sphere':
      case 'irregular':
      default:
        return [0.4, 0.4, 0.4]; // Approximate sphere/irregular with box
    }
  };

  const [api, ref] = useBox(() => ({
    mass: 1,
    position,
    args: getPhysicsArgs(),
  }));
  
  useEffect(() => {
    if (!onUpdatePosition || !api?.position) return;
    const unsub = api.position.subscribe((p: [number, number, number]) => {
      onUpdatePosition(id, p);
    });
    return unsub;
  }, [api, id, onUpdatePosition]);

  /* ---------------- FRAME UPDATE ---------------- */

  useFrame(() => {
    if (!api?.position) return;
    if (isDragging) {
      api.position.set(...target.current);
      api.velocity?.set(0, 0, 0);
    }

    if (grasped && gripPos) {
      const offset = gripOffset || [0, 0, 0];
      api.position.set(gripPos[0] + offset[0], gripPos[1] + offset[1], gripPos[2] + offset[2]);
      api.velocity?.set(0, 0, 0);
    }
  });

  /* ---------------- POINTER INTERSECTION ---------------- */

  const intersectPlane = (clientX: number, clientY: number, z = 0) => {
    const rect = gl.domElement.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 2 - 1;
    const y = -((clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera({ x, y }, camera);
    const { origin, direction } = raycaster.ray;

    const t = (z - origin.z) / direction.z;
    return [
      origin.x + direction.x * t,
      origin.y + direction.y * t,
      z,
    ] as [number, number, number];
  };

  /* ---------------- EVENTS ---------------- */

  const onPointerDown = (e: any) => {
    e.stopPropagation();
    setIsDragging(true);

    target.current = e.point
      ? [e.point.x, e.point.y + 0.2, e.point.z]
      : intersectPlane(e.clientX, e.clientY, 0);
  };

  const onPointerMove = (e: any) => {
    if (!isDragging) return;

    target.current = e.point
      ? [e.point.x, e.point.y + 0.2, e.point.z]
      : intersectPlane(e.clientX, e.clientY, 0);
  };

  const onPointerUp = (e: any) => {
    e.stopPropagation();
    setIsDragging(false);
  };

  const onDoubleClick = (e: any) => {
    e.stopPropagation();
    remove(id);
  };

  /* ---------------- GRIP PROXIMITY ---------------- */

  useEffect(() => {
    if (!gripPos || !api?.position) return;

    const unsub = api.position.subscribe((p) => {
      const dx = p[0] - gripPos[0];
      const dy = p[1] - gripPos[1];
      const dz = p[2] - gripPos[2];
      setNearGrip(Math.sqrt(dx * dx + dy * dy + dz * dz) < 0.9);
    });

    return unsub;
  }, [api, gripPos]);

  /* ---------------- RENDER ---------------- */

  return (
    <mesh
      ref={ref}
      castShadow
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onDoubleClick={onDoubleClick}
    >
      {type === 'box' && <boxGeometry args={[0.6, 0.6, 0.6]} />}
      {type === 'sphere' && <sphereGeometry args={[0.4, 24, 24]} />}
      {type === 'cylinder' && <cylinderGeometry args={[0.4, 0.4, 0.8, 32]} />}
      {type === 'irregular' && <octahedronGeometry args={[0.4, 0]} />}

      <meshStandardMaterial
        color={
          isDragging
            ? '#f97316'
            : nearGrip
            ? '#facc15'
            : type === 'box'
            ? '#60a5fa'
            : type === 'cylinder'
            ? '#34d399'
            : type === 'irregular'
            ? '#a78bfa'
            : '#34d399'
        }
      />

      {grasped && (
        <mesh>
          {type === 'box' && <boxGeometry args={[0.75, 0.75, 0.75]} />}
          {type === 'sphere' && <sphereGeometry args={[0.55, 24, 24]} />}
          {type === 'cylinder' && <cylinderGeometry args={[0.5, 0.5, 1.0, 32]} />}
          {type === 'irregular' && <octahedronGeometry args={[0.55, 0]} />}
          <meshStandardMaterial transparent opacity={0.12} color="#f97316" />
        </mesh>
      )}
    </mesh>
  );
};

export default SpawnedObject;

import { RoundedBox } from '@react-three/drei';
import { useSpring, a } from '@react-spring/three';

interface ChairMeshProps {
  position: [number, number, number];
  isOccupied: boolean;
}

export function ChairMesh({ position, isOccupied }: ChairMeshProps) {
  // Animate color based on state
  const { color, scale } = useSpring({
    color: isOccupied ? '#1e293b' : '#cbd5e1', // darker when occupied
    scale: isOccupied ? 0.95 : 1,
    config: { mass: 1, tension: 200, friction: 20 }
  });

  return (
    // @ts-ignore
    <a.group position={position} scale={scale as any}>
      {/* Base / Asiento */}
      <RoundedBox args={[1.2, 0.4, 1.2]} position={[0, 0.2, 0]} radius={0.1} smoothness={4} castShadow receiveShadow>
        {/* @ts-ignore */}
        <a.meshPhysicalMaterial color={color} roughness={0.7} metalness={0.2} />
      </RoundedBox>
      
      {/* Espaldar */}
      <RoundedBox args={[1.2, 1, 0.2]} position={[0, 0.9, -0.5]} radius={0.05} smoothness={4} castShadow receiveShadow>
        {/* @ts-ignore */ }
        <a.meshPhysicalMaterial color={color} roughness={0.7} metalness={0.2} />
      </RoundedBox>

      {/* Base metálica (pata central) */}
      <mesh position={[0, -0.2, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.4, 0.4, 16]} />
        <meshPhysicalMaterial color="#94a3b8" metalness={0.8} roughness={0.2} />
      </mesh>
    </a.group>
  );
}

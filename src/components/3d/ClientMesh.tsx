import { useSpring, a } from '@react-spring/three';
import { Html } from '@react-three/drei';
import type { Client } from '../../store/useSimulationStore';

interface ClientMeshProps {
  client: Client;
  targetPosition: [number, number, number];
  color: string;
  label: string;
}

export function ClientMesh({ targetPosition, color, label }: ClientMeshProps) {
  // Animación de posición y escala para cuando aparece o se mueve
  const { position, scale } = useSpring({
    to: { position: targetPosition, scale: [1, 1, 1] },
    from: { position: [targetPosition[0], targetPosition[1], -10], scale: [0, 0, 0] },
    config: { mass: 1, tension: 170, friction: 20 }
  });

  return (
    // @ts-ignore - Spring component
    <a.mesh position={position} scale={scale as any} castShadow>
      <sphereGeometry args={[0.4, 32, 32]} />
      <meshPhysicalMaterial 
        color={color} 
        roughness={0.2} 
        metalness={0.1}
        clearcoat={1}
        clearcoatRoughness={0.1}
      />
      
      <Html position={[0, 0.6, 0]} center sprite zIndexRange={[100, 0]}>
        <div className="bg-slate-900/80 backdrop-blur-sm border border-slate-700/50 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-lg pointer-events-none select-none whitespace-nowrap">
          {label}
        </div>
      </Html>
    </a.mesh>
  );
}

import { RoundedBox, MeshReflectorMaterial } from '@react-three/drei';
import { useSimulationStore } from '../../store/useSimulationStore';

export function Room() {
  const chairsCount = useSimulationStore((state) => state.chairsCount);
  const spacing = 4;
  const totalWidth = (chairsCount - 1) * spacing + 10;

  return (
    <group>
      {/* Floor with reflection */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[100, 100]} />
        <MeshReflectorMaterial
          blur={[300, 100]}
          resolution={2048}
          mixBlur={1}
          mixStrength={40}
          roughness={1}
          depthScale={1.2}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#1e293b"
          metalness={0.5}
          mirror={1}
        />
      </mesh>

      {/* Back Wall */}
      <mesh position={[0, 5, -8]} receiveShadow>
        <boxGeometry args={[totalWidth + 10, 10, 0.5]} />
        <meshPhysicalMaterial color="#334155" roughness={0.8} />
      </mesh>

      {/* Left Wall */}
      <mesh position={[-(totalWidth / 2 + 5), 5, -3]} receiveShadow>
        <boxGeometry args={[0.5, 10, 10]} />
        <meshPhysicalMaterial color="#1e293b" roughness={0.8} />
      </mesh>

      {/* Right Wall */}
      <mesh position={[(totalWidth / 2 + 5), 5, -3]} receiveShadow>
        <boxGeometry args={[0.5, 10, 10]} />
        <meshPhysicalMaterial color="#1e293b" roughness={0.8} />
      </mesh>

      {/* Mirrors & Station Desks */}
      {Array.from({ length: chairsCount }).map((_, i) => {
        const offset = ((chairsCount - 1) * spacing) / 2;
        const x = i * spacing - offset;
        
        return (
          <group key={`station-${i}`} position={[x, 0, -7.5]}>
            {/* Mirror Frame */}
            <mesh position={[0, 2.5, -0.2]}>
              <boxGeometry args={[2.2, 3.2, 0.1]} />
              <meshPhysicalMaterial color="#94a3b8" metalness={0.8} roughness={0.2} />
            </mesh>
            
            {/* Mirror Surface */}
            <mesh position={[0, 2.5, -0.14]}>
              <planeGeometry args={[2, 3]} />
              <meshPhysicalMaterial color="#e2e8f0" metalness={1} roughness={0} />
            </mesh>

            {/* Station Desk */}
            <RoundedBox args={[3, 0.8, 1]} position={[0, 0.4, 0.5]} radius={0.05}>
              <meshPhysicalMaterial color="#0f172a" roughness={0.3} metalness={0.1} />
            </RoundedBox>
            
            {/* Table Top (Wood) */}
            <RoundedBox args={[3.2, 0.1, 1.2]} position={[0, 0.85, 0.5]} radius={0.02}>
              <meshPhysicalMaterial color="#78350f" roughness={0.4} />
            </RoundedBox>
          </group>
        );
      })}

      {/* Waiting Area Bench (Left side) */}
      <group position={[- (totalWidth / 2 + 3.5), 0, 0]} rotation={[0, Math.PI / 2, 0]}>
         {/* Bench Base */}
         <RoundedBox args={[8, 0.5, 1.5]} position={[0, 0.25, 0]} radius={0.1}>
            <meshPhysicalMaterial color="#1e293b" roughness={0.7} />
         </RoundedBox>
         {/* Bench Seat */}
         <RoundedBox args={[8.2, 0.2, 1.6]} position={[0, 0.6, 0]} radius={0.05}>
            <meshPhysicalMaterial color="#475569" roughness={0.4} />
         </RoundedBox>
      </group>
    </group>
  );
}

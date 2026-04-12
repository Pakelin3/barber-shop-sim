import { RoundedBox } from '@react-three/drei';

export function BarDeskMesh() {
  return (
    <group position={[3, 0, -5]} rotation={[0, -Math.PI / 6, 0]}>
      {/* Base pilar izquierdo */}
      <RoundedBox args={[0.8, 1, 0.8]} position={[-1.5, 0.5, 0]} radius={0.05} castShadow receiveShadow>
        <meshPhysicalMaterial color="#334155" roughness={0.6} />
      </RoundedBox>

      {/* Base pilar derecho */}
      <RoundedBox args={[0.8, 1, 0.8]} position={[1.5, 0.5, 0]} radius={0.05} castShadow receiveShadow>
        <meshPhysicalMaterial color="#334155" roughness={0.6} />
      </RoundedBox>

      {/* Mostrador (Top wood-like finish) */}
      <RoundedBox args={[4, 0.2, 1.2]} position={[0, 1.1, 0]} radius={0.05} castShadow receiveShadow>
        <meshPhysicalMaterial color="#8b5a2b" roughness={0.4} clearcoat={0.3} metalness={0.1} />
      </RoundedBox>

      {/* Panel Frontal / Detalles */}
      <mesh position={[0, 0.5, 0.45]} castShadow receiveShadow>
        <boxGeometry args={[3, 0.8, 0.1]} />
        <meshPhysicalMaterial color="#1e293b" metalness={0.5} roughness={0.4} />
      </mesh>
    </group>
  );
}

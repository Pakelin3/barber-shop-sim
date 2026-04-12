import { OrthographicCamera } from '@react-three/drei';
import { useSimulationStore } from '../../store/useSimulationStore';
import { SimulationEngine } from './SimulationEngine';

export function Scene() {
  const chairsCount = useSimulationStore((state) => state.chairsCount);
  const isRunning = useSimulationStore((state) => state.isRunning);
  const clients = useSimulationStore((state) => state.clients);

  const spacing = 2; 

  const chairs = Array.from({ length: chairsCount }).map((_, i) => {
    const offset = ((chairsCount - 1) * spacing) / 2;
    const x = i * spacing - offset;
    return (
      <mesh key={`chair-${i}`} position={[x, 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.2, 1, 1.2]} />
        <meshStandardMaterial color={isRunning ? '#334155' : '#94a3b8'} />
      </mesh>
    );
  });

  const waitingClients = clients.filter(c => c.status === 'waiting');
  const queueStartX = 0; 
  
  const clientRender = clients.map((client) => {
    if (client.status === 'waiting') {
      const waitPos = waitingClients.findIndex(c => c.id === client.id);
      return (
        <mesh key={client.id} position={[queueStartX + waitPos * 1.5, 0.5, 3]} castShadow>
          <sphereGeometry args={[0.5, 16, 16]} />
          <meshStandardMaterial color="#3b82f6" /> 
        </mesh>
      );
    } else if (client.status === 'served' && client.chairIndex !== undefined) {
      const offset = ((chairsCount - 1) * spacing) / 2;
      const x = client.chairIndex * spacing - offset;
      return (
        <mesh key={client.id} position={[x, 1.5, 0]} castShadow>
          <cylinderGeometry args={[0.4, 0.4, 1, 16]} />
          <meshStandardMaterial color="#f59e0b" />
        </mesh>
      );
    }
    return null;
  });

  return (
    <>
      <SimulationEngine />

      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 10, 5]} intensity={1} castShadow />

      <OrthographicCamera 
        makeDefault 
        position={[0, 10, 0]} 
        rotation={[-Math.PI / 2, 0, 0]} 
        zoom={50}
      />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#f1f5f9" />
      </mesh>

      {chairs}
      {clientRender}
    </>
  );
}

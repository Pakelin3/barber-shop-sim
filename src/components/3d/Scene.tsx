import { OrbitControls, Environment, ContactShadows, PerspectiveCamera } from '@react-three/drei';
import { useSimulationStore } from '../../store/useSimulationStore';
import { SimulationEngine } from './SimulationEngine';
import { ChairMesh } from './ChairMesh';
import { ClientMesh } from './ClientMesh';

export function Scene() {
  const chairsCount = useSimulationStore((state) => state.chairsCount);
  const clients = useSimulationStore((state) => state.clients);

  const spacing = 2; 

  const chairs = Array.from({ length: chairsCount }).map((_, i) => {
    const offset = ((chairsCount - 1) * spacing) / 2;
    const x = i * spacing - offset;
    
    // Comprobar si hay algún cliente usando esta silla para pasar la propiedad isOccupied a la silla
    const isOccupied = clients.some(c => c.status === 'served' && c.chairIndex === i);
    
    return (
      <ChairMesh key={`chair-${i}`} position={[x, 0, 0]} isOccupied={isOccupied} />
    );
  });

  const waitingClients = clients.filter(c => c.status === 'waiting');
  
  // Posición inicial de la cola (podemos ajustar X y Z)
  const queueStartX = -((chairsCount - 1) * spacing) / 2; 
  const queueZ = 3.5;

  const clientRender = clients.map((client) => {
    let targetPos: [number, number, number] = [0, 0, -10];
    let color = "#3b82f6";
    let label = "Waiting...";

    if (client.status === 'waiting') {
      const waitPos = waitingClients.findIndex(c => c.id === client.id);
      // Fila horizontal hacia la derecha a partir de queueStartX
      targetPos = [queueStartX + waitPos * 1.5, 0.4, queueZ];
      color = "#3b82f6"; // Blue
      label = `W-${waitPos + 1}`;
    } else if (client.status === 'served' && client.chairIndex !== undefined) {
      const offset = ((chairsCount - 1) * spacing) / 2;
      const x = client.chairIndex * spacing - offset;
      targetPos = [x, 0.8, -0.2]; // Posición en la silla
      color = "#f59e0b"; // Orange/Amber
      label = "Serving";
    }

    return (
      <ClientMesh 
        key={client.id} 
        client={client} 
        targetPosition={targetPos} 
        color={color}
        label={label}
      />
    );
  });

  return (
    <>
      <SimulationEngine />

      <PerspectiveCamera makeDefault position={[0, 6, 8]} fov={45} />
      <OrbitControls 
        minPolarAngle={0} 
        maxPolarAngle={Math.PI / 2.1} 
        minDistance={3} 
        maxDistance={20}
        target={[0, 0, 1]}
      />

      <Environment preset="city" />
      <ambientLight intensity={0.4} />
      <directionalLight 
        position={[5, 10, 5]} 
        intensity={1.5} 
        castShadow 
        shadow-mapSize={[1024, 1024]}
      />

      {/* Sombra realista interactiva */}
      <ContactShadows position={[0, -0.01, 0]} opacity={0.6} scale={20} blur={2} far={4} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[50, 50]} />
        <meshPhysicalMaterial color="#f8fafc" roughness={0.1} metalness={0.05} />
      </mesh>

      {chairs}
      {clientRender}
    </>
  );
}

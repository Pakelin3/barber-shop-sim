import { OrbitControls, Environment, ContactShadows, PerspectiveCamera } from '@react-three/drei';
import { useSimulationStore } from '../../store/useSimulationStore';
import { SimulationEngine } from './SimulationEngine';
import { ChairMesh } from './ChairMesh';
import { ClientMesh } from './ClientMesh';
import { BarDeskMesh } from './BarDeskMesh';
import { Room } from './Room';

export function Scene() {
  const chairsCount = useSimulationStore((state) => state.chairsCount);
  const clients = useSimulationStore((state) => state.clients);

  const spacing = 4;
  const chairRotationInRadians = Math.PI;

  const chairs = Array.from({ length: chairsCount }).map((_, i) => {
    const offset = ((chairsCount - 1) * spacing) / 2;
    const x = i * spacing - offset;

    const isOccupied = clients.some(c => c.status === 'served' && c.chairIndex === i);

    return (
      <group key={`chair-${i}`} position={[x, 0, -5]} rotation={[0, chairRotationInRadians, 0]}>
        <ChairMesh position={[0, 0.4, 0]} isOccupied={isOccupied} />
      </group>
    );
  });

  const waitingClients = clients.filter(c => c.status === 'waiting');


  const clientRender = clients.map((client) => {
    let targetPos: [number, number, number] = [0, 0, -10];
    let color = "#3b82f6";
    let label = "Waiting...";

    if (client.status === 'waiting') {
      const waitPos = waitingClients.findIndex(c => c.id === client.id);

      const totalWidth = (chairsCount - 1) * spacing + 10;
      const benchX = - (totalWidth / 2 + 3);

      // Distribute along the bench (z from -3 to 3)
      const maxOnBench = 6;
      if (waitPos < maxOnBench) {
        targetPos = [benchX, 1.1, -3 + waitPos * 1.2];
      } else {
        // Overflow: second row or standing
        const overflowPos = waitPos - maxOnBench;
        targetPos = [benchX + 1.5, 0.4, -3 + (overflowPos % maxOnBench) * 1.2];
      }

      color = "#3b82f6";
      label = `En espera...`;
    } else if (client.status === 'served' && client.chairIndex !== undefined) {
      const offset = ((chairsCount - 1) * spacing) / 2;
      const x = client.chairIndex * spacing - offset;
      targetPos = [x, 1.2, -5];
      color = "#f59e0b";
      label = "Atendiendo";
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

      <PerspectiveCamera makeDefault position={[0, 10, 15]} fov={50} />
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


      <BarDeskMesh />
      <Room />
      {chairs}
      {clientRender}
    </>
  );
}

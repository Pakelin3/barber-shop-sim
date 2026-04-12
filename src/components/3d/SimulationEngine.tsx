import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { useSimulationStore } from '../../store/useSimulationStore';

export function SimulationEngine() {
  const isRunning = useSimulationStore((state) => state.isRunning);
  const lambda = useSimulationStore((state) => state.lambda);
  const mu = useSimulationStore((state) => state.mu);
  const clients = useSimulationStore((state) => state.clients);
  const addClient = useSimulationStore((state) => state.addClient);
  const removeClient = useSimulationStore((state) => state.removeClient);
  const incrementTime = useSimulationStore((state) => state.incrementTime);
  const setClientServiceStart = useSimulationStore((state) => state.setClientServiceStart);
  
  const timeToNextArrival = useRef<number>(0);
  const serviceTimes = useRef<Record<string, number>>({});

  useFrame((_, delta) => {
    if (!isRunning) return;
    
    // Scale: 1 real second = 1 simulation minute
    incrementTime(delta);

    timeToNextArrival.current -= delta;
    if (timeToNextArrival.current <= 0) {
      const u = Math.random() || 0.0001;
      const nextInterArrival = -Math.log(u) / lambda;
      
      addClient(nextInterArrival);
      timeToNextArrival.current = nextInterArrival;
    }
    
    clients.forEach(client => {
      if (client.status === 'served' && client.chairIndex !== undefined) {
        if (serviceTimes.current[client.id] === undefined) {
          const u = Math.random() || 0.0001;
          const sTime = -Math.log(u) / mu;
          serviceTimes.current[client.id] = sTime;
          setClientServiceStart(client.id, sTime);
        } else {
          serviceTimes.current[client.id] -= delta;
          if (serviceTimes.current[client.id] <= 0) {
            delete serviceTimes.current[client.id];
            removeClient(client.id);
          }
        }
      }
    });
  });

  return null;
}

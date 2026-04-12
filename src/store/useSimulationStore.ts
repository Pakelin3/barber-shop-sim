import { create } from 'zustand';

export type ClientStatus = 'waiting' | 'served' | 'departed';

export interface ClientLog {
  id: string;
  interArrivalTime: number;
  serviceTime: number;
  timeInQueue: number;
  totalTimeInSystem: number;
}

export interface Client {
  id: string;
  status: ClientStatus;
  chairIndex?: number;
  
  arrivalTime: number;
  serviceStartTime?: number;
  generatedInterArrival: number;
  generatedServiceTime?: number;
}

interface SimulationState {
  isRunning: boolean;
  chairsCount: number;
  hasQueueLimit: boolean;
  queueLimit: number;
  lambda: number;
  mu: number;
  
  clients: Client[];
  
  elapsedTime: number; 
  logs: ClientLog[];
  showReport: boolean;
  totalLost: number;
  
  setIsRunning: (isRunning: boolean) => void;
  setChairsCount: (count: number) => void;
  setHasQueueLimit: (hasLimit: boolean) => void;
  setQueueLimit: (limit: number) => void;
  setLambda: (lambda: number) => void;
  setMu: (mu: number) => void;
  toggleSimulation: () => void;
  clearSimulation: () => void;
  setShowReport: (show: boolean) => void;
  
  incrementTime: (delta: number) => void;
  addClient: (interArrival: number) => void;
  setClientServiceStart: (clientId: string, serviceTime: number) => void;
  removeClient: (clientId: string) => void;
  processQueue: () => void;
}

export const useSimulationStore = create<SimulationState>((set, get) => ({
  isRunning: false,
  chairsCount: 1,
  hasQueueLimit: false,
  queueLimit: 5,
  lambda: 2,
  mu: 3,
  
  clients: [],
  elapsedTime: 0,
  logs: [],
  showReport: false,
  totalLost: 0,

  setIsRunning: (isRunning) => set({ isRunning }),
  
  setChairsCount: (chairsCount) => {
    set({ chairsCount });
    if(!get().isRunning) get().clearSimulation();
  },
  
  setHasQueueLimit: (hasQueueLimit) => set({ hasQueueLimit }),
  setQueueLimit: (queueLimit) => set({ queueLimit }),
  setLambda: (lambda) => set({ lambda }),
  setMu: (mu) => set({ mu }),
  
  setShowReport: (show) => set({ showReport: show }),

  toggleSimulation: () => set((state) => {
    const nextState = !state.isRunning;
    if (!nextState) {
      const hasData = state.logs.length > 0 || state.clients.length > 0;
      return { isRunning: nextState, showReport: hasData };
    } else {
      if (state.logs.length === 0 && state.clients.length === 0) {
        return { isRunning: nextState, elapsedTime: 0, totalLost: 0, logs: [] };
      }
      return { isRunning: nextState, showReport: false };
    }
  }),
  
  clearSimulation: () => set({ clients: [], logs: [], elapsedTime: 0, totalLost: 0, showReport: false }),

  incrementTime: (delta) => set((state) => ({ elapsedTime: state.elapsedTime + delta })),

  addClient: (interArrival: number) => {
    const state = get();
    const waitingCount = state.clients.filter(c => c.status === 'waiting').length;
    
    if (state.hasQueueLimit && waitingCount >= state.queueLimit) {
      set({ totalLost: state.totalLost + 1 });
      return; 
    }
    
    const newClient: Client = {
      id: Math.random().toString(36).substr(2, 9),
      status: 'waiting',
      arrivalTime: state.elapsedTime,
      generatedInterArrival: interArrival,
    };
    
    set({ clients: [...state.clients, newClient] });
    get().processQueue();
  },

  setClientServiceStart: (clientId: string, serviceTime: number) => {
    set((state) => {
       const newClients = state.clients.map(c => {
         if (c.id === clientId) {
           return { ...c, generatedServiceTime: serviceTime, serviceStartTime: state.elapsedTime };
         }
         return c;
       });
       return { clients: newClients };
    });
  },

  removeClient: (clientId) => {
    const state = get();
    const client = state.clients.find(c => c.id === clientId);
    
    if (client && client.serviceStartTime !== undefined && client.generatedServiceTime !== undefined) {
      const timeInQueue = client.serviceStartTime - client.arrivalTime;
      const totalTimeInSystem = state.elapsedTime - client.arrivalTime;
      
      const newLog: ClientLog = {
        id: client.id,
        interArrivalTime: client.generatedInterArrival,
        serviceTime: client.generatedServiceTime,
        timeInQueue,
        totalTimeInSystem
      };
      
      set({ 
        clients: state.clients.filter((c) => c.id !== clientId),
        logs: [...state.logs, newLog]
      });
    } else {
      set({ clients: state.clients.filter((c) => c.id !== clientId) });
    }
    
    get().processQueue();
  },

  processQueue: () => {
    set((state) => {
      const assignedChairs = new Set(
        state.clients
          .filter(c => c.status === 'served' && c.chairIndex !== undefined)
          .map(c => c.chairIndex)
      );
      
      const newClients = [...state.clients];
      
      for (let i = 0; i < state.chairsCount; i++) {
        if (!assignedChairs.has(i)) {
          const waitingClientIndex = newClients.findIndex(c => c.status === 'waiting');
          if (waitingClientIndex !== -1) {
            newClients[waitingClientIndex] = {
              ...newClients[waitingClientIndex],
              status: 'served',
              chairIndex: i
            };
            assignedChairs.add(i);
          } else {
            break;
          }
        }
      }
      
      return { clients: newClients };
    });
  }
}));

import { create } from 'zustand';

export type ClientStatus = 'waiting' | 'served' | 'departed';

export interface Client {
  id: string;
  status: ClientStatus;
  chairIndex?: number;
}

interface SimulationState {
  isRunning: boolean;
  chairsCount: number;
  hasQueueLimit: boolean;
  queueLimit: number;
  lambda: number;
  mu: number;
  
  clients: Client[];
  
  setIsRunning: (isRunning: boolean) => void;
  setChairsCount: (count: number) => void;
  setHasQueueLimit: (hasLimit: boolean) => void;
  setQueueLimit: (limit: number) => void;
  setLambda: (lambda: number) => void;
  setMu: (mu: number) => void;
  toggleSimulation: () => void;
  clearSimulation: () => void;
  
  addClient: () => void;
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

  setIsRunning: (isRunning) => set({ isRunning }),
  
  setChairsCount: (chairsCount) => {
    set({ chairsCount });
    get().clearSimulation();
  },
  
  setHasQueueLimit: (hasQueueLimit) => set({ hasQueueLimit }),
  setQueueLimit: (queueLimit) => set({ queueLimit }),
  setLambda: (lambda) => set({ lambda }),
  setMu: (mu) => set({ mu }),
  
  toggleSimulation: () => set((state) => {
    const nextState = !state.isRunning;
    if (!nextState) {
    }
    return { isRunning: nextState };
  }),
  
  clearSimulation: () => set({ clients: [] }),

  addClient: () => {
    const state = get();
    const waitingCount = state.clients.filter(c => c.status === 'waiting').length;
    
    if (state.hasQueueLimit && waitingCount >= state.queueLimit) {
      return; 
    }
    
    const newClient: Client = {
      id: Math.random().toString(36).substr(2, 9),
      status: 'waiting',
    };
    
    set({ clients: [...state.clients, newClient] });
    get().processQueue();
  },

  removeClient: (clientId) => {
    set((state) => ({
      clients: state.clients.filter((c) => c.id !== clientId)
    }));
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

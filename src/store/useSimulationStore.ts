import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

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

export interface SavedSimulation {
  id: string;
  name: string;
  date: string;
  params: {
    chairsCount: number;
    hasQueueLimit: boolean;
    queueLimit: number;
    lambda: number;
    mu: number;
  };
  results: {
    elapsedTime: number;
    logs: ClientLog[];
    totalLost: number;
  };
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
  
  savedSimulations: SavedSimulation[];
  
  // Acciones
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

  // Acciones de Historial
  saveCurrentSimulation: () => void;
  loadSimulation: (id: string, onlyParams?: boolean) => void;
  deleteSimulation: (id: string) => void;
}

export const useSimulationStore = create<SimulationState>()(
  persist(
    (set, get) => ({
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
      
      savedSimulations: [],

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

      addClient: (interArrival) => {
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

      setClientServiceStart: (clientId, serviceTime) => {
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
              } else { break; }
            }
          }
          return { clients: newClients };
        });
      },

      saveCurrentSimulation: () => {
        const state = get();
        const date = new Date();
        const name = `Simulación ${date.toLocaleDateString()} ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
        
        const newSave: SavedSimulation = {
          id: Math.random().toString(36).substr(2, 9),
          name: name,
          date: date.toISOString(),
          params: {
            chairsCount: state.chairsCount,
            hasQueueLimit: state.hasQueueLimit,
            queueLimit: state.queueLimit,
            lambda: state.lambda,
            mu: state.mu
          },
          results: {
            elapsedTime: state.elapsedTime,
            logs: [...state.logs],
            totalLost: state.totalLost
          }
        };

        set((state) => ({
          savedSimulations: [newSave, ...state.savedSimulations]
        }));
      },

      loadSimulation: (id, onlyParams = false) => {
        const sim = get().savedSimulations.find(s => s.id === id);
        if (!sim) return;

        if (onlyParams) {
          set({
            chairsCount: sim.params.chairsCount,
            hasQueueLimit: sim.params.hasQueueLimit,
            queueLimit: sim.params.queueLimit,
            lambda: sim.params.lambda,
            mu: sim.params.mu,
            isRunning: false,
            showReport: false,
            clients: [],
            logs: [],
            elapsedTime: 0,
            totalLost: 0
          });
        } else {
          set({
            chairsCount: sim.params.chairsCount,
            hasQueueLimit: sim.params.hasQueueLimit,
            queueLimit: sim.params.queueLimit,
            lambda: sim.params.lambda,
            mu: sim.params.mu,
            elapsedTime: sim.results.elapsedTime,
            logs: sim.results.logs,
            totalLost: sim.results.totalLost,
            clients: [],
            isRunning: false,
            showReport: true
          });
        }
      },

      deleteSimulation: (id) => {
        set((state) => ({
          savedSimulations: state.savedSimulations.filter(s => s.id !== id)
        }));
      }
    }),
    {
      name: 'barber-sim-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ 
        savedSimulations: state.savedSimulations,
        chairsCount: state.chairsCount,
        hasQueueLimit: state.hasQueueLimit,
        queueLimit: state.queueLimit,
        lambda: state.lambda,
        mu: state.mu
      }),
    }
  )
);

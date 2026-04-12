import { Canvas } from '@react-three/fiber';
import { useSimulationStore } from './store/useSimulationStore';
import { Scene } from './components/3d/Scene';

function App() {
  const {
    isRunning,
    chairsCount,
    hasQueueLimit,
    queueLimit,
    lambda,
    mu,
    clients,
    setChairsCount,
    setHasQueueLimit,
    setQueueLimit,
    setLambda,
    setMu,
    toggleSimulation,
  } = useSimulationStore();

  return (
    <div className="flex flex-col md:flex-row h-screen w-screen overflow-hidden bg-slate-900 text-slate-100 font-sans">
      
      {/* Panel Lateral */}
      <aside className="w-full md:w-80 h-1/2 md:h-full bg-slate-800 p-6 flex flex-col shadow-2xl z-10 border-b md:border-b-0 md:border-r border-slate-700 overflow-y-auto shrink-0">
        <h1 className="text-2xl font-bold mb-4 text-white text-center">Simulador de Barbería</h1>
        
        <div className="space-y-4 flex-1">
          {/* Servidores (Sillas) */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">
              Sillas (Servidores)
            </label>
            <input
              type="number"
              min="1"
              value={chairsCount}
              onChange={(e) => setChairsCount(parseInt(e.target.value) || 1)}
              className="w-full bg-slate-900 border border-slate-700 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Límite de Cola */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="queueLimit"
                checked={hasQueueLimit}
                onChange={(e) => setHasQueueLimit(e.target.checked)}
                className="rounded border-slate-700 bg-slate-900 text-blue-500 focus:ring-blue-500 w-4 h-4"
              />
              <label htmlFor="queueLimit" className="text-sm font-medium text-slate-300">
                Límite de Cola
              </label>
            </div>
            
            {hasQueueLimit && (
              <div className="space-y-2 pl-6">
                <label className="text-xs text-slate-400">Capacidad Máxima (K)</label>
                <input
                  type="number"
                  min="1"
                  value={queueLimit}
                  onChange={(e) => setQueueLimit(parseInt(e.target.value) || 1)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}
          </div>

          {/* Parámetros */}
          <div className="space-y-2 pt-2 border-t border-slate-700">
            <h3 className="text-sm font-semibold text-slate-200 mb-2">Parámetros (Teoría de Colas)</h3>
            
            <div className="space-y-2">
              <label className="text-xs text-slate-400 flex justify-between">
                <span>Tasa Llegada (λ)</span>
                <span>{lambda} / seg</span>
              </label>
              <input
                type="range"
                min="0.1"
                max="10"
                step="0.1"
                value={lambda}
                onChange={(e) => setLambda(parseFloat(e.target.value))}
                className="w-full accent-blue-500"
              />
            </div>

            <div className="space-y-2 pt-2">
              <label className="text-xs text-slate-400 flex justify-between">
                <span>Tasa Servicio (μ)</span>
                <span>{mu} / seg</span>
              </label>
              <input
                type="range"
                min="0.1"
                max="10"
                step="0.1"
                value={mu}
                onChange={(e) => setMu(parseFloat(e.target.value))}
                className="w-full accent-green-500"
              />
            </div>
          </div>
          
          {/* ESTADÍSTICAS RÁPIDAS Y LEYENDA */}
          <div className="pt-2 mt-2 border-t border-slate-700 grid grid-cols-2 gap-2">
             <div className="bg-slate-900 p-2 rounded-md text-center border border-slate-700">
               <span className="block text-xs font-semibold text-slate-400">Esperando</span>
               <span className="block text-lg font-bold text-blue-400">{clients.filter(c => c.status === 'waiting').length}</span>
             </div>
             <div className="bg-slate-900 p-2 rounded-md text-center border border-slate-700">
               <span className="block text-xs font-semibold text-slate-400">En Servicio</span>
               <span className="block text-lg font-bold text-amber-500">{clients.filter(c => c.status === 'served').length}</span>
             </div>
          </div>

          <div className="pt-4 border-t border-slate-700">
            <h3 className="text-sm font-semibold text-slate-200 mb-3">Leyenda Visual</h3>
            <div className="space-y-3 text-xs">
              <div className="flex items-center space-x-3">
                <div className="w-4 h-4 bg-blue-500 rounded-full shadow-[0_0_8px_rgba(59,130,246,0.6)]"></div>
                <span className="text-slate-300 font-medium">Cliente Esperando (Esfera)</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-4 h-4 bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]"></div>
                <span className="text-slate-300 font-medium">Cliente en Silla (Cilindro)</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-4 h-4 bg-slate-600 border border-slate-500"></div>
                <span className="text-slate-300 font-medium">Silla Libre (Cubo gris)</span>
              </div>
            </div>
          </div>

        </div>

        {/* Global Action */}
        <div className="pt-4 mt-4 border-t border-slate-700">
          <button
            onClick={toggleSimulation}
            className={`w-full py-3 rounded-md font-bold shadow-lg transition-all ${
              isRunning 
                ? "bg-red-500 hover:bg-red-600 text-white" 
                : "bg-blue-600 hover:bg-blue-700 text-white"
            }`}
          >
            {isRunning ? 'Detener Simulación' : 'Iniciar Simulación'}
          </button>
        </div>
      </aside>

      {/* Main Canvas Area */}
      <main className="flex-1 h-1/2 md:h-full bg-slate-950 relative min-h-[300px]">
        <Canvas shadows>
          <Scene />
        </Canvas>
        
        {/* Overlay status */}
        <div className="absolute top-4 right-4 md:top-6 md:right-6 pointer-events-none">
          <div className={`px-4 py-2 rounded-full text-xs md:text-sm font-bold shadow-lg ${
            isRunning ? "bg-green-500/20 text-green-400 border border-green-500/50" : "bg-red-500/20 text-red-400 border border-red-500/50"
          }`}>
            Estado: {isRunning ? 'Ejecutando...' : 'Detenida'}
          </div>
        </div>
      </main>

    </div>
  );
}

export default App;

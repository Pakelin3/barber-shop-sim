import { Canvas } from '@react-three/fiber';
import { useSimulationStore } from './store/useSimulationStore';
import { Scene } from './components/3d/Scene';
import { Settings, Users, Scissors, Play, Square, Activity, Info, History } from 'lucide-react';
import { SimulationReportModal } from './components/SimulationReportModal';
import { HistoryModal } from './components/HistoryModal';
import { useState } from 'react';

function CounterField({ 
  label, 
  value, 
  onChange, 
  min = 1, 
  max = 100, 
  step = 1, 
  unit = "", 
  variant = "blue" 
}: { 
  label: string, 
  value: number, 
  onChange: (val: number) => void, 
  min?: number, 
  max?: number, 
  step?: number, 
  unit?: string,
  variant?: "blue" | "amber" | "indigo"
}) {
  const colorClass = {
    blue: "text-blue-400 focus:ring-blue-500/30 ring-blue-500/20 bg-blue-500/10",
    amber: "text-amber-400 focus:ring-amber-500/30 ring-amber-500/20 bg-amber-500/10",
    indigo: "text-indigo-400 focus:ring-indigo-500/30 ring-indigo-500/20 bg-indigo-500/10"
  }[variant];

  const btnClass = {
    blue: "hover:bg-blue-500/20 text-blue-400",
    amber: "hover:bg-amber-500/20 text-amber-400",
    indigo: "hover:bg-indigo-500/20 text-indigo-400"
  }[variant];

  const handleDecrement = () => {
    const newVal = Math.round((value - step) * 10) / 10;
    if (newVal >= min) onChange(newVal);
  };

  const handleIncrement = () => {
    const newVal = Math.round((value + step) * 10) / 10;
    if (newVal <= max) onChange(newVal);
  };

  return (
    <div className="space-y-2 group">
      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex justify-between items-center px-1">
        <span>{label}</span>
        {unit && <span className="text-slate-600 lowercase font-medium">{unit}</span>}
      </label>
      <div className="flex items-center bg-slate-950/50 border border-white/5 rounded-xl overflow-hidden focus-within:border-white/20 transition-all shadow-inner">
        <button 
          onClick={handleDecrement}
          disabled={value <= min}
          className={`w-10 h-10 flex items-center justify-center transition-colors disabled:opacity-20 active:scale-90 ${btnClass}`}
        >
          <span className="text-xl font-medium">−</span>
        </button>
        <input
          type="number"
          value={value}
          onChange={(e) => {
            const val = parseFloat(e.target.value);
            if (!isNaN(val)) onChange(val);
          }}
          className={`flex-1 bg-transparent text-center font-mono font-bold text-sm focus:outline-none transition-all ${colorClass}`}
        />
        <button 
          onClick={handleIncrement}
          disabled={value >= max}
          className={`w-10 h-10 flex items-center justify-center transition-colors disabled:opacity-20 active:scale-90 ${btnClass}`}
        >
          <span className="text-xl font-medium">+</span>
        </button>
      </div>
    </div>
  );
}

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

  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const waitingCount = clients.filter(c => c.status === 'waiting').length;
  const servedCount = clients.filter(c => c.status === 'served').length;

  return (
    <div className="flex w-screen h-screen overflow-hidden bg-slate-950 font-sans text-slate-100">
      
      {/* Panel Lateral - Glassmorphism */}
      <aside className="absolute md:relative bottom-0 md:bottom-auto w-full md:w-80 h-[45vh] md:h-full bg-slate-900/60 backdrop-blur-xl border-t md:border-t-0 md:border-r border-slate-700/50 flex flex-col z-10 shadow-2xl overflow-y-auto rounded-t-2xl md:rounded-none transition-all duration-300">
        
        <div className="p-6 flex flex-col h-full">
          <header className="flex items-center gap-3 mb-6 pb-4 border-b border-white/10">
            <div className="p-2 bg-blue-500/20 text-blue-400 rounded-lg">
              <Scissors size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">Barbería</h1>
              <p className="text-[10px] text-slate-500 uppercase tracking-tighter">Simulador de barbería</p>
            </div>
            <div className="ml-auto">
               <button 
                title="Historial de simulaciones"
                onClick={() => setIsHistoryOpen(true)}
                className="p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors border border-transparent hover:border-white/10"
               >
                 <History size={20} />
               </button>
            </div>
          </header>
          
          <div className="space-y-6 flex-1 pr-1">
            
            {/* Infraestructura */}
            <div className="space-y-4 bg-slate-800/30 p-4 rounded-2xl border border-white/5 shadow-lg">
              <div className="flex items-center gap-2 text-slate-400 mb-2">
                <Settings size={14} />
                <h3 className="text-[10px] font-black uppercase tracking-widest">Configuración Base</h3>
              </div>
              
              <CounterField 
                label="Sillas de Barbería" 
                value={chairsCount} 
                onChange={setChairsCount} 
                min={1} 
                max={20} 
                variant="indigo"
                unit="servidores"
              />

              <div className="pt-2 border-t border-white/5 space-y-4">
                <label className="flex items-center justify-between cursor-pointer group px-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase">Capacidad Finita</span>
                  <div className="relative flex items-center">
                    <input
                      type="checkbox"
                      checked={hasQueueLimit}
                      onChange={(e) => setHasQueueLimit(e.target.checked)}
                      className="sr-only"
                    />
                    <div className={`w-8 h-4 rounded-full transition-colors ${hasQueueLimit ? 'bg-indigo-500' : 'bg-slate-700'}`}></div>
                    <div className={`absolute left-0.5 top-0.5 bg-white w-3 h-3 rounded-full transition-transform ${hasQueueLimit ? 'translate-x-4' : 'translate-x-0'}`}></div>
                  </div>
                </label>
                
                {hasQueueLimit && (
                  <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                    <CounterField 
                      label="Límite de Sala (K)" 
                      value={queueLimit} 
                      onChange={setQueueLimit} 
                      min={1} 
                      max={50} 
                      variant="indigo"
                      unit="clientes"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Tasas de Simulación */}
            <div className="space-y-4 bg-slate-800/30 p-4 rounded-2xl border border-white/5 shadow-lg">
              <div className="flex items-center gap-2 text-slate-400 mb-2">
                <Activity size={14} />
                <h3 className="text-[10px] font-black uppercase tracking-widest">Flujo de Eventos</h3>
              </div>
              
              <CounterField 
                label="Tasa de Llegada (λ)" 
                value={lambda} 
                onChange={setLambda} 
                min={0.1} 
                max={100} 
                step={0.1}
                unit="usuarios / min"
                variant="blue"
              />

              <CounterField 
                label="Tasa de Servicio (μ)" 
                value={mu} 
                onChange={setMu} 
                min={0.1} 
                max={100} 
                step={0.1}
                unit="atenciones / min"
                variant="amber"
              />
            </div>

            {/* Indicadores en tiempo real */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-blue-500/10 border border-blue-500/20 p-3 rounded-xl flex flex-col items-center justify-center relative overflow-hidden group">
                <div className="absolute inset-0 bg-blue-500/5 group-hover:bg-blue-500/10 transition-colors"></div>
                <Users size={16} className="text-blue-400 mb-1" />
                <span className="text-2xl font-bold text-white font-mono">{waitingCount}</span>
                <span className="text-[10px] text-blue-300/80 uppercase tracking-wider font-semibold mt-0.5">En Cola</span>
              </div>
              
              <div className="bg-amber-500/10 border border-amber-500/20 p-3 rounded-xl flex flex-col items-center justify-center relative overflow-hidden group">
                <div className="absolute inset-0 bg-amber-500/5 group-hover:bg-amber-500/10 transition-colors"></div>
                <Scissors size={16} className="text-amber-400 mb-1" />
                <span className="text-2xl font-bold text-white font-mono">{servedCount}</span>
                <span className="text-[10px] text-amber-300/80 uppercase tracking-wider font-semibold mt-0.5">Atendiendo</span>
              </div>
            </div>

          </div>

          {/* Acción global */}
          <div className="pt-6 mt-2">
            <button
              onClick={toggleSimulation}
              className={`w-full py-4 rounded-xl font-bold shadow-xl transition-all duration-300 flex items-center justify-center gap-2 border-b-4 hover:brightness-110 active:border-b-0 active:translate-y-1 ${
                isRunning 
                  ? "bg-red-500/90 border-red-700 text-white shadow-red-500/20" 
                  : "bg-emerald-500/90 border-emerald-700 text-white shadow-emerald-500/20"
              }`}
            >
              {isRunning ? <Square size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
              {isRunning ? 'Detener Simulación' : 'Iniciar Simulación'}
            </button>
          </div>
          
        </div>
      </aside>

      {/* Main Canvas Area */}
      <main className="flex-1 relative bg-gradient-to-b from-slate-900 to-slate-950 h-[55vh] md:h-full">
        {/* Helper text floating top center */}
        <div className="absolute top-6 left-1/2 -translate-x-1/2 z-10 pointer-events-none hidden md:flex items-center gap-2 bg-slate-900/50 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 text-slate-300 text-sm">
          <Info size={16} className="text-slate-400" />
          <span>Arrastra para rotar la cámara. Usa la rueda para el zoom.</span>
        </div>

        <Canvas shadows>
          <Scene />
        </Canvas>

        {/* Overlay status - Floating top right */}
        <div className="absolute top-4 right-4 z-10 pointer-events-none flex flex-col gap-2">
          <div className={`px-4 py-1.5 rounded-full text-xs font-bold shadow-lg flex items-center gap-2 backdrop-blur-md transition-colors ${
            isRunning 
              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shadow-emerald-500/10" 
              : "bg-slate-800/80 text-slate-400 border border-slate-700"
          }`}>
            <span className="relative flex h-2 w-2">
              {isRunning && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>}
              <span className={`relative inline-flex rounded-full h-2 w-2 ${isRunning ? 'bg-emerald-500' : 'bg-slate-500'}`}></span>
            </span>
            {isRunning ? 'Sistema Activo' : 'Sistema Detenido'}
          </div>
        </div>
      </main>
      
      <SimulationReportModal />
      <HistoryModal isOpen={isHistoryOpen} onClose={() => setIsHistoryOpen(false)} />

    </div>
  );
}

export default App;

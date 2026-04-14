import { useSimulationStore } from '../store/useSimulationStore';
import { X, Trash2, PlayCircle, Eye, Calendar, Clock, Database } from 'lucide-react';

export function HistoryModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { savedSimulations, loadSimulation, deleteSimulation } = useSimulationStore();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-sm overflow-hidden transition-all duration-300">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-4xl max-h-[85vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col scale-in-center">
        
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-slate-800 shrink-0 bg-slate-900/50">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-indigo-500/20 text-indigo-400 rounded-lg">
                <Database size={24} />
             </div>
             <div>
              <h2 className="text-xl font-bold text-white">Historial de Simulaciones</h2>
              <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Simulaciones Persistidas en LocalStorage</p>
             </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors border border-slate-700 active:scale-95"
          >
            <X size={24} />
          </button>
        </div>

        {/* List Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
          {savedSimulations.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-slate-500 border-2 border-dashed border-slate-800 rounded-3xl bg-slate-800/10">
               <Database size={48} className="mb-4 opacity-20" />
               <p className="text-sm font-medium">No hay simulaciones guardadas aún.</p>
               <p className="text-[10px] uppercase tracking-tighter mt-1 opacity-50">Guarda una simulación desde el reporte final</p>
            </div>
          ) : (
            savedSimulations.map((sim) => (
              <div key={sim.id} className="group bg-slate-800/30 border border-white/5 p-5 rounded-2xl hover:bg-slate-800/50 hover:border-indigo-500/30 transition-all duration-300 flex flex-col md:flex-row gap-6 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                
                <div className="flex-1 space-y-3">
                  <div className="flex items-center gap-3">
                    <h3 className="font-bold text-slate-100 text-lg">{sim.name}</h3>
                    <span className="px-2 py-0.5 bg-slate-900/80 rounded text-[10px] text-slate-500 font-mono border border-white/5">
                      {sim.id}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-[11px]">
                    <div className="flex items-center gap-2 text-slate-400 bg-slate-950/40 p-1.5 rounded-lg border border-white/5">
                      <Calendar size={12} className="text-indigo-400" />
                      <span>{new Date(sim.date).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-400 bg-slate-950/40 p-1.5 rounded-lg border border-white/5">
                      <Clock size={12} className="text-indigo-400" />
                      <span>{new Date(sim.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-400">
                       <span className="font-bold text-indigo-300">λ:</span> {sim.params.lambda}
                       <span className="font-bold text-amber-300 ml-1">μ:</span> {sim.params.mu}
                    </div>
                    <div className="flex items-center gap-2 text-slate-400">
                       <span className="font-bold text-slate-300">Serv:</span> {sim.params.chairsCount}
                    </div>
                  </div>
                  
                  <div className="pt-2 flex items-center gap-4 text-[10px] text-slate-500 font-bold uppercase tracking-tighter">
                    <span>Logs: <span className="text-slate-300">{sim.results.logs.length}</span></span>
                    <span>•</span>
                    <span>T. Sim: <span className="text-slate-300">{sim.results.elapsedTime.toFixed(1)}m</span></span>
                    <span>•</span>
                    <span>Rebotados: <span className="text-red-400/80">{sim.results.totalLost}</span></span>
                  </div>
                </div>

                <div className="flex md:flex-col items-center justify-end gap-2 shrink-0">
                  <button 
                    onClick={() => {
                      loadSimulation(sim.id, false);
                      onClose();
                    }}
                    className="flex-1 md:w-32 flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all hover:shadow-lg hover:shadow-indigo-500/20 active:scale-95"
                  >
                    <Eye size={14} /> Ver Reporte
                  </button>
                  <button 
                    onClick={() => {
                      loadSimulation(sim.id, true);
                      onClose();
                    }}
                    className="flex-1 md:w-32 flex items-center justify-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold border border-slate-700 transition-all active:scale-95"
                  >
                    <PlayCircle size={14} /> Re-correr
                  </button>
                  <button 
                    onClick={() => deleteSimulation(sim.id)}
                    className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer info */}
        <div className="p-4 bg-slate-950/30 text-center border-t border-slate-800/50">
           <p className="text-[10px] text-slate-600 uppercase tracking-widest font-black">
             Los datos se almacenan exclusivamente en este navegador
           </p>
        </div>
      </div>
    </div>
  );
}

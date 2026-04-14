import { useState, useMemo } from 'react';
import { useSimulationStore } from '../store/useSimulationStore';
import { calculateMMC } from '../math/MathEngine';
import { Printer, X, ChevronLeft, ChevronRight, Activity, BarChart3, ListOrdered, Save, Check } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export function SimulationReportModal() {
  const {
    chairsCount, lambda, mu, hasQueueLimit, queueLimit, 
    logs, elapsedTime, showReport, setShowReport, totalLost,
    saveCurrentSimulation
  } = useSimulationStore();
  
  const [isSaved, setIsSaved] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [probPage, setProbPage] = useState(1);
  const [showCumulative, setShowCumulative] = useState(false);

  const kValue = hasQueueLimit ? queueLimit + chairsCount : null;
  const metrics = calculateMMC(lambda, mu, chairsCount, kValue);
  
  const itemsPerPage = 10;
  const totalPages = Math.ceil(logs.length / itemsPerPage);
  
  const probItemsPerPage = 10;
  const totalProbPages = Math.ceil(metrics.pn.length / probItemsPerPage);

  const formatVal = (val: number | string, precision: number = 4) => {
    if (val === Infinity || val === 'Infinity') return '∞';
    if (typeof val === 'number') return val.toFixed(precision);
    return val;
  };

  const probData = useMemo(() => {
    return metrics.pn.reduce((accArr, cur) => {
      const prevAcc = accArr.length > 0 ? accArr[accArr.length - 1].acc : 0;
      accArr.push({ 
        ...cur, 
        acc: prevAcc + cur.prob,
        name: `n=${cur.n}`,
        Individual: Number(cur.prob.toFixed(4)),
        Acumulada: Number((prevAcc + cur.prob).toFixed(4))
      });
      return accArr;
    }, [] as Array<{ n: number; prob: number; acc: number; name: string; Individual: number; Acumulada: number }>);
  }, [metrics.pn]);

  if (!showReport) return null;

  const chartData = probData.slice(0, 20);
  const activeDataKey = showCumulative ? "Acumulada" : "Individual";
  const activeColor = showCumulative ? "#10b981" : "#6366f1";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md overflow-hidden print:bg-white print:p-0 print:block">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-6xl max-h-[95vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col print:max-h-none print:border-none print:shadow-none print:bg-white print:text-black print:block">
        
        {/* Header - Fixed inside modal */}
        <div className="flex justify-between items-center p-4 sm:p-6 border-b border-slate-800 shrink-0 print:hidden bg-slate-900">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-indigo-500/20 text-indigo-400 rounded-lg">
                <BarChart3 size={20} />
             </div>
             <div>
              <h2 className="text-lg sm:text-xl font-bold text-white">Análisis de Desempeño</h2>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Resumen Estadístico y Probabilístico</p>
             </div>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={() => {
                saveCurrentSimulation();
                setIsSaved(true);
                setTimeout(() => setIsSaved(false), 2000);
              }}
              className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg transition-all font-medium border shadow-lg ${
                isSaved 
                  ? "bg-indigo-500 border-indigo-400 text-white shadow-indigo-900/20" 
                  : "bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700 shadow-black/20"
              }`}
            >
              {isSaved ? <Check size={18} /> : <Save size={18} />}
              <span className="hidden sm:inline">{isSaved ? 'Guardado' : 'Guardar Simulación'}</span>
            </button>
            <button 
              onClick={() => window.print()}
              className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors font-medium border border-emerald-500/20 shadow-lg shadow-emerald-900/20"
            >
              <Printer size={18} /> <span className="hidden sm:inline">Exportar PDF</span>
            </button>
            <button 
              onClick={() => {
                setShowReport(false);
                setCurrentPage(1);
                setProbPage(1);
              }}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors border border-slate-700"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-8 print:p-10 text-slate-300 print:text-black print:overflow-visible custom-scrollbar">
          
          {/* Print Header */}
          <div className="hidden print:block mb-10 border-b-2 border-slate-200 pb-6">
            <h1 className="text-4xl font-extrabold text-center text-slate-900 mb-2 uppercase tracking-tighter">Reporte de Simulación de Barbería</h1>
            <div className="flex justify-center gap-8 text-slate-600 font-medium">
               <span>λ: {lambda}</span>
               <span>μ: {mu}</span>
               <span>Servidores: {chairsCount}</span>
               {hasQueueLimit && <span>K: {kValue}</span>}
            </div>
          </div>

          {/* Quick Metrics Grid */}
          <section>
            <div className="flex items-center gap-2 mb-4 px-1">
               <Activity size={16} className="text-emerald-400" />
               <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">Indicadores Analíticos</h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4 print:grid-cols-3">
               <MiniStat title="Utilización (u)" value={metrics.utilization === Infinity ? '∞' : `${(metrics.utilization * 100).toFixed(1)}%`} variant="blue" />
               <MiniStat title="Rho (ρ)"  value={metrics.utilization === Infinity ? '∞' : `${(metrics.utilization).toFixed(4)}`} variant="indigo" />
               <MiniStat title="Prob. Vacío (P0)" value={`${(metrics.p0 * 100).toFixed(2)}%`} variant="indigo" />
               <MiniStat title="Prob. Espera (C)" value={`${(metrics.probWait * 100).toFixed(2)}%`} variant="indigo" />
               <MiniStat title="Long. Cola (Lq)" value={formatVal(metrics.lq, 2)} variant="indigo" />
               <MiniStat title="Long. Sistema (Ls)" value={formatVal(metrics.ls, 2)} variant="indigo" />
               <MiniStat title="T. Cola (Wq)" value={(metrics.wq).toFixed(2) + 'm'} variant="emerald" />
               <MiniStat title="T. Sistema (Ws)" value={(metrics.ws).toFixed(2) + 'm'} variant="emerald" />
               <MiniStat title="Lambda Efec." value={formatVal(metrics.lambdaEffective, 2)} variant="emerald" />
               <MiniStat title="Lambda Perdida" value={formatVal(metrics.lambdaLost, 2)} variant="emerald" />
               <MiniStat title="Servidores Act." value={formatVal(metrics.avgActiveServers, 2)} variant="emerald" />
               <MiniStat title="Serv. Ociosos" value={formatVal(metrics.avgInactiveServers, 2)} variant="emerald" />
               <MiniStat title="Rebotados (K)" value={totalLost.toString()} variant="blue" />
            </div>
          </section>

          {/* Probabilities Section */}
          <div className="grid grid-cols-1 xl:grid-cols-5 gap-8 print:block">
            
            {/* Histogram */}
            <section className="xl:col-span-3 bg-slate-800/10 p-6 rounded-2xl border border-white/5 relative print:mb-10 print:bg-white print:border-slate-200">
               <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                  <h3 className="text-sm font-bold text-white print:text-black flex items-center gap-2">
                     <Activity size={18} className="text-indigo-400" />
                     Distribución de Probabilidades
                  </h3>
                  <div className="flex bg-slate-950/50 p-1 rounded-lg border border-white/5 print:hidden">
                    <button 
                      onClick={() => setShowCumulative(false)} 
                      className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest rounded-md transition-all ${!showCumulative ? 'bg-indigo-500 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                      P(n) Exacta
                    </button>
                    <button 
                      onClick={() => setShowCumulative(true)} 
                      className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest rounded-md transition-all ${showCumulative ? 'bg-emerald-500 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                      F(n) Acumulada
                    </button>
                  </div>
               </div>

               <div className="h-64 w-full mt-2 print:h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="name" fontSize={10} tickLine={false} axisLine={false} tick={{fill: '#64748b'}} />
                      <YAxis fontSize={10} tickLine={false} axisLine={false} tick={{fill: '#64748b'}} />
                      <Tooltip 
                        cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                        contentStyle={{ 
                          backgroundColor: '#0f172a', 
                          borderRadius: '12px', 
                          border: '1px solid rgba(255,255,255,0.1)', 
                          fontSize: '12px',
                        }}
                        itemStyle={{ color: '#f1f5f9' }}
                        labelStyle={{ color: '#94a3b8', marginBottom: '4px', fontWeight: 'bold' }}
                      />
                      <Bar dataKey={activeDataKey} radius={[4, 4, 0, 0]} isAnimationActive={false}>
                        {chartData.map((_entry, index) => (
                          <Cell key={`cell-${index}`} fill={activeColor} fillOpacity={0.8} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
               </div>
            </section>

            {/* Probability Table */}
            <section className="xl:col-span-2 bg-slate-800/20 p-6 rounded-2xl border border-white/5 print:border-none print:bg-transparent print:p-0">
              <div className="flex items-center justify-between mb-4">
                 <h3 className="text-sm font-bold text-white print:text-black flex items-center gap-2">
                    <ListOrdered size={16} className="text-indigo-400" />
                    Tabla de Probabilidades
                 </h3>
              </div>
              
              <div className="overflow-hidden rounded-xl border border-white/5 bg-slate-950/40 print:border-slate-300">
                <table className="w-full text-[11px] text-left text-slate-400 print:text-black">
                  <thead className="bg-slate-900 text-slate-500 uppercase font-black tracking-widest print:bg-slate-100">
                    <tr>
                      <th className="px-4 py-2 border-b border-white/5 print:border-slate-200">n</th>
                      <th className="px-4 py-2 border-b border-white/5 print:border-slate-200">P(n)</th>
                      <th className="px-4 py-2 border-b border-white/5 print:border-slate-200 text-right">F(n) Acc.</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 print:divide-slate-200">
                    {probData.map((p, index) => {
                      const isVisible = index >= (probPage - 1) * probItemsPerPage && index < probPage * probItemsPerPage;
                      return (
                        <tr key={p.n} className={`${isVisible ? '' : 'hidden print:table-row'} hover:bg-white/5 transition-colors group print:border-b`}>
                          <td className="px-4 py-2 font-black text-slate-500 group-hover:text-indigo-400 print:text-black">{p.n}</td>
                          <td className="px-4 py-2 font-mono text-slate-300 group-hover:text-white transition-colors">{formatVal(p.prob)}</td>
                          <td className="px-4 py-2 font-mono text-slate-500 group-hover:text-slate-300 text-right print:text-black">{formatVal(p.acc)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Probability Pagination Controls - Styled like Monte Carlo */}
              {metrics.pn.length > probItemsPerPage && (
                <div className="flex items-center justify-between mt-6 px-1 print:hidden">
                  <div className="flex items-center gap-2 text-[10px] bg-slate-950/80 p-1.5 rounded-lg border border-white/10 shadow-inner">
                      <span className="text-slate-500 font-bold uppercase pl-1">Pág:</span>
                      <select 
                        className="bg-slate-900 border-none rounded px-2 py-0.5 text-indigo-400 font-mono focus:outline-none"
                        value={probPage}
                        onChange={(e) => setProbPage(Number(e.target.value))}
                      >
                        {Array.from({ length: totalProbPages }, (_, i) => i + 1).map(page => (
                          <option key={page} value={page}>{page}</option>
                        ))}
                      </select>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setProbPage(p => Math.max(1, p - 1))}
                      disabled={probPage === 1}
                      className="flex justify-center items-center w-8 h-8 rounded-lg bg-slate-900 border border-white/5 text-indigo-400 disabled:opacity-30 hover:bg-slate-800 transition-all shadow-lg active:scale-95"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <button 
                      onClick={() => setProbPage(p => Math.min(totalProbPages, p + 1))}
                      disabled={probPage === totalProbPages}
                      className="flex justify-center items-center w-8 h-8 rounded-lg bg-slate-900 border border-white/5 text-indigo-400 disabled:opacity-30 hover:bg-slate-800 transition-all shadow-lg active:scale-95"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* Monte Carlo Section */}
          <section className="bg-slate-800/10 border border-white/5 rounded-2xl p-6 print:border-none print:bg-transparent print:p-0">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 px-1">
               <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                    <Activity size={18} className="text-emerald-400" />
                  </div>
                  <h3 className="text-lg font-bold text-white print:text-black">Registro Montecarlo</h3>
               </div>
               
               <div className="flex items-center gap-3 print:hidden">
                  {totalPages > 1 && (
                    <div className="flex items-center gap-2 text-[10px] bg-slate-950/80 p-1.5 rounded-lg border border-white/10 shadow-inner">
                       <span className="text-slate-500 font-bold uppercase pl-1">Página:</span>
                       <select 
                          className="bg-slate-900 border-none rounded px-2 py-0.5 text-emerald-400 font-mono focus:outline-none"
                          value={currentPage}
                          onChange={(e) => setCurrentPage(Number(e.target.value))}
                       >
                          {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                            <option key={page} value={page}>{page}</option>
                          ))}
                       </select>
                    </div>
                  )}
                  <div className="px-3 py-1.5 bg-slate-950/30 rounded-lg border border-white/5 text-[10px] text-slate-500 font-bold uppercase">
                    Virtual Time: <span className="text-white ml-1">{elapsedTime.toFixed(1)}m</span>
                  </div>
               </div>
            </div>
            
            <div className="overflow-x-auto rounded-2xl border border-white/5 bg-slate-950/30 shadow-2xl print:border-slate-300">
              <table className="w-full text-xs text-left text-slate-400 print:text-black">
                <thead className="text-[10px] text-slate-500 uppercase tracking-widest font-black bg-slate-900 print:bg-slate-100">
                  <tr>
                    <th className="px-6 py-4 border-b border-white/5 text-center text-indigo-400">ID</th>
                    <th className="px-6 py-4 border-b border-white/5">T. Interarribo</th>
                    <th className="px-6 py-4 border-b border-white/5 text-emerald-500/80">T. Servicio</th>
                    <th className="px-6 py-4 border-b border-white/5">Espera (Cola)</th>
                    <th className="px-6 py-4 border-b border-white/5 bg-emerald-500/5 text-emerald-400">Total Sistema</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 print:divide-slate-200">
                  {logs.map((log, index) => {
                    const isVisible = index >= (currentPage - 1) * itemsPerPage && index < currentPage * itemsPerPage;
                    return (
                      <tr key={log.id} className={`${isVisible ? '' : 'hidden print:table-row'} hover:bg-emerald-500/5 transition-colors group print:border-b`}>
                        <td className="px-6 py-4 font-black text-slate-600 group-hover:text-indigo-400 transition-colors text-center print:text-black">{log.id}</td>
                        <td className="px-6 py-4 font-mono">{log.interArrivalTime.toFixed(2)}m</td>
                        <td className="px-6 py-4 font-mono text-slate-300">{log.serviceTime.toFixed(2)}m</td>
                        <td className="px-6 py-4 font-mono">{log.timeInQueue.toFixed(2)}m</td>
                        <td className="px-6 py-4 font-mono text-emerald-400 font-black bg-emerald-500/5 group-hover:bg-emerald-500/10">{log.totalTimeInSystem.toFixed(2)}m</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {logs.length > itemsPerPage && (
              <div className="flex items-center justify-between mt-6 px-1 print:hidden">
                <div className="text-[10px] text-slate-600 font-black uppercase tracking-widest">
                  Fila {((currentPage - 1) * itemsPerPage) + 1} a {Math.min(currentPage * itemsPerPage, logs.length)} de {logs.length}
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="flex justify-center items-center w-8 h-8 rounded-lg bg-slate-900 border border-white/5 text-slate-400 disabled:opacity-30 hover:bg-slate-800 transition-all shadow-lg active:scale-95"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button 
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="flex justify-center items-center w-8 h-8 rounded-lg bg-slate-900 border border-white/5 text-slate-400 disabled:opacity-30 hover:bg-slate-800 transition-all shadow-lg active:scale-95"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </section>

        </div>
      </div>
    </div>
  );
}

function MiniStat({ title, value, variant }: { title: string, value: string, variant: "blue" | "indigo" | "emerald" }) {
  const colors = {
    blue: "text-blue-400 bg-blue-500/5 border-blue-500/10",
    indigo: "text-indigo-400 bg-indigo-500/5 border-indigo-500/10",
    emerald: "text-emerald-400 bg-emerald-500/5 border-emerald-500/10"
  }[variant];

  return (
    <div className={`p-3 rounded-xl border flex flex-col items-center justify-center group hover:border-white/10 transition-colors ${colors} print:bg-white print:border-slate-200 print:text-black`}>
       <span className="text-[10px] font-black uppercase tracking-tighter text-slate-500 group-hover:text-slate-400 transition-colors mb-0.5">{title}</span>
       <span className="text-lg font-black tracking-tight">{value}</span>
    </div>
  );
}

import { useState } from 'react';
import { useSimulationStore } from '../store/useSimulationStore';
import { calculateMMC } from '../math/MathEngine';
import { saveReport } from '../db/reportRepository';
import { Printer, X, ChevronLeft, ChevronRight, Info, Download, Check } from 'lucide-react';

export function SimulationReportModal() {
  const {
    chairsCount, lambda, mu, hasQueueLimit, queueLimit,
    logs, elapsedTime, showReport, setShowReport, totalLost
  } = useSimulationStore();

  const [currentPage, setCurrentPage] = useState(1);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  if (!showReport) return null;

  const kValue = hasQueueLimit ? queueLimit + chairsCount : null;
  const metrics = calculateMMC(lambda, mu, chairsCount, kValue);

  const itemsPerPage = 10;
  const totalPages = Math.ceil(logs.length / itemsPerPage);

  const formatVal = (val: number | string, precision: number = 4) => {
    if (val === Infinity || val === 'Infinity') return '∞';
    if (typeof val === 'number') return val.toFixed(precision);
    return val;
  };

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md overflow-hidden print:bg-white print:p-0 print:block">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-5xl max-h-[90vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col print:max-h-none print:border-none print:shadow-none print:bg-white print:text-black print:block">

        {/* Header - Fixed inside modal */}
        <div className="flex justify-between items-center p-4 sm:p-6 border-b border-slate-800 shrink-0 print:hidden bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-500/20 text-indigo-400 rounded-lg">
              <Info size={20} />
            </div>
            <h2 className="text-lg sm:text-2xl font-bold text-white">Análisis de Desempeño</h2>
          </div>
          <div className="flex gap-3">
            <button
              onClick={async () => {
                if (saveStatus !== 'idle') return;
                setSaveStatus('saving');
                try {
                  await saveReport({
                    lambda, mu, chairsCount, hasQueueLimit, queueLimit,
                    utilization: metrics.utilization,
                    p0: metrics.p0, lq: metrics.lq, ls: metrics.ls,
                    wq: metrics.wq, ws: metrics.ws,
                    lambdaEffective: metrics.lambdaEffective,
                    lambdaLost: metrics.lambdaLost,
                    probWait: metrics.probWait,
                    totalLost, totalClients: logs.length,
                    elapsedTime,
                  });
                  setSaveStatus('saved');
                  setTimeout(() => setSaveStatus('idle'), 2500);
                } catch (err) {
                  console.error('[Save]', err);
                  setSaveStatus('idle');
                }
              }}
              disabled={saveStatus === 'saving'}
              className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg transition-colors font-medium shadow-lg ${
                saveStatus === 'saved'
                  ? 'bg-emerald-600 shadow-emerald-900/20 text-white'
                  : 'bg-violet-600 hover:bg-violet-700 shadow-violet-900/20 text-white'
              }`}
            >
              {saveStatus === 'saved' ? <Check size={18} /> : <Download size={18} />}
              <span className="hidden sm:inline">
                {saveStatus === 'saving' ? 'Guardando…' : saveStatus === 'saved' ? '¡Guardado!' : 'Guardar'}
              </span>
            </button>
            <button
              onClick={() => window.print()}
              className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium shadow-lg shadow-blue-900/20"
            >
              <Printer size={18} /> <span className="hidden sm:inline">Exportar PDF</span>
            </button>
            <button
              onClick={() => {
                setShowReport(false);
                setCurrentPage(1);
              }}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors border border-slate-700"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-8 sm:space-y-10 print:p-10 text-slate-300 print:text-black print:overflow-visible">

          {/* Print Header */}
          <div className="hidden print:block mb-10 border-b-2 border-slate-200 pb-6">
            <h1 className="text-4xl font-extrabold text-center text-slate-900 mb-2 uppercase tracking-tighter">Reporte de Simulación de Barbería</h1>
            <div className="flex justify-center gap-8 text-slate-600 font-medium">
              <span>Tasa Llegada (λ): {lambda}/min</span>
              <span>Tasa Servicio (μ): {mu}/min</span>
              <span>Servidores (c): {chairsCount}</span>
              {hasQueueLimit && <span>Límite (K): {kValue}</span>}
            </div>
          </div>

          {/* Métricas Globales */}
          <section>
            <div className="flex items-center gap-2 mb-6">
              <div className="h-6 w-1 bg-indigo-500 rounded-full"></div>
              <h3 className="text-xl font-bold text-white print:text-black">Métricas Analíticas (M/M/{chairsCount}{hasQueueLimit ? `/${kValue}` : ''})</h3>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
              <StatCard title="Utilización (u)" value={metrics.utilization === Infinity ? '∞' : `${(metrics.utilization * 100).toFixed(2)}%`} info="Intensidad de uso del sistema" />
              <StatCard title="Prob. Vacío (P0)" value={`${(metrics.p0 * 100).toFixed(2)}%`} info="Probabilidad de sistema ocioso" />
              <StatCard title="Prob. Espera (C)" value={`${(metrics.probWait * 100).toFixed(2)}%`} info="Probabilidad de tener que esperar" />
              <StatCard title="Clientes Perdidos" value={totalLost.toString()} info="Usuarios rebotados por cola llena" />

              <StatCard title="Long. Cola (Lq)" value={formatVal(metrics.lq)} color="text-indigo-400" />
              <StatCard title="Long. Sistema (Ls)" value={formatVal(metrics.ls)} color="text-indigo-400" />
              <StatCard title="Tiempo Cola (Wq)" value={metrics.wq === Infinity ? '∞' : (metrics.wq).toFixed(2) + ' min'} color="text-emerald-400" />
              <StatCard title="Tiempo Sistema (Ws)" value={metrics.ws === Infinity ? '∞' : (metrics.ws).toFixed(2) + ' min'} color="text-emerald-400" />

              <StatCard title="Lambda Efec." value={formatVal(metrics.lambdaEffective)} />
              <StatCard title="Lambda Perdida" value={formatVal(metrics.lambdaLost)} />
              <StatCard title="Serv. Activos" value={formatVal(metrics.avgActiveServers, 2)} />
              <StatCard title="Serv. Inactivos" value={formatVal(metrics.avgInactiveServers, 2)} />
            </div>
          </section>

          {/* Distribución de Probabilidades (Pn) */}
          <section className="bg-slate-800/30 p-6 rounded-2xl border border-slate-700/50">
            <h3 className="text-lg font-bold text-white mb-4 print:text-black flex items-center gap-2">
              Distribución de Probabilidades Teoría de Colas (Pn)
              <span className="text-xs font-normal text-slate-500 bg-slate-800 px-2 py-0.5 rounded-full border border-slate-700">Valores Estacionarios</span>
            </h3>

            <div className="overflow-x-auto rounded-xl border border-slate-700/50">
              <table className="w-full text-xs text-left text-slate-400 print:text-black">
                <thead className="bg-slate-900/50 text-slate-500 uppercase font-black tracking-widest print:bg-slate-50">
                  <tr>
                    <th className="px-4 py-2 border-b border-slate-700/50">n (Clientes)</th>
                    <th className="px-4 py-2 border-b border-slate-700/50">P(n) - Individual</th>
                    <th className="px-4 py-2 border-b border-slate-700/50">P(x ≤ n) - Acumulada</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {(() => {
                    const pnWithAcc = metrics.pn.slice(0, 15).reduce((accArr, cur) => {
                      const prevAcc = accArr.length > 0 ? accArr[accArr.length - 1].acc : 0;
                      accArr.push({ ...cur, acc: prevAcc + cur.prob });
                      return accArr;
                    }, [] as { n: number; prob: number; acc: number }[]);

                    return pnWithAcc.map((p) => (
                      <tr key={p.n} className="hover:bg-indigo-500/5 transition-colors group">
                        <td className="px-4 py-2 font-bold text-slate-300 group-hover:text-indigo-400">{p.n}</td>
                        <td className="px-4 py-2 font-mono">{formatVal(p.prob)}</td>
                        <td className="px-4 py-2 font-mono text-slate-500 group-hover:text-slate-300">{formatVal(p.acc)}</td>
                      </tr>
                    ));
                  })()}
                </tbody>
              </table>
              {metrics.pn.length > 15 && (
                <div className="px-4 py-2 bg-slate-900/20 text-[10px] text-slate-600 text-center italic">
                  Mostrando los primeros 15 estados del sistema.
                </div>
              )}
            </div>
          </section>

          {/* Registro Histórico Montecarlo */}
          <section className="pb-4">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <div className="h-6 w-1 bg-emerald-500 rounded-full"></div>
                <h3 className="text-xl font-bold text-white print:text-black">Registro Montecarlo</h3>
              </div>
              <span className="text-xs px-3 py-1 bg-slate-800 rounded-full border border-slate-700 text-slate-400">
                Reloj Virtual: {elapsedTime.toFixed(2)} min
              </span>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-700/50 bg-slate-900/50 print:border-slate-300">
              <table className="w-full text-sm text-left text-slate-400 print:text-black">
                <thead className="text-xs text-slate-300 uppercase bg-slate-800 print:bg-slate-100 print:text-black">
                  <tr>
                    <th className="px-4 sm:px-6 py-3 sm:py-4 font-bold">Ente (ID)</th>
                    <th className="px-4 sm:px-6 py-3 sm:py-4 font-bold">Inter-Llegada</th>
                    <th className="px-4 sm:px-6 py-3 sm:py-4 font-bold">Servicio (Gen)</th>
                    <th className="px-4 sm:px-6 py-3 sm:py-4 font-bold">Espera (Cola)</th>
                    <th className="px-4 sm:px-6 py-3 sm:py-4 font-bold">Tiempo Sistema</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 print:divide-slate-200">
                  {logs.length > 0 ? logs.map((log, index) => {
                    const isVisible = index >= (currentPage - 1) * itemsPerPage && index < currentPage * itemsPerPage;

                    return (
                      <tr key={log.id} className={`${isVisible ? '' : 'hidden print:table-row'} hover:bg-white/5 transition-colors group print:border-b print:border-slate-200`}>
                        <td className="px-4 sm:px-6 py-3 sm:py-4 font-mono text-indigo-400">{log.id}</td>
                        <td className="px-4 sm:px-6 py-3 sm:py-4">{log.interArrivalTime.toFixed(2)}m</td>
                        <td className="px-4 sm:px-6 py-3 sm:py-4 font-medium text-slate-200 print:text-black">{log.serviceTime.toFixed(2)}m</td>
                        <td className="px-4 sm:px-6 py-3 sm:py-4">{log.timeInQueue.toFixed(2)}m</td>
                        <td className="px-4 sm:px-6 py-3 sm:py-4 text-emerald-400 font-bold">{log.totalTimeInSystem.toFixed(2)}m</td>
                      </tr>
                    );
                  }) : (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-slate-500 italic">
                        No se han registrado observaciones en el periodo actual.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {logs.length > itemsPerPage && (
              <div className="flex items-center justify-between mt-6 px-2 print:hidden">
                <div className="text-[10px] sm:text-sm text-slate-500">
                  <span className="text-slate-300 font-bold">{((currentPage - 1) * itemsPerPage) + 1}</span>-<span className="text-slate-300 font-bold">{Math.min(currentPage * itemsPerPage, logs.length)}</span> de {logs.length}
                </div>
                <div className="flex gap-1.5 sm:gap-2">
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="flex justify-center items-center w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-slate-800 border border-slate-700 text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-700 transition-all active:scale-95"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="flex justify-center items-center w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-slate-800 border border-slate-700 text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-700 transition-all active:scale-95"
                  >
                    <ChevronRight size={18} />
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

function StatCard({ title, value, color = "text-white", info }: { title: string, value: string | number, color?: string, info?: string }) {
  return (
    <div className="bg-slate-800/40 border border-slate-700/50 p-3 sm:p-5 rounded-2xl transition-all hover:bg-slate-800/60 hover:shadow-xl hover:shadow-black/20 group relative print:border-slate-300 print:bg-white">
      <h4 className="text-[9px] sm:text-[10px] font-extrabold text-slate-500 uppercase tracking-widest mb-1 group-hover:text-slate-400 transition-colors print:text-slate-600">{title}</h4>
      <p className={`text-xl sm:text-2xl font-black ${color} print:text-black tracking-tight`}>{value}</p>
      {info && (
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity cursor-help print:hidden">
          <div className="relative group/tooltip">
            <Info size={12} className="text-slate-600" />
            <div className="absolute bottom-full right-0 mb-2 w-32 p-2 bg-slate-950 text-[10px] text-slate-400 rounded-lg shadow-2xl border border-slate-800 pointer-events-none z-50">
              {info}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

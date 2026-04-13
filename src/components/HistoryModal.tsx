import { useState, useEffect, useCallback } from 'react';
import { X, Trash2, Clock, ChevronLeft, ChevronRight, AlertCircle, Database } from 'lucide-react';
import { getAllReports, deleteReport } from '../db/reportRepository';
import type { SimulationReport } from '../db/types';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function HistoryModal({ open, onClose }: Props) {
  const [reports, setReports] = useState<SimulationReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const itemsPerPage = 6;
  const totalPages = Math.max(1, Math.ceil(reports.length / itemsPerPage));

  const loadReports = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAllReports();
      setReports(data);
    } catch (err) {
      setError('No se pudo cargar el historial. Verifica la compatibilidad del navegador.');
      console.error('[History]', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open) {
      loadReports();
      setCurrentPage(1);
      setExpandedId(null);
    }
  }, [open, loadReports]);

  const handleDelete = async (id: number) => {
    try {
      setDeletingId(id);
      await deleteReport(id);
      setReports((prev) => prev.filter((r) => r.id !== id));
      if (expandedId === id) setExpandedId(null);
    } catch (err) {
      console.error('[History] Error eliminando reporte:', err);
    } finally {
      setDeletingId(null);
    }
  };

  if (!open) return null;

  const paged = reports.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const fmtDate = (iso: string) => {
    try {
      const d = new Date(iso);
      return d.toLocaleDateString('es-VE', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  const fmtVal = (v: number, decimals = 4) =>
    v === Infinity ? '∞' : v.toFixed(decimals);

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-3xl max-h-[90vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col">

        {/* Header */}
        <div className="flex justify-between items-center p-4 sm:p-6 border-b border-slate-800 shrink-0 bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-violet-500/20 text-violet-400 rounded-lg">
              <Database size={20} />
            </div>
            <div>
              <h2 className="text-lg sm:text-2xl font-bold text-white">Historial de Simulaciones</h2>
              <p className="text-xs text-slate-500">{reports.length} registros guardados</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors border border-slate-700"
          >
            <X size={24} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3">

          {loading && (
            <div className="flex flex-col items-center justify-center py-20 text-slate-500 gap-3">
              <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
              <span className="text-sm">Cargando historial…</span>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
              <AlertCircle size={20} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {!loading && !error && reports.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-slate-500 gap-3">
              <Database size={40} className="text-slate-700" />
              <p className="text-sm">No hay simulaciones guardadas aún.</p>
              <p className="text-xs text-slate-600">Ejecuta una simulación y presiona "Guardar" en el reporte.</p>
            </div>
          )}

          {!loading && paged.map((report) => (
            <div
              key={report.id}
              className="bg-slate-800/40 border border-slate-700/50 rounded-xl overflow-hidden transition-all hover:border-slate-600/50 group"
            >
              {/* Summary row */}
              <div
                className="flex items-center justify-between p-4 cursor-pointer select-none"
                onClick={() => setExpandedId(expandedId === report.id ? null : report.id!)}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="shrink-0 p-2 bg-slate-700/50 rounded-lg text-slate-400">
                    <Clock size={16} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">
                      M/M/{report.chairsCount}{report.hasQueueLimit ? `/${report.queueLimit + report.chairsCount}` : ''}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      λ={report.lambda} · μ={report.mu} · {fmtDate(report.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="hidden sm:inline-block text-[10px] px-2 py-0.5 bg-emerald-500/10 text-emerald-400 rounded-full border border-emerald-500/20 font-mono">
                    {report.totalClients} clientes
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (report.id != null) handleDelete(report.id);
                    }}
                    disabled={deletingId === report.id}
                    className="p-1.5 text-slate-600 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors disabled:opacity-30"
                    title="Eliminar"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              {/* Expanded details */}
              {expandedId === report.id && (
                <div className="px-4 pb-4 pt-0 border-t border-slate-700/30">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3">
                    <MiniStat label="Utilización" value={`${(report.utilization * 100).toFixed(2)}%`} />
                    <MiniStat label="P0" value={`${(report.p0 * 100).toFixed(2)}%`} />
                    <MiniStat label="Lq" value={fmtVal(report.lq)} />
                    <MiniStat label="Ls" value={fmtVal(report.ls)} />
                    <MiniStat label="Wq" value={`${fmtVal(report.wq, 2)} min`} />
                    <MiniStat label="Ws" value={`${fmtVal(report.ws, 2)} min`} />
                    <MiniStat label="λ Efectiva" value={fmtVal(report.lambdaEffective)} />
                    <MiniStat label="Perdidos" value={report.totalLost.toString()} />
                    <MiniStat label="Prob. Espera" value={`${(report.probWait * 100).toFixed(2)}%`} />
                    <MiniStat label="Tiempo Total" value={`${report.elapsedTime.toFixed(2)} min`} />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Pagination */}
        {reports.length > itemsPerPage && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-slate-800 shrink-0 bg-slate-900">
            <span className="text-xs text-slate-500">
              Página <span className="text-slate-300 font-bold">{currentPage}</span> de {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="flex justify-center items-center w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-700 transition-all active:scale-95"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="flex justify-center items-center w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-700 transition-all active:scale-95"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-slate-900/50 border border-slate-700/30 p-2.5 rounded-lg">
      <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-0.5">{label}</p>
      <p className="text-sm font-black text-white tracking-tight">{value}</p>
    </div>
  );
}

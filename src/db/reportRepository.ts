import { getDB } from './database';
import type { SimulationReport } from './types';

// ── helpers ──────────────────────────────────────────────

interface RawRow {
  id: number;
  created_at: string;
  lambda: number;
  mu: number;
  chairs_count: number;
  has_queue_limit: number;
  queue_limit: number;
  utilization: number;
  p0: number;
  lq: number;
  ls: number;
  wq: number;
  ws: number;
  lambda_effective: number;
  lambda_lost: number;
  prob_wait: number;
  total_lost: number;
  total_clients: number;
  elapsed_time: number;
}

function rowToReport(r: RawRow): SimulationReport {
  return {
    id: r.id,
    createdAt: r.created_at,
    lambda: r.lambda,
    mu: r.mu,
    chairsCount: r.chairs_count,
    hasQueueLimit: !!r.has_queue_limit,
    queueLimit: r.queue_limit,
    utilization: r.utilization,
    p0: r.p0,
    lq: r.lq,
    ls: r.ls,
    wq: r.wq,
    ws: r.ws,
    lambdaEffective: r.lambda_effective,
    lambdaLost: r.lambda_lost,
    probWait: r.prob_wait,
    totalLost: r.total_lost,
    totalClients: r.total_clients,
    elapsedTime: r.elapsed_time,
  };
}

// ── CRUD ─────────────────────────────────────────────────

export async function saveReport(data: Omit<SimulationReport, 'id' | 'createdAt'>): Promise<number> {
  const db = await getDB();

  const sql = `
    INSERT INTO simulation_reports
      (lambda, mu, chairs_count, has_queue_limit, queue_limit,
       utilization, p0, lq, ls, wq, ws,
       lambda_effective, lambda_lost, prob_wait,
       total_lost, total_clients, elapsed_time)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  const bind = [
    data.lambda, data.mu, data.chairsCount,
    data.hasQueueLimit ? 1 : 0, data.queueLimit,
    data.utilization, data.p0, data.lq, data.ls, data.wq, data.ws,
    data.lambdaEffective, data.lambdaLost, data.probWait,
    data.totalLost, data.totalClients, data.elapsedTime,
  ];

  await db('exec', { sql, bind });

  const res = await db('exec', {
    sql: 'SELECT last_insert_rowid() AS id',
    returnValue: 'resultRows',
    rowMode: 'object',
  }) as { result: { resultRows: { id: number }[] } };

  return res.result.resultRows[0].id;
}

export async function getAllReports(): Promise<SimulationReport[]> {
  const db = await getDB();

  const res = await db('exec', {
    sql: 'SELECT * FROM simulation_reports ORDER BY created_at DESC',
    returnValue: 'resultRows',
    rowMode: 'object',
  }) as { result: { resultRows: RawRow[] } };

  return (res.result.resultRows || []).map(rowToReport);
}

export async function getReportById(id: number): Promise<SimulationReport | null> {
  const db = await getDB();

  const res = await db('exec', {
    sql: 'SELECT * FROM simulation_reports WHERE id = ?',
    bind: [id],
    returnValue: 'resultRows',
    rowMode: 'object',
  }) as { result: { resultRows: RawRow[] } };

  const rows = res.result.resultRows || [];
  return rows.length > 0 ? rowToReport(rows[0]) : null;
}

export async function deleteReport(id: number): Promise<void> {
  const db = await getDB();
  await db('exec', { sql: 'DELETE FROM simulation_reports WHERE id = ?', bind: [id] });
}

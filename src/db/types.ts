export interface SimulationReport {
  id?: number;
  createdAt: string;

  // Parámetros de entrada
  lambda: number;
  mu: number;
  chairsCount: number;
  hasQueueLimit: boolean;
  queueLimit: number;

  // Métricas de salida
  utilization: number;
  p0: number;
  lq: number;
  ls: number;
  wq: number;
  ws: number;
  lambdaEffective: number;
  lambdaLost: number;
  probWait: number;
  totalLost: number;
  totalClients: number;
  elapsedTime: number;
}

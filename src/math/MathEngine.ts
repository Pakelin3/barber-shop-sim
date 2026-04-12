// MathEngine.ts - Implementación de Teoría de Colas (Basada en QueueFlow)

export interface QueuingMetrics {
  rho: number;
  utilization: number;
  p0: number;
  pn: { n: number; prob: number }[];
  lq: number;
  ls: number;
  wq: number;
  ws: number;
  lambdaEffective: number;
  lambdaLost: number;
  avgActiveServers: number;
  avgInactiveServers: number;
  probWait: number; // Probabilidad de esperar (C)
  probNoWait: number; // Probabilidad de no esperar (C*)
}

// Función factorial
export const factorial = (n: number): number => {
  if (n === 0 || n === 1) return 1;
  let result = 1;
  for (let i = 2; i <= n; i++) result *= i;
  return result;
};

export const calculateMMC = (lambda: number, mu: number, c: number, limitK: number | null): QueuingMetrics => {
  const rho = lambda / mu; // Relación lambda/mu (intensidad de tráfico)
  const utilization = lambda / (c * mu); // Factor de utilización (u)

  let p0 = 0;
  let lq = 0;
  let ls = 0;
  let wq = 0;
  let ws = 0;
  let lambdaEffective = lambda;
  let lambdaLost = 0;
  const pn: { n: number; prob: number }[] = [];

  if (limitK === null) {
    // --- Modelos Infinitos (M/M/c) ---
    if (utilization >= 1) {
      return {
        rho, utilization, p0: 0, pn: [], lq: Infinity, ls: Infinity, wq: Infinity, ws: Infinity,
        lambdaEffective, lambdaLost: 0, avgActiveServers: c, avgInactiveServers: 0,
        probWait: 1, probNoWait: 0
      };
    }

    if (c === 1) {
      // M/M/1:DG/∞/∞
      p0 = 1 - utilization;
      ls = utilization / (1 - utilization);
      lq = Math.pow(utilization, 2) / (1 - utilization);
      ws = 1 / (mu - lambda);
      wq = utilization / (mu - lambda);
    } else {
      // M/M/c:DG/∞/∞
      let sum = 0;
      for (let n = 0; n < c; n++) {
        sum += Math.pow(rho, n) / factorial(n);
      }
      p0 = 1 / (sum + (Math.pow(rho, c) / (factorial(c) * (1 - utilization))));
      
      lq = (p0 * Math.pow(rho, c) * utilization) / (factorial(c) * Math.pow(1 - utilization, 2));
      ls = lq + rho;
      wq = lq / lambda;
      ws = wq + (1 / mu);
    }

    // Generar distribución de probabilidades (hasta n=40 para el reporte o convergencia)
    for (let n = 0; n <= 40; n++) {
      let prob = 0;
      if (c === 1) {
        prob = (1 - utilization) * Math.pow(utilization, n);
      } else {
        if (n < c) {
          prob = (Math.pow(rho, n) / factorial(n)) * p0;
        } else {
          prob = (Math.pow(rho, n) / (factorial(c) * Math.pow(c, n - c))) * p0;
        }
      }
      pn.push({ n, prob });
      if (prob < 0.0001 && n > c) break;
    }

  } else {
    // --- Modelos Finitos (M/M/c/K) ---
    const K = limitK; // Capacidad del sistema

    if (c === 1) {
      // M/M/1:DG/K/∞
      if (utilization === 1) {
        p0 = 1 / (K + 1);
        ls = K / 2;
      } else {
        p0 = (1 - utilization) / (1 - Math.pow(utilization, K + 1));
        ls = (utilization * (1 - (K + 1) * Math.pow(utilization, K) + K * Math.pow(utilization, K + 1))) / ((1 - utilization) * (1 - Math.pow(utilization, K + 1)));
      }
      
      for (let i = 0; i <= K; i++) {
        const prob = utilization === 1 ? 1 / (K + 1) : p0 * Math.pow(utilization, i);
        pn.push({ n: i, prob });
      }
      lq = ls - (1 - p0);

    } else {
      // M/M/c:DG/K/∞
      let sum = 0;
      for (let n = 0; n <= c; n++) {
        sum += Math.pow(rho, n) / factorial(n);
      }
      
      let sum2 = 0;
      if (utilization !== 1) {
        sum2 = (Math.pow(rho, c) / factorial(c)) * utilization * ((1 - Math.pow(utilization, K - c)) / (1 - utilization));
      } else {
        sum2 = (Math.pow(rho, c) / factorial(c)) * (K - c);
      }
      
      p0 = 1 / (sum + sum2);

      for (let n = 0; n <= K; n++) {
        let prob = 0;
        if (n < c) {
          prob = (Math.pow(rho, n) / factorial(n)) * p0;
        } else {
          prob = (Math.pow(rho, n) / (factorial(c) * Math.pow(c, n - c))) * p0;
        }
        pn.push({ n, prob });
      }

      if (utilization !== 1) {
        lq = (p0 * Math.pow(rho, c) * utilization) / (factorial(c) * Math.pow(1 - utilization, 2)) * 
             (1 - Math.pow(utilization, K - c) - (K - c) * Math.pow(utilization, K - c) * (1 - utilization));
      } else {
        lq = (p0 * Math.pow(rho, c)) / (factorial(c)) * ((K - c) * (K - c + 1) / 2);
      }
      
      // Cálculo de Ls para multiservidor finito
      let expectedService = 0;
      for (let n = 0; n < c; n++) expectedService += n * pn[n].prob;
      let sumPns = 0;
      for (let n = c; n <= K; n++) sumPns += pn[n].prob;
      expectedService += c * sumPns;
      
      ls = lq + expectedService;
    }

    const pK = pn[K] ? pn[K].prob : 0;
    lambdaEffective = lambda * (1 - pK);
    lambdaLost = lambda - lambdaEffective;
    
    ws = ls / lambdaEffective;
    wq = lq / lambdaEffective;
  }

  // Métricas comunes finales
  const probWait = pn.filter(p => p.n >= c).reduce((sum, p) => sum + p.prob, 0);
  const probNoWait = 1 - probWait;
  const avgActiveServers = ls - lq;
  const avgInactiveServers = c > avgActiveServers ? c - avgActiveServers : 0;

  return {
    rho, utilization, p0, pn, lq, ls, wq, ws,
    lambdaEffective, lambdaLost, avgActiveServers, avgInactiveServers,
    probWait, probNoWait
  };
};

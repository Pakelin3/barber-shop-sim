import { sqlite3Worker1Promiser } from '@sqlite.org/sqlite-wasm';

type Promiser = (type: string, args?: Record<string, unknown>) => Promise<Record<string, unknown>>;

let promiserInstance: Promiser | null = null;
let initPromise: Promise<Promiser> | null = null;

const DB_NAME = 'file:barber_sim.sqlite3?vfs=opfs';

const CREATE_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS simulation_reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at TEXT NOT NULL DEFAULT (datetime('now','localtime')),
    lambda REAL NOT NULL,
    mu REAL NOT NULL,
    chairs_count INTEGER NOT NULL,
    has_queue_limit INTEGER NOT NULL DEFAULT 0,
    queue_limit INTEGER NOT NULL DEFAULT 0,
    utilization REAL NOT NULL,
    p0 REAL NOT NULL,
    lq REAL NOT NULL,
    ls REAL NOT NULL,
    wq REAL NOT NULL,
    ws REAL NOT NULL,
    lambda_effective REAL NOT NULL,
    lambda_lost REAL NOT NULL,
    prob_wait REAL NOT NULL,
    total_lost INTEGER NOT NULL DEFAULT 0,
    total_clients INTEGER NOT NULL DEFAULT 0,
    elapsed_time REAL NOT NULL DEFAULT 0
  );
`;

async function initDB(): Promise<Promiser> {
  if (promiserInstance) return promiserInstance;

  const promiser = await new Promise<Promiser>((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('SQLite init timeout')), 15000);

    sqlite3Worker1Promiser({
      onready: (p: Promiser) => {
        clearTimeout(timeout);
        resolve(p);
      },
    });
  });

  try {
    await promiser('open', { filename: DB_NAME });
  } catch {
    // OPFS no disponible — fallback a memoria
    console.warn('[DB] OPFS no disponible, usando base de datos en memoria (los datos no persistirán).');
    await promiser('open', { filename: ':memory:' });
  }

  await promiser('exec', { sql: CREATE_TABLE_SQL });

  promiserInstance = promiser;
  return promiser;
}

/**
 * Punto de entrada único para obtener la conexión a la DB.
 * Se inicializa una sola vez (singleton).
 */
export function getDB(): Promise<Promiser> {
  if (!initPromise) {
    initPromise = initDB().catch((err) => {
      initPromise = null; // Permitir reintentos
      throw err;
    });
  }
  return initPromise;
}

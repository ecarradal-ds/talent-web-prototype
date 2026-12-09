import { MongoClient, type Db } from 'mongodb'

// Una sola conexión por proceso (en desarrollo sobrevive a las recargas de Next).
const global_ = globalThis as unknown as { _mongo?: Promise<MongoClient> }

export function db(): Promise<Db> {
  const uri = process.env.MONGODB_URI
  if (!uri) throw new Error('Falta MONGODB_URI (copia .env.example a .env.local)')
  global_._mongo ??= new MongoClient(uri, { maxPoolSize: 5 }).connect()
  return global_._mongo.then(c => c.db())
}

/** Colecciones del prototipo. Las dos apps usan la misma base; cada una escribe solo lo suyo. */
export const COL = {
  /** Estado de Chamba (lo que antes vivía en localStorage). */
  estado: 'chamba_estado',
  /** Puente con Chamba: doc `web` (lo escribe People) y doc `chamba` (lo escribe Chamba, aquí). */
  puente: 'puente',
} as const

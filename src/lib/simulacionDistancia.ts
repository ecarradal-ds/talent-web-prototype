'use client'

import { useSyncExternalStore } from 'react'
import { CLAVE_SIMULACION, leerSimulacion, type SimulacionDistancia } from '@/data/vacantes'

// Vive en localStorage y se entera al instante en otras pestañas.
const oyentes = new Set<() => void>()
const suscribir = (f: () => void) => { oyentes.add(f); return () => { oyentes.delete(f) } }
if (typeof window !== 'undefined') window.addEventListener('storage', e => { if (e.key === CLAVE_SIMULACION) oyentes.forEach(f => f()) })

export function elegirSimulacion(v: SimulacionDistancia) {
  try { if (v === 'real') localStorage.removeItem(CLAVE_SIMULACION); else localStorage.setItem(CLAVE_SIMULACION, v) } catch { /* modo privado */ }
  oyentes.forEach(f => f())
}

/** La distancia que se simula (o «real»). Úsalo en cada pantalla que muestre o mande distancias. */
export const useSimulacionDistancia = () => useSyncExternalStore(suscribir, leerSimulacion, () => 'real' as SimulacionDistancia)

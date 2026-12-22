'use client'

// «Tienes una acción pendiente»: lo que RH le pide a la persona desde People (corregir un documento del ingreso,
// actualizar uno de su expediente o contestar la encuesta de salida). Llega en su proceso del puente
// (`ProcesoPuente.acciones`) y lo que ella hace se guarda aquí, por id de la acción; `PuenteWeb` lo manda de regreso
// (documentos en `documentos.resueltas`, encuestas en `encuestas`). Clave compartida en la base: así cualquier
// teléfono que publique lo lleva, y la acción no vuelve a salir aunque RH tarde en recibirla.

import { useSyncExternalStore } from 'react'
import { procesoWeb, type AccionPuente } from './puente'
import type { Proceso } from '@/data/procesos'

export interface AccionHecha {
  /** Id del proceso (su postulación `s-…`). */
  proceso: string
  tipo: AccionPuente['tipo']
  documento?: string
  /** Nombre del archivo que volvió a subir. */
  archivo?: string
  respuestas?: string[]
  ms: number
}

const CLAVE = 'chamba-acciones'
const VACIO: Record<string, AccionHecha> = {}
const oyentes = new Set<() => void>()
// También escucha `storage`: lo que llega de la base (sincronia) o de otra pestaña.
const suscribir = (f: () => void) => {
  oyentes.add(f)
  window.addEventListener('storage', f)
  return () => { oyentes.delete(f); window.removeEventListener('storage', f) }
}
let cache: { crudo: string | null; valor: Record<string, AccionHecha> } = { crudo: null, valor: VACIO }

function leer(): Record<string, AccionHecha> {
  let crudo: string | null = null
  try { crudo = localStorage.getItem(CLAVE) } catch { crudo = null }
  if (crudo !== cache.crudo) {
    let valor = VACIO
    try { const m = crudo ? JSON.parse(crudo) : {}; if (m && typeof m === 'object' && !Array.isArray(m)) valor = m as Record<string, AccionHecha> } catch { valor = VACIO }
    cache = { crudo, valor }
  }
  return cache.valor
}

export function marcarHecha(accionId: string, hecha: Omit<AccionHecha, 'ms'>) {
  const m = { ...leer(), [accionId]: { ...hecha, ms: Date.now() } }
  try { localStorage.setItem(CLAVE, JSON.stringify(m)) } catch { /* modo privado */ }
  oyentes.forEach(f => f())
}

export const useAccionesHechas = () => useSyncExternalStore(suscribir, leer, () => VACIO)
/** Para `PuenteWeb`, fuera de React. */
export const accionesHechas = () => leer()

export interface AccionPendiente { proceso: Proceso; accion: AccionPuente }

/** Lo que RH le pidió en cualquiera de sus procesos y todavía no hace. */
export function pendientesDe(procesos: Proceso[], hechas: Record<string, AccionHecha>): AccionPendiente[] {
  return procesos.flatMap(proceso => (procesoWeb(proceso)?.acciones ?? [])
    .filter(a => !hechas[a.id])
    .map(accion => ({ proceso, accion })))
}

/** El título de la tarjeta, en palabras de la persona. */
export function tituloAccion(a: AccionPuente): string {
  const doc = a.nombreDocumento ?? 'tu documento'
  if (a.tipo === 'encuesta-salida') return 'Contesta tu encuesta de salida'
  if (a.tipo === 'actualizar-documento') return `Actualiza tu ${doc}`
  return `Vuelve a subir tu ${doc}`
}

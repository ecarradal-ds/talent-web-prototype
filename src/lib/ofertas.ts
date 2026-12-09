'use client'

import { useSyncExternalStore } from 'react'
import type { Rechazo } from '@/data/procesos'

/** Qué contestó la persona a una oferta. Sin backend, se queda en este teléfono. */
export interface Respuesta {
  /** Id del proceso al que contestó. */
  id: string
  valor: 'acepto' | 'no-puedo'
  /** Solo cuando no puede: por qué. */
  motivo?: string
  /** aaaa-mm-dd */
  fecha: string
  /** Cuándo contestó, al milisegundo: sirve para ordenar lo que pasó el mismo día. */
  ms?: number
}

/** Las razones que suele haber para no poder. La última deja escribir la suya. */
export const MOTIVOS = [
  'Ya encontré otro trabajo',
  'Me queda muy lejos',
  'El sueldo es bajo',
  'El horario no me funciona',
  'Otra razón',
]

const CLAVE = 'chamba-ofertas'
const VACIO: Respuesta[] = []
const oyentes = new Set<() => void>()
// También escucha `storage`: así se entera de lo que llega de la base (src/lib/sincronia.ts) o de otra pestaña.
const suscribir = (f: () => void) => {
  oyentes.add(f)
  window.addEventListener('storage', f)
  return () => { oyentes.delete(f); window.removeEventListener('storage', f) }
}

let cache: { crudo: string | null; valor: Respuesta[] } = { crudo: null, valor: VACIO }

function leer(): Respuesta[] {
  let crudo: string | null = null
  try { crudo = localStorage.getItem(CLAVE) } catch { crudo = null }
  if (crudo !== cache.crudo) {
    let valor: Respuesta[] = VACIO
    if (crudo) {
      try {
        const lista = JSON.parse(crudo) as Respuesta[]
        if (Array.isArray(lista)) valor = lista.filter(r => r && r.id && r.valor)
      } catch { valor = VACIO }
    }
    cache = { crudo, valor }
  }
  return cache.valor
}

const hoy = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function contestarOferta(id: string, valor: Respuesta['valor'], motivo?: string) {
  const nueva: Respuesta = { id, valor, motivo, fecha: hoy(), ms: Date.now() }
  try {
    localStorage.setItem(CLAVE, JSON.stringify([...leer().filter(r => r.id !== id), nueva]))
  } catch { /* modo privado */ }
  oyentes.forEach(f => f())
}

/** Olvidar lo que contestó, para poder volver a enseñar la oferta. */
export function borrarRespuesta(id: string) {
  try { localStorage.setItem(CLAVE, JSON.stringify(leer().filter(r => r.id !== id))) } catch { /* modo privado */ }
  oyentes.forEach(f => f())
}

/** Vacío en el servidor y durante la hidratación; ya en el cliente, lo guardado. */
export const useRespuestas = () => useSyncExternalStore(suscribir, leer, () => VACIO)

export const respuestaDe = (respuestas: Respuesta[], id: string) =>
  respuestas.find(r => r.id === id)

/**
 * Decir que no también cierra el proceso, así que se cuenta igual que un rechazo: con su
 * fecha, su motivo y la puerta abierta para otra vacante.
 */
export function finPorNoAceptar(r: Respuesta): Rechazo {
  return {
    fecha: r.fecha,
    mensaje: r.motivo
      ? `Nos dijiste que no podías: ${r.motivo.toLowerCase()}.`
      : 'Nos dijiste que no podías con esta oferta.',
    sugerencia: 'Puedes postularte a otra vacante cuando quieras; esto no te cierra ninguna puerta.',
    quien: 'tu',
  }
}

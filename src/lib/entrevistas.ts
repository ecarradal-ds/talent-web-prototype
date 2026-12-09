'use client'

import { useSyncExternalStore } from 'react'

/**
 * Qué entrevista aceptó la persona, por proceso. Se guarda el día y la hora aceptados: si RH la
 * mueve, lo aceptado antes ya no cuenta y tiene que aceptar de nuevo. Sin backend, queda en este teléfono.
 */
const CLAVE = 'chamba-entrevistas'
const VACIO: Record<string, string> = {}
const oyentes = new Set<() => void>()
// También escucha `storage`: así se entera de lo que llega de la base (src/lib/sincronia.ts) o de otra pestaña.
const suscribir = (f: () => void) => {
  oyentes.add(f)
  window.addEventListener('storage', f)
  return () => { oyentes.delete(f); window.removeEventListener('storage', f) }
}

let cache: { crudo: string | null; valor: Record<string, string> } = { crudo: null, valor: VACIO }

function leer(): Record<string, string> {
  let crudo: string | null = null
  try { crudo = localStorage.getItem(CLAVE) } catch { crudo = null }
  if (crudo !== cache.crudo) {
    let valor = VACIO
    if (crudo) {
      try {
        const m = JSON.parse(crudo) as Record<string, string>
        if (m && typeof m === 'object' && !Array.isArray(m)) valor = m
      } catch { valor = VACIO }
    }
    cache = { crudo, valor }
  }
  return cache.valor
}

/** El mismo identificador que usa la web: día y hora. */
export const claveEntrevista = (e: { fecha: string; hora: string }) => `${e.fecha}|${e.hora}`

export function aceptarEntrevista(proceso: string, clave: string) {
  try { localStorage.setItem(CLAVE, JSON.stringify({ ...leer(), [proceso]: clave })) } catch { /* modo privado */ }
  oyentes.forEach(f => f())
}

/** Si la persona ya aceptó esta entrevista en particular. */
export const yaAcepto = (m: Record<string, string>, proceso: string, clave: string) => m[proceso] === clave

export const useEntrevistasAceptadas = () => useSyncExternalStore(suscribir, leer, () => VACIO)

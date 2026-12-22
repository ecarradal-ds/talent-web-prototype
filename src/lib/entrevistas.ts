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

// «No puedo en esa fecha»: a qué propuesta le contestó y cuándo sí puede. Cuando RH manda otra, deja de contar.
export interface PideOtraFecha { clave: string; cuandoPuede?: string; ms: number }
const CLAVE_OTRA = 'chamba-reagendar'
const SIN_PEDIDOS: Record<string, PideOtraFecha> = {}
let cacheOtra: { crudo: string | null; valor: Record<string, PideOtraFecha> } = { crudo: null, valor: SIN_PEDIDOS }

function leerOtra(): Record<string, PideOtraFecha> {
  let crudo: string | null = null
  try { crudo = localStorage.getItem(CLAVE_OTRA) } catch { crudo = null }
  if (crudo !== cacheOtra.crudo) {
    let valor = SIN_PEDIDOS
    try { const m = crudo ? JSON.parse(crudo) : null; if (m && typeof m === 'object' && !Array.isArray(m)) valor = m as Record<string, PideOtraFecha> } catch { valor = SIN_PEDIDOS }
    cacheOtra = { crudo, valor }
  }
  return cacheOtra.valor
}

/** El mismo identificador que usa People: día, hora y cuándo la mandó RH (puede repetir día y hora). */
export const clavePropuesta = (e: { fecha: string; hora: string; propuesta?: number }) => `${claveEntrevista(e)}|${e.propuesta ?? 0}`

export function pedirOtraFecha(proceso: string, clave: string, cuandoPuede?: string) {
  try {
    localStorage.setItem(CLAVE_OTRA, JSON.stringify({ ...leerOtra(), [proceso]: { clave, cuandoPuede: cuandoPuede?.trim() || undefined, ms: Date.now() } }))
    // Si ya la había aceptado, ese «Acepto» deja de contar.
    const aceptadas = { ...leer() }
    delete aceptadas[proceso]
    localStorage.setItem(CLAVE, JSON.stringify(aceptadas))
  } catch { /* modo privado */ }
  oyentes.forEach(f => f())
}

export const usePideOtraFecha = () => useSyncExternalStore(suscribir, leerOtra, () => SIN_PEDIDOS)

/** Si ya avisó que no puede en la fecha que está propuesta hoy. */
export const pidioOtraFecha = (m: Record<string, PideOtraFecha>, proceso: string, e: { fecha: string; hora: string; propuesta?: number; estado?: string }) =>
  e.estado === 'reagendar' || m[proceso]?.clave === clavePropuesta(e)

'use client'

import { useSyncExternalStore } from 'react'
import { pasosChamba, type Paso } from '@/data/procesos'
import { borrarRespuesta } from './ofertas'
import { reabrirProceso } from './cierre'

/**
 * Herramienta de prototipo: mover un proceso de etapa a mano, para poder enseñar el recorrido
 * completo sin tocar los datos de ejemplo. Se va cuando las etapas vengan de un backend.
 *
 * Se guarda la etapa y **cuándo** se puso: el cuándo es lo que permite saber si una
 * postulación nueva llegó antes o después de que quedara en otra vacante.
 */
export interface EtapaPuesta { etapa: Paso; ms: number }

const CLAVE = 'chamba-etapas'
const VACIO: Record<string, EtapaPuesta> = {}
const oyentes = new Set<() => void>()
// También escucha `storage`: así se entera de lo que llega de la base (src/lib/sincronia.ts) o de otra pestaña.
const suscribir = (f: () => void) => {
  oyentes.add(f)
  window.addEventListener('storage', f)
  return () => { oyentes.delete(f); window.removeEventListener('storage', f) }
}

let cache: { crudo: string | null; valor: Record<string, EtapaPuesta> } = { crudo: null, valor: VACIO }

function leer(): Record<string, EtapaPuesta> {
  let crudo: string | null = null
  try { crudo = localStorage.getItem(CLAVE) } catch { crudo = null }
  if (crudo !== cache.crudo) {
    let valor = VACIO
    if (crudo) {
      try {
        const m = JSON.parse(crudo) as Record<string, EtapaPuesta | Paso>
        if (m && typeof m === 'object') {
          // Lo guardado antes era solo la etapa; se lee igual, sin cuándo.
          valor = Object.fromEntries(Object.entries(m).map(([id, v]) =>
            [id, typeof v === 'string' ? { etapa: v, ms: 0 } : v]))
        }
      } catch { valor = VACIO }
    }
    cache = { crudo, valor }
  }
  return cache.valor
}

const escribir = (m: Record<string, EtapaPuesta>) => {
  try { localStorage.setItem(CLAVE, JSON.stringify(m)) } catch { /* modo privado */ }
  oyentes.forEach(f => f())
}

/** Mover la etapa borra lo contestado a la oferta y reabre el proceso: las flechas mandan. */
export function fijarEtapa(id: string, etapa: Paso) {
  escribir({ ...leer(), [id]: { etapa, ms: Date.now() } })
  borrarRespuesta(id)
  reabrirProceso(id)
}

export function soltarEtapa(id: string) {
  const m = { ...leer() }
  delete m[id]
  escribir(m)
  borrarRespuesta(id)
  reabrirProceso(id)
}

/** Vacío en el servidor y durante la hidratación; ya en el cliente, lo guardado. */
export const useEtapas = () => useSyncExternalStore(suscribir, leer, () => VACIO)

export const etapaForzada = (m: Record<string, EtapaPuesta>, id: string): Paso | undefined => m[id]?.etapa

/** Cuándo se movió a esa etapa, si se movió en este teléfono. */
export const cuandoSePuso = (m: Record<string, EtapaPuesta>, id: string): number | undefined =>
  m[id]?.ms || undefined

/** La etapa de al lado, o la misma si ya está en la orilla. */
export function etapaVecina(etapa: Paso, paso: 1 | -1): Paso {
  const i = pasosChamba.findIndex(e => e.id === etapa)
  const j = Math.min(pasosChamba.length - 1, Math.max(0, i + paso))
  return pasosChamba[j].id
}

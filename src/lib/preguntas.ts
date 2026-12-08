'use client'

import { useSyncExternalStore } from 'react'

/**
 * Lo que la persona quiso preguntar antes de contestar su oferta. No toda duda es un «no»:
 * muchas veces es «¿el horario se puede recorrer?», y si la única salida visible fuera «No
 * puedo», se perderían contrataciones que sí se podían dar.
 *
 * Sin backend viven en este teléfono; el tablero las lee de ahí para enseñar que le llegan a
 * quien recluta.
 */
export interface Pregunta {
  /** Id del proceso sobre el que pregunta. */
  id: string
  texto: string
  /** aaaa-mm-dd */
  fecha: string
}

const CLAVE = 'chamba-preguntas'
const VACIO: Pregunta[] = []
const oyentes = new Set<() => void>()
const suscribir = (f: () => void) => { oyentes.add(f); return () => { oyentes.delete(f) } }

// Si pregunta en una pestaña, el tablero abierto en otra se entera al instante.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', e => {
    if (e.key === CLAVE) oyentes.forEach(f => f())
  })
}

let cache: { crudo: string | null; valor: Pregunta[] } = { crudo: null, valor: VACIO }

function leer(): Pregunta[] {
  let crudo: string | null = null
  try { crudo = localStorage.getItem(CLAVE) } catch { crudo = null }
  if (crudo !== cache.crudo) {
    let valor: Pregunta[] = VACIO
    if (crudo) {
      try {
        const lista = JSON.parse(crudo) as Pregunta[]
        if (Array.isArray(lista)) valor = lista.filter(p => p && p.id && p.texto)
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

/** Preguntar no contesta la oferta: el proceso se queda donde está, esperando respuesta. */
export function preguntarARH(id: string, texto: string) {
  const nueva: Pregunta = { id, texto: texto.trim(), fecha: hoy() }
  if (!nueva.texto) return
  try { localStorage.setItem(CLAVE, JSON.stringify([...leer(), nueva])) } catch { /* modo privado */ }
  oyentes.forEach(f => f())
}

export const usePreguntas = () => useSyncExternalStore(suscribir, leer, () => VACIO)

/** Las que mandó sobre un proceso, de la más vieja a la más reciente. */
export const preguntasDe = (lista: Pregunta[], id: string) => lista.filter(p => p.id === id)

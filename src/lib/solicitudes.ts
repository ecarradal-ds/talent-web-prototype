'use client'

import { useSyncExternalStore } from 'react'
import { formatoTelefono, soloDigitos } from '@/data/usuario'
import { sedes } from '@/data/catalogos'
import { puestos, type Candidato } from '@/data/personas'

/**
 * Las solicitudes que esta persona mandó desde este teléfono. En el prototipo no hay backend,
 * así que viven en `localStorage`: sin esto, postularse no dejaría rastro y Mis procesos
 * seguiría mostrando solo lo que ya traía el catálogo de RH.
 */
export interface Solicitud {
  id: string
  /** Solo dígitos: con esto la amarramos a quien entra. */
  telefono: string
  nombre: string
  /** Su correo, ya validado: se pide en un segundo paso, después del WhatsApp. */
  correo?: string
  /** La vacante elegida, que ya trae su sede. */
  puestoId: string
  /** aaaa-mm-dd */
  fecha: string
  /** Lo que le gustaría ganar al mes, si lo quiso decir (CH-01: siempre mensual). */
  sueldoDesde?: number
  sueldoHasta?: number
  /** Qué tan lejos queda la sede de donde está, al postularse: lo ve RH en la web. */
  distanciaKm?: number
  distanciaMin?: number
  /** Su escolaridad (id de `escolaridades`). */
  escolaridad?: string
  /** Cuánto tiempo lleva en cada habilidad que pide la vacante (años). */
  habilidades?: { nombre: string; anios: number }[]
  /** Cuándo marcó la casilla del aviso de privacidad. */
  avisoAceptado?: string
  /** Ya trabaja en Daystore: su proceso es de crecimiento interno. */
  esEmpleado?: boolean
}

const CLAVE = 'chamba-solicitudes'
const VACIO: Solicitud[] = []
const oyentes = new Set<() => void>()
const suscribir = (f: () => void) => { oyentes.add(f); return () => { oyentes.delete(f) } }

// Si la persona aplica en una pestaña, el tablero abierto en otra se entera al instante.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', e => {
    if (e.key === CLAVE) oyentes.forEach(f => f())
  })
}

// Se cachea porque useSyncExternalStore compara por identidad.
let cache: { crudo: string | null; valor: Solicitud[] } = { crudo: null, valor: VACIO }

function leer(): Solicitud[] {
  let crudo: string | null = null
  try { crudo = localStorage.getItem(CLAVE) } catch { crudo = null }
  if (crudo !== cache.crudo) {
    let valor: Solicitud[] = VACIO
    if (crudo) {
      try {
        const lista = JSON.parse(crudo) as Solicitud[]
        if (Array.isArray(lista)) valor = lista.filter(s => s && s.id && s.telefono && s.puestoId)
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

export function guardarSolicitud(s: {
  telefono: string
  nombre: string
  correo?: string
  puestoId: string
  sueldoDesde?: number
  sueldoHasta?: number
  distanciaKm?: number
  distanciaMin?: number
  escolaridad?: string
  habilidades?: { nombre: string; anios: number }[]
  avisoAceptado?: string
  esEmpleado?: boolean
}) {
  const nueva: Solicitud = {
    id: `s-${Date.now()}${Math.random().toString(36).slice(2, 6)}`,
    telefono: soloDigitos(s.telefono),
    nombre: s.nombre.trim(),
    correo: s.correo?.trim() || undefined,
    puestoId: s.puestoId,
    fecha: hoy(),
    sueldoDesde: s.sueldoDesde,
    sueldoHasta: s.sueldoHasta,
    distanciaKm: s.distanciaKm,
    distanciaMin: s.distanciaMin,
    escolaridad: s.escolaridad,
    habilidades: s.habilidades,
    avisoAceptado: s.avisoAceptado,
    esEmpleado: s.esEmpleado,
  }
  try { localStorage.setItem(CLAVE, JSON.stringify([...leer(), nueva])) } catch { /* modo privado */ }
  oyentes.forEach(f => f())
}

/** Ya validó su correo: se le pone a sus solicitudes, que se mandaron antes de tenerlo. */
export function ponerCorreoASolicitudes(telefono: string, correo: string) {
  const tel = soloDigitos(telefono)
  const lista = leer().map(s => (s.telefono === tel ? { ...s, correo: correo.trim() } : s))
  try { localStorage.setItem(CLAVE, JSON.stringify(lista)) } catch { /* modo privado */ }
  oyentes.forEach(f => f())
}

/** Quita las solicitudes a puestos que ya no existen (RH los eliminó) y avisa a las pantallas abiertas. */
export function purgarSolicitudes(puestoIds: string[]) {
  if (!puestoIds.length) return
  const quedan = leer().filter(s => !puestoIds.includes(s.puestoId))
  if (quedan.length === leer().length) return
  try { localStorage.setItem(CLAVE, JSON.stringify(quedan)) } catch { /* modo privado */ }
  oyentes.forEach(f => f())
}

/** Vacío en el servidor y durante la hidratación; ya en el cliente, lo guardado. */
export const useSolicitudes = () => useSyncExternalStore(suscribir, leer, () => VACIO)

/** La más reciente, para no volver a pedirle a alguien lo que acaba de escribir. */
export const ultimaSolicitud = (lista: Solicitud[]): Solicitud | null =>
  lista.length ? lista[lista.length - 1] : null

/**
 * Una solicitud local se ve igual que un candidato de la bolsa, así que el resto de las
 * pantallas —etapas, fechas, tarjetas— no tiene que saber de dónde salió.
 */
export function comoCandidato(s: Solicitud): Candidato {
  const puesto = puestos.find(p => p.id === s.puestoId)
  const sede = sedes.find(x => x.id === puesto?.sede)
  return {
    id: s.id,
    nombre: s.nombre,
    telefono: formatoTelefono(s.telefono),
    municipio: sede?.municipio ?? '—',
    distanciaMin: 0,
    experiencia: 'La que contó al postularse',
    origen: 'Link directo',
    puesto: s.puestoId,
    etapa: 'nuevo',
    fecha: s.fecha,
  }
}

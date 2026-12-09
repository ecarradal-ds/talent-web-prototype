'use client'

import { useSyncExternalStore } from 'react'

/**
 * Lo que la persona cuenta de sí misma. Todo es opcional: cada cosa que llena sube su match,
 * ninguna le cierra la puerta. Sin CV también se puede, por eso la nota de voz pesa igual.
 */
export interface Perfil {
  /** De quién es, para que quien recluta sepa a qué candidato pertenece. */
  telefono: string
  /** Su correo: se pide en un segundo paso, después del WhatsApp, y se valida. Por ahí van las citas y la oferta. */
  correo?: string
  /** Si ya lo validó con el código que le llegó al correo. */
  correoValidado?: boolean
  /** Su escolaridad (id de `escolaridades`). */
  escolaridad?: string
  /** Colonia o referencia de dónde vive. */
  colonia?: string
  /** Segundos de su nota de voz, si la grabó. */
  notaVoz?: number
  /** Qué días puede: Lunes, Martes… */
  dias: string[]
  /** Qué turnos: Mañana, Tarde, Noche. */
  turnos: string[]
  /** En qué ha trabajado: Reparto, Almacén… */
  oficios: string[]
  /** Nombre del archivo de su CV, si lo subió. */
  cv?: string
}

export const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
export const TURNOS = ['Mañana', 'Tarde', 'Noche']
export const OFICIOS = [
  'Reparto', 'Almacén', 'Tienda', 'Limpieza', 'Cocina',
  'Construcción', 'Seguridad', 'Atención a clientes',
]

/**
 * Un correo que se vea entero: algo, arroba, algo, punto y algo. No validamos más que eso,
 * porque lo único que sabe de verdad si existe es el correo que le llegue.
 */
export const correoValido = (correo: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo.trim())

/** Hasta cinco minutos de nota de voz: más que eso ya nadie lo escucha. */
export const MAX_VOZ_SEGUNDOS = 300

/** Los papeles que piden casi todos los puestos. Subirlos antes le ahorra tiempo después. */
export const DOCUMENTOS_BASE = ['ine', 'nss', 'csf']

const VACIO: Perfil = { telefono: '', dias: [], turnos: [], oficios: [] }

const CLAVE = 'chamba-perfil'
const oyentes = new Set<() => void>()
const suscribir = (f: () => void) => { oyentes.add(f); return () => { oyentes.delete(f) } }

let cache: { crudo: string | null; valor: Perfil } = { crudo: null, valor: VACIO }

function leer(): Perfil {
  let crudo: string | null = null
  try { crudo = localStorage.getItem(CLAVE) } catch { crudo = null }
  if (crudo !== cache.crudo) {
    let valor = VACIO
    if (crudo) {
      try {
        const p = JSON.parse(crudo) as Partial<Perfil>
        valor = {
          telefono: typeof p.telefono === 'string' ? p.telefono : '',
          correo: p.correo,
          correoValidado: p.correoValidado === true && Boolean(p.correo),
          colonia: p.colonia,
          escolaridad: p.escolaridad,
          notaVoz: p.notaVoz,
          dias: Array.isArray(p.dias) ? p.dias : [],
          turnos: Array.isArray(p.turnos) ? p.turnos : [],
          oficios: Array.isArray(p.oficios) ? p.oficios : [],
          cv: p.cv,
        }
      } catch { valor = VACIO }
    }
    cache = { crudo, valor }
  }
  return cache.valor
}

export function guardarPerfil(cambios: Partial<Perfil>) {
  const nuevo = { ...leer(), ...cambios }
  try { localStorage.setItem(CLAVE, JSON.stringify(nuevo)) } catch { /* modo privado */ }
  oyentes.forEach(f => f())
}

/** Vacío en el servidor y durante la hidratación; ya en el cliente, lo guardado. */
export const usePerfil = () => useSyncExternalStore(suscribir, leer, () => VACIO)

/** Prende o apaga una opción de las que se eligen con un toque. */
export const alternar = (lista: string[], valor: string) =>
  lista.includes(valor) ? lista.filter(x => x !== valor) : [...lista, valor]

/**
 * Qué tan completo está. Son seis cosas y todas valen lo mismo: ninguna es obligatoria, pero
 * cada una le ayuda a quien va a decidir. La experiencia cuenta una sola vez, la haya
 * contado por voz o con su CV: son dos caminos para lo mismo, no dos requisitos.
 */
export function queTanCompleto(p: Perfil, documentosBase: number) {
  const partes = [
    Boolean(p.colonia?.trim()),
    Boolean(p.notaVoz) || Boolean(p.cv),
    p.dias.length > 0,
    p.turnos.length > 0,
    p.oficios.length > 0,
    documentosBase > 0,
  ]
  return { listos: partes.filter(Boolean).length, total: partes.length }
}

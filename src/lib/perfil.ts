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

/**
 * Cada persona tiene lo suyo: el perfil, los documentos y los datos de ingreso se guardan por
 * celular (WhatsApp, la llave de la cuenta). Quien entra con otro número no ve nada del anterior.
 * Sin sesión, lo que va escribiendo al postularse queda en un borrador sin número.
 */
export function telefonoActual(): string {
  try {
    const s = JSON.parse(localStorage.getItem('chamba-sesion') ?? 'null') as { telefono?: string } | null
    return typeof s?.telefono === 'string' ? s.telefono : ''
  } catch { return '' }
}

const CLAVE = 'chamba-perfiles'
const CLAVE_VIEJA = 'chamba-perfil'
const oyentes = new Set<() => void>()
// También escucha `storage`: así se entera de lo que llega de la base (src/lib/sincronia.ts) o de otra pestaña.
const suscribir = (f: () => void) => {
  oyentes.add(f)
  window.addEventListener('storage', f)
  return () => { oyentes.delete(f); window.removeEventListener('storage', f) }
}

let cache: { crudo: string | null; tel: string; valor: Perfil } = { crudo: null, tel: '', valor: VACIO }

function normalizar(p: Partial<Perfil>): Perfil {
  return {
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
}

function todos(): Record<string, Partial<Perfil>> {
  try {
    const m = JSON.parse(localStorage.getItem(CLAVE) ?? '{}') as Record<string, Partial<Perfil>>
    // El perfil de antes (uno solo por teléfono físico) pasa a su dueño.
    const vieja = localStorage.getItem(CLAVE_VIEJA)
    if (vieja) {
      const p = JSON.parse(vieja) as Partial<Perfil>
      const dueno = typeof p.telefono === 'string' ? p.telefono : ''
      if (!(dueno in m)) m[dueno] = p
      localStorage.setItem(CLAVE, JSON.stringify(m))
      localStorage.removeItem(CLAVE_VIEJA)
    }
    return m && typeof m === 'object' ? m : {}
  } catch { return {} }
}

function leer(): Perfil {
  let crudo: string | null = null
  const tel = telefonoActual()
  try { crudo = (localStorage.getItem(CLAVE) ?? '') + '|' + (localStorage.getItem(CLAVE_VIEJA) ?? '') } catch { crudo = null }
  if (crudo !== cache.crudo || tel !== cache.tel) {
    const m = todos()
    cache = { crudo, tel, valor: m[tel] ? normalizar(m[tel]) : VACIO }
  }
  return cache.valor
}

/** El perfil de un celular en particular (para quien recluta: cada candidato tiene el suyo). */
export function perfilDe(telefono: string): Perfil {
  const m = todos()
  return m[telefono] ? normalizar(m[telefono]) : VACIO
}

/** Guarda en el perfil de quien tiene la sesión (o, si cambia de número al postularse, en el de ese número). */
export function guardarPerfil(cambios: Partial<Perfil>) {
  const tel = typeof cambios.telefono === 'string' && cambios.telefono ? cambios.telefono : telefonoActual()
  const m = todos()
  m[tel] = { ...normalizar(m[tel] ?? {}), ...cambios, telefono: cambios.telefono ?? m[tel]?.telefono ?? tel }
  try { localStorage.setItem(CLAVE, JSON.stringify(m)) } catch { /* modo privado */ }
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

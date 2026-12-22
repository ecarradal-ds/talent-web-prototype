'use client'

import { useSyncExternalStore } from 'react'

import { DOCUMENTOS_BASE, telefonoActual } from './perfil'

/**
 * Lo que la persona ya subió de su alta, por proceso. En el prototipo no se sube nada: solo
 * se queda el nombre del archivo, aquí en el teléfono.
 */
export interface Entrega {
  /** Por id de documento: ine, curp, csf… */
  archivos: Record<string, string>
  /** Cuando ya los mandó a revisar. */
  enviado?: string
  /** El momento exacto (ms) del último envío: si RH le pide corregir y los vuelve a mandar el mismo día, cuenta como envío nuevo. */
  enviadoMs?: number
}

const CLAVE = 'chamba-documentos'
const VACIO: Record<string, Entrega> = {}
const SIN_NADA: Entrega = { archivos: {} }
const oyentes = new Set<() => void>()
// También escucha `storage`: así se entera de lo que llega de la base (src/lib/sincronia.ts) o de otra pestaña.
const suscribir = (f: () => void) => {
  oyentes.add(f)
  window.addEventListener('storage', f)
  return () => { oyentes.delete(f); window.removeEventListener('storage', f) }
}

let cache: { crudo: string | null; valor: Record<string, Entrega> } = { crudo: null, valor: VACIO }

function leer(): Record<string, Entrega> {
  let crudo: string | null = null
  try { crudo = localStorage.getItem(CLAVE) } catch { crudo = null }
  if (crudo !== cache.crudo) {
    let valor = VACIO
    if (crudo) {
      try {
        const m = JSON.parse(crudo) as Record<string, Entrega>
        if (m && typeof m === 'object') valor = m
      } catch { valor = VACIO }
    }
    cache = { crudo, valor }
  }
  return cache.valor
}

const escribir = (m: Record<string, Entrega>) => {
  try { localStorage.setItem(CLAVE, JSON.stringify(m)) } catch { /* modo privado */ }
  oyentes.forEach(f => f())
}

const deProceso = (m: Record<string, Entrega>, id: string): Entrega => m[id] ?? SIN_NADA

export function guardarArchivo(proceso: string, documento: string, archivo: string) {
  const m = leer()
  const actual = deProceso(m, proceso)
  escribir({ ...m, [proceso]: { ...actual, archivos: { ...actual.archivos, [documento]: archivo } } })
}

export function quitarArchivo(proceso: string, documento: string) {
  const m = leer()
  const actual = deProceso(m, proceso)
  const archivos = { ...actual.archivos }
  delete archivos[documento]
  escribir({ ...m, [proceso]: { ...actual, archivos } })
}

const hoy = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function mandarDocumentos(proceso: string) {
  const m = leer()
  escribir({ ...m, [proceso]: { ...deProceso(m, proceso), enviado: hoy(), enviadoMs: Date.now() } })
}

/**
 * Los base que se hayan guardado contra un proceso —de antes de que vivieran en el perfil—
 * se pasan al perfil la primera vez que se abre la app. Si no, la persona los vería vacíos
 * en su perfil aunque ya los haya subido, y se los pediríamos dos veces.
 */
function acomodar() {
  const m = leer()
  // Quién es dueño de cada proceso: el celular de su solicitud.
  let duenos: Record<string, string> = {}
  try {
    duenos = Object.fromEntries((JSON.parse(localStorage.getItem('chamba-solicitudes') ?? '[]') as { id: string; telefono: string }[]).map(x => [x.id, x.telefono]))
  } catch { /* sin solicitudes */ }
  const nuevo: Record<string, Entrega> = { ...m }
  let movio = false

  // El perfil de antes (uno solo en el teléfono) pasa a quien tiene la sesión.
  if (m.perfil) {
    const mio = clavePerfil(telefonoActual())
    nuevo[mio] = { ...(nuevo[mio] ?? SIN_NADA), archivos: { ...m.perfil.archivos, ...(nuevo[mio]?.archivos ?? {}) } }
    delete nuevo.perfil
    movio = true
  }

  for (const [proceso, entrega] of Object.entries(m)) {
    if (esClavePerfil(proceso)) continue
    const dueno = duenos[proceso]
    if (dueno === undefined) continue
    const quedan: Record<string, string> = {}
    const clave = clavePerfil(dueno)
    for (const [doc, archivo] of Object.entries(entrega.archivos)) {
      if (DOCUMENTOS_BASE.includes(doc)) {
        const actual = nuevo[clave] ?? SIN_NADA
        if (!actual.archivos[doc]) nuevo[clave] = { ...actual, archivos: { ...actual.archivos, [doc]: archivo } }
        movio = true
      } else {
        quedan[doc] = archivo
      }
    }
    nuevo[proceso] = { ...entrega, archivos: quedan }
  }

  if (movio) escribir(nuevo)
}

/** Vacío en el servidor y durante la hidratación; ya en el cliente, lo guardado. */
export const useEntregas = () => useSyncExternalStore(suscribir, leer, () => VACIO)

export const entregaDe = (m: Record<string, Entrega>, proceso: string) => deProceso(m, proceso)

/**
 * Los documentos base no son de un proceso: son de la persona, y viven en su perfil. Por eso
 * se guardan contra esta clave y no contra el id del proceso. Lo que adelantó antes de quedar
 * es lo mismo que se le pide el día del alta: no se le pide dos veces.
 */
/** La clave del perfil de cada celular: los documentos base son de la persona, no de otra que use el mismo teléfono. */
export const clavePerfil = (tel: string) => `perfil:${tel}`
export const PERFIL = () => clavePerfil(telefonoActual())
export const esClavePerfil = (k: string) => k === 'perfil' || k.startsWith('perfil:')

/** Dónde vive cada documento: los base en el perfil, los del puesto en su proceso. */
export const dondeVive = (proceso: string, documento: string) =>
  DOCUMENTOS_BASE.includes(documento) ? PERFIL() : proceso

/**
 * Lo que ya tiene de ese documento, sea de este proceso o adelantado en su perfil. Si lo
 * subió antes de quedar, cuenta: no se le pide dos veces el mismo papel.
 */
export const archivoDe = (m: Record<string, Entrega>, proceso: string, documento: string) =>
  deProceso(m, dondeVive(proceso, documento)).archivos[documento]
  ?? deProceso(m, PERFIL()).archivos[documento]

/** Guardar o quitar sin tener que acordarse de dónde vive cada quien. */
export function ponerDocumento(proceso: string, documento: string, archivo?: string) {
  if (archivo) return guardarArchivo(dondeVive(proceso, documento), documento, archivo)
  // Al quitarlo se va de los dos lados: si no, el que adelantó en su perfil lo seguiría
  // dando por entregado en el proceso.
  quitarArchivo(dondeVive(proceso, documento), documento)
  if (!esClavePerfil(proceso)) quitarArchivo(PERFIL(), documento)
}

// Al final, cuando PERFIL y el resto ya existen: se acomoda una vez, al cargar.
if (typeof window !== 'undefined') acomodar()

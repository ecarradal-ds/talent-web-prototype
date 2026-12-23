'use client'

import { useSyncExternalStore } from 'react'

/**
 * Lo que la persona cuenta de sí misma. Todo es opcional: cada cosa que llena sube su match,
 * ninguna le cierra la puerta. Sin CV también se puede, por eso la nota de voz pesa igual.
 */
export interface Perfil {
  /** De quién es, para que quien recluta sepa a qué candidato pertenece. */
  telefono: string
  /** Su correo: opcional en su perfil y obligatorio en su ingreso (no se pide al postularse). Se valida con un código. */
  correo?: string
  /** Si ya lo validó con el código que le llegó al correo. */
  correoValidado?: boolean
  /** Su escolaridad (id de `escolaridades`). */
  escolaridad?: string
  /** Colonia o referencia de dónde vive. */
  colonia?: string
  /** Su código postal: de aquí sale la distancia a cada sede. */
  cp?: string
  /** Segundos de su nota de voz, si la grabó. */
  notaVoz?: number
  /** Dijo que no tiene experiencia laboral: es una respuesta, no un hueco. */
  sinExperiencia?: boolean
  /** Situación particular con el horario, en sus palabras. Los turnos rotan, así que no se eligen. */
  situacion?: string
  /** De antes: los turnos que elegía. Ya no se preguntan (retro de Jimena, 2026-12-22). */
  turnos: string[]
  /** En qué ha trabajado: Reparto, Almacén… */
  oficios: string[]
  /** Nombre del archivo de su CV, si lo subió. */
  cv?: string
  /** Su CURP y su RFC: los escribe al verificar su identidad (D-37) y se comparan con su INE. */
  curp?: string
  rfc?: string
  /** Cuándo quedó verificada su identidad con el SAT (subió su constancia y se leyó su QR). Opcional: le da más puntos. */
  satVerificado?: string
  /**
   * Su selfie, tomada en vivo con la cámara (nunca subida de la galería): foto en JPEG como data URL y cuándo se tomó.
   * Es la foto que va a su expediente en Odoo y la que usa Dayclock para reconocerla al checar. Opcional para buscar
   * chamba (le sube el match); obligatoria para cerrar su alta.
   */
  selfie?: { foto: string; tomada: string }
}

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

const VACIO: Perfil = { telefono: '', turnos: [], oficios: [] }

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
    cp: p.cp,
    sinExperiencia: p.sinExperiencia === true,
    situacion: p.situacion,
    escolaridad: p.escolaridad,
    notaVoz: p.notaVoz,
    turnos: Array.isArray(p.turnos) ? p.turnos : [],
    oficios: Array.isArray(p.oficios) ? p.oficios : [],
    cv: p.cv,
    curp: p.curp,
    rfc: p.rfc,
    satVerificado: p.satVerificado,
    selfie: p.selfie && typeof p.selfie.foto === 'string' && p.selfie.foto.startsWith('data:image/') ? p.selfie : undefined,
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

/** Ya contó su experiencia: con su CV, con una nota de voz o diciendo que no tiene. */
export const dijoExperiencia = (p: Pick<Perfil, 'notaVoz' | 'cv' | 'sinExperiencia'>) =>
  Boolean(p.notaVoz) || Boolean(p.cv) || Boolean(p.sinExperiencia)

/**
 * Qué tan completo está y qué le falta, por su nombre. Todas las partes valen lo mismo y ninguna cierra la puerta.
 * La experiencia cuenta una sola vez: por voz, con su CV o diciendo que no tiene.
 */
export function queTanCompleto(p: Perfil, documentosBase: number) {
  const partes: [falta: string, listo: boolean][] = [
    ['Dónde vives', Boolean(p.cp) || Boolean(p.colonia?.trim())],
    ['Tu experiencia: CV, nota de voz o decir que no tienes', dijoExperiencia(p)],
    // Sin experiencia no hay en qué haya trabajado: no se le marca como pendiente.
    ['En qué has trabajado', p.oficios.length > 0 || Boolean(p.sinExperiencia)],
    ['Tu escolaridad', Boolean(p.escolaridad)],
    ['Al menos un documento', documentosBase > 0],
    // La selfie: si ya la tiene, el día que quede ya no se le pide.
    ['Tu selfie', Boolean(p.selfie)],
    // El correo (M-13): ya no se pide al postularse; si lo valida aquí, el día que quede ya no se le pide.
    ['Tu correo, validado', Boolean(p.correo && p.correoValidado)],
  ]
  return { listos: partes.filter(x => x[1]).length, total: partes.length, faltan: partes.filter(x => !x[1]).map(x => x[0]) }
}

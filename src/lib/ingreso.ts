'use client'

import { useSyncExternalStore } from 'react'

import { telefonoActual } from './perfil'


/**
 * Lo que la persona va dejando listo antes de entrar. Hoy esto se captura a mano el día del
 * alta, con ella parada enfrente; aquí lo deja desde su teléfono, cuando puede.
 *
 * Es por proceso: el contrato y la cuenta son de esa contratación, no de la persona.
 */
export interface Emergencia { nombre: string; parentesco: string; telefono: string }
export interface Cuenta { banco: string; clabe: string }

export interface Ingreso {
  emergencia?: Emergencia
  cuenta?: Cuenta
  talla?: string
  /** Los videos que ya vio, por id. */
  vistos: string[]
}

/**
 * El contrato y lo que lleva leído son de esa contratación, pero a quién llamamos, dónde se
 * deposita y qué talla usa son de la persona: los mismos en cualquier proceso. Por eso se
 * pueden adelantar desde el perfil, contra esta clave, y el día que quede ya están puestos.
 */
export const PERSONA = () => `perfil:${telefonoActual()}`

const CLAVE = 'chamba-ingreso'
const VACIO: Record<string, Ingreso> = {}
const SIN_NADA: Ingreso = { vistos: [] }
const oyentes = new Set<() => void>()
const suscribir = (f: () => void) => { oyentes.add(f); return () => { oyentes.delete(f) } }

// Lo que deja listo en una pestaña lo ve el tablero abierto en otra.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', e => {
    if (e.key === CLAVE) oyentes.forEach(f => f())
  })
}

let cache: { crudo: string | null; valor: Record<string, Ingreso> } = { crudo: null, valor: VACIO }

function leer(): Record<string, Ingreso> {
  let crudo: string | null = null
  try { crudo = localStorage.getItem(CLAVE) } catch { crudo = null }
  if (crudo !== cache.crudo) {
    let valor = VACIO
    if (crudo) {
      try {
        const m = JSON.parse(crudo) as Record<string, Ingreso>
        if (m && typeof m === 'object') valor = m
      } catch { valor = VACIO }
    }
    cache = { crudo, valor }
  }
  return cache.valor
}

/** `persona`: el perfil de quién se toma lo adelantado (`perfil:<tel>`). Por omisión, quien usa este teléfono. */
export const datosIngreso = (m: Record<string, Ingreso>, proceso: string, persona = PERSONA()): Ingreso => {
  const i = m[proceso]
  const suyo = proceso.startsWith('perfil') ? undefined : m[persona]
  if (!i && !suyo) return SIN_NADA
  return {
    // Lo que adelantó en su perfil vale, y lo que puso en este proceso manda sobre eso.
    emergencia: i?.emergencia ?? suyo?.emergencia,
    cuenta: i?.cuenta ?? suyo?.cuenta,
    talla: i?.talla ?? suyo?.talla,
    vistos: i?.vistos ?? [],
  }
}

export function guardarIngreso(proceso: string, cambios: Partial<Ingreso>) {
  const m = leer()
  const nuevo = { ...m, [proceso]: { ...datosIngreso(m, proceso), ...cambios } }
  try { localStorage.setItem(CLAVE, JSON.stringify(nuevo)) } catch { /* modo privado */ }
  oyentes.forEach(f => f())
}

export const useIngresos = () => useSyncExternalStore(suscribir, leer, () => VACIO)

/** Una cosa de la lista: qué es, si ya está, y dónde se resuelve. */
export interface Pendiente { id: string; titulo: string; detalle: string; listo: boolean }

/**
 * Lo que falta para su primer día. Los documentos vienen de fuera porque viven en otro lado
 * —los base, en su perfil—, así que quien llama dice cuántos lleva.
 */
export function queFaltaParaEntrar(
  i: Ingreso,
  documentos: { listos: number; total: number },
): Pendiente[] {
  const lista: Pendiente[] = [
    {
      id: 'documentos',
      titulo: 'Documentos para tu ingreso',
      detalle: `${documentos.listos} de ${documentos.total} listos`,
      listo: documentos.total > 0 && documentos.listos === documentos.total,
    },
    {
      id: 'emergencia',
      titulo: 'Contacto de emergencia',
      detalle: i.emergencia ? `${i.emergencia.nombre} · ${i.emergencia.parentesco}` : 'Un nombre y un teléfono',
      listo: Boolean(i.emergencia),
    },
    {
      id: 'cuenta',
      titulo: 'Dónde te depositamos',
      detalle: i.cuenta ? `${i.cuenta.banco} · ${i.cuenta.clabe.slice(-4).padStart(8, '•')}` : 'Tu banco y tu CLABE',
      listo: Boolean(i.cuenta),
    },
    {
      id: 'talla',
      titulo: 'Tu talla de uniforme',
      detalle: i.talla ? `Talla ${i.talla}` : 'Para que te lo entreguemos el primer día',
      listo: Boolean(i.talla),
    },
    /*{
      id: 'induccion',
      titulo: 'Tu inducción',
      detalle: `${i.vistos.length} de ${videos.length} videos`,
      listo: i.vistos.length === videos.length,
    },*/
  ]
  // La constancia ya se pidió en la etapa Documentos: aquí van INE, CURP, acta, comprobante, NSS, cuenta y los extras del puesto.
  return documentos.total === 0 ? lista.filter(p => p.id !== 'documentos') : lista
}

export const cuantoFalta = (lista: Pendiente[]) => lista.filter(p => !p.listo).length

/** Como se lo decimos: «Te falta 1 cosa para tu primer día». */
export const comoVaElIngreso = (faltan: number) =>
  faltan === 0
    ? 'Ya está todo listo para tu primer día'
    : `Te falta${faltan === 1 ? '' : 'n'} ${faltan} ${faltan === 1 ? 'cosa' : 'cosas'} para tu primer día`

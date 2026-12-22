'use client'

import { useSyncExternalStore } from 'react'
import { puestos } from '@/data/personas'
import { rechazoDe, type Paso, type Proceso, type Rechazo } from '@/data/procesos'
import { finPorNoAceptar, respuestaDe, useRespuestas } from './ofertas'
import { useEtapas } from './etapas'
import { bajaDe, procesoWeb, usePuente } from './puente'

/**
 * Herramienta de prototipo: cerrar un proceso a mano, para poder enseñar cómo se le dice a
 * alguien que no se dio sin tener que tocar los datos. Se va con el backend.
 */
const CLAVE = 'chamba-cerrados'
const VACIO: string[] = []
const oyentes = new Set<() => void>()
// También escucha `storage`: así se entera de lo que llega de la base (src/lib/sincronia.ts) o de otra pestaña.
const suscribir = (f: () => void) => {
  oyentes.add(f)
  window.addEventListener('storage', f)
  return () => { oyentes.delete(f); window.removeEventListener('storage', f) }
}

let cache: { crudo: string | null; valor: string[] } = { crudo: null, valor: VACIO }

function leerCerrados(): string[] {
  let crudo: string | null = null
  try { crudo = localStorage.getItem(CLAVE) } catch { crudo = null }
  if (crudo !== cache.crudo) {
    let valor = VACIO
    if (crudo) {
      try {
        const lista = JSON.parse(crudo) as string[]
        if (Array.isArray(lista)) valor = lista.filter(x => typeof x === 'string')
      } catch { valor = VACIO }
    }
    cache = { crudo, valor }
  }
  return cache.valor
}

const escribir = (lista: string[]) => {
  try { localStorage.setItem(CLAVE, JSON.stringify(lista)) } catch { /* modo privado */ }
  oyentes.forEach(f => f())
}

export const cerrarProceso = (id: string) => escribir([...new Set([...leerCerrados(), id])])
export const reabrirProceso = (id: string) => escribir(leerCerrados().filter(x => x !== id))

/** Vacío en el servidor y durante la hidratación; ya en el cliente, lo guardado. */
export const useCerrados = () => useSyncExternalStore(suscribir, leerCerrados, () => VACIO)

/** La fecha de hoy, para el aviso de un cierre hecho en la demo. */
const hoy = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** Desde aquí la persona ya quedó: los demás procesos suyos se cierran solos. */
const YA_QUEDO: Paso[] = ['a-alta', 'firma', 'contratado']

/**
 * Cuándo se postuló, para poder ordenar dos del mismo día. La fecha sola no alcanza: alguien
 * que queda hoy y se postula a otra vacante hoy mismo tiene las dos con la misma fecha, y
 * entonces su cambio de puesto se vería como competencia y se le cerraría.
 *
 * Las que mandó desde el teléfono traen la hora en su id (`s-<ms>`); las que ya venían del
 * catálogo de RH son de antes, así que cuentan como las primeras del día.
 */
const cuandoSePostulo = (p: Proceso) => {
  const ms = p.id.startsWith('s-') ? Number(p.id.slice(2)) : 0
  return `${p.fecha}#${String(Number.isFinite(ms) ? ms : 0).padStart(16, '0')}`
}

/** Si se postuló después que el otro, aunque sea el mismo día. */
const despuesDe = (p: Proceso, otro: Proceso) => cuandoSePostulo(p) > cuandoSePostulo(otro)

/** La hora en que mandó esta solicitud, si salió de este teléfono. */
const mandadaA = (p: Proceso) => {
  const ms = p.id.startsWith('s-') ? Number(p.id.slice(2)) : NaN
  return Number.isFinite(ms) ? ms : undefined
}

/**
 * Cuándo quedó en cada proceso, por lo que pasó en este teléfono: la hora en que aceptó su
 * oferta o en que las flechas del prototipo lo movieron a «ya quedaste».
 *
 * Es lo que separa las dos cosas que parecen la misma: postularse a otra vacante **antes**
 * de quedar —eso es competencia, y se cierra— o **después** —eso es un cambio de puesto, y
 * sigue—. La fecha de la postulación no alcanza, porque entre postularse y quedar pasan días.
 */
export function useQuedadas(): Record<string, number> {
  const etapas = useEtapas()
  const respuestas = useRespuestas()
  const cuando: Record<string, number> = {}

  for (const [id, puesta] of Object.entries(etapas)) {
    if (YA_QUEDO.includes(puesta.etapa) && puesta.ms) cuando[id] = puesta.ms
  }
  for (const r of respuestas) {
    if (r.valor !== 'acepto' || !r.ms) continue
    cuando[r.id] = Math.min(cuando[r.id] ?? Number.POSITIVE_INFINITY, r.ms)
  }
  return cuando
}

/** En cuál quedó: si quedó en varias a lo largo del tiempo, la última es donde está hoy. */
export const dondeQuedo = (procesos: Proceso[]): Proceso | undefined =>
  procesos
    .filter(p => YA_QUEDO.includes(p.etapa))
    .sort((a, b) => cuandoSePostulo(b).localeCompare(cuandoSePostulo(a)))[0]

/**
 * Un proceso que empezó **después** de que ya había quedado no es competencia de aquel: es
 * un cambio de puesto, y tiene que poder seguir. Quien ya trabaja aquí también busca
 * crecer, y cerrárselo sería decirle que por haber entrado ya no se puede mover.
 *
 * En el prototipo se compara por la fecha en que se postuló, que es lo que tenemos.
 */
export function esCambioDePuesto(
  procesos: Proceso[], p: Proceso, quedadas: Record<string, number> = {},
): boolean {
  const antes = dondeQuedo(procesos.filter(x => x.id !== p.id))
  if (!antes) return false

  // Si sabemos cuándo quedó en la otra, eso manda: lo de antes compite, lo de después se mueve.
  const quedo = quedadas[antes.id]
  const mandada = mandadaA(p)
  if (quedo && mandada) return mandada > quedo

  return despuesDe(p, antes)
}

/**
 * Hacia dónde se está cambiando, visto desde el puesto que tiene hoy: el proceso posterior
 * en el que ya quedó. Mientras ese no termine —contratada o cerrada—, aquí no se mueve nada.
 */
export const cambioHacia = (
  procesos: Proceso[], p: Proceso, quedadas: Record<string, number> = {},
): Proceso | undefined => {
  const nuevo = dondeQuedo(procesos.filter(x => x.id !== p.id))
  return nuevo && esCambioDePuesto(procesos, nuevo, quedadas) ? nuevo : undefined
}

/** De dónde se cambia: el puesto que deja libre al entrar al nuevo. */
export function puestoQueDeja(
  procesos: Proceso[], p: Proceso, quedadas: Record<string, number> = {},
): string | undefined {
  if (!esCambioDePuesto(procesos, p, quedadas)) return undefined
  const antes = dondeQuedo(procesos.filter(x => x.id !== p.id))
  return antes ? puestos.find(x => x.id === antes.puesto)?.nombre : undefined
}

/**
 * Los que siguen en pie por sí mismos: ni los cerró RH, ni los cerramos desde el prototipo,
 * ni dijo que no a la oferta. Es con estos con los que se decide dónde quedó y qué es un
 * cambio de puesto: un cambio que no se dio no mueve nada de donde ya estaba.
 */
export function useProcesosVivos(procesos: Proceso[]): Proceso[] {
  const respuestas = useRespuestas()
  const cerrados = useCerrados()
  usePuente() // las bajas llegan de la web
  return procesos.filter(p => !rechazoDe(p)
    // Si ya lo dieron de baja, esa chamba ya no es la suya: no hay «cambio de puesto».
    && !(p.etapa === 'contratado' && bajaDe(p.nombre))
    && !procesoWeb(p)?.rechazado
    && !cerrados.includes(p.id)
    && respuestaDe(respuestas, p.id)?.valor !== 'no-puedo')
}

/**
 * Por qué se cerró un proceso, venga de donde venga: porque RH lo cerró, porque ella no
 * aceptó la oferta, o porque ya quedó en otra vacante. En un solo lugar, para que la lista y
 * el detalle cuenten lo mismo.
 */
export function useCierres(procesos: Proceso[]) {
  const respuestas = useRespuestas()
  const cerrados = useCerrados()
  const vivos = useProcesosVivos(procesos)
  const quedadas = useQuedadas()
  const ganada = dondeQuedo(vivos)
  // Cuál la dejó fuera: la primera en la que quedó después de haberse postulado a esta, no
  // la última de todas. Si no, a la vieja se le contaría un cambio que pasó mucho después.
  const quienLaCerro = (p: Proceso) => vivos
    .filter(x => YA_QUEDO.includes(x.etapa) && !despuesDe(p, x))
    .sort((a, b) => cuandoSePostulo(a).localeCompare(cuandoSePostulo(b)))[0] ?? ganada

  return (p: Proceso): Rechazo | undefined => {
    const deRH = rechazoDe(p)
    if (deRH) return deRH

    // Si fue la persona quien dijo que no podía, eso es lo que se le muestra, aunque People ya cerró
    // su proceso (al cerrarlo lo marca como rechazado y si no, aquí parecería que no la eligieron).
    const suRespuesta = respuestaDe(respuestas, p.id)
    if (suRespuesta?.valor === 'no-puedo') return finPorNoAceptar(suRespuesta)

    // Si RH lo rechazó en la web: se le agradece y se le abre la puerta, sin decirle el porqué interno.
    // A quien no se quiere de vuelta (no recontratable o lista negra) solo se le agradece: sin sugerencias.
    if (procesoWeb(p)?.vetado) {
      return {
        fecha: procesoWeb(p)?.cerrado ?? hoy(),
        mensaje: 'Esta vez no seguimos con tu proceso. Gracias por el tiempo que nos diste.',
        sinSugerencias: true,
        quien: 'nosotros',
        etiqueta: 'No seleccionado',
      }
    }
    // Si fue la persona quien le dijo a RH que ya no seguía: se le confirma, sin «no quedaste seleccionado».
    if (procesoWeb(p)?.rechazado && procesoWeb(p)?.porLaPersona) {
      return {
        fecha: procesoWeb(p)?.cerrado ?? hoy(),
        mensaje: 'Cerramos tu proceso, como nos dijiste. Gracias por el tiempo que nos diste.',
        sugerencia: 'Tu perfil se queda con nosotros. Puedes postularte a otra vacante cuando quieras.',
        quien: 'tu',
        etiqueta: 'No seguiste',
      }
    }
    if (procesoWeb(p)?.rechazado) {
      return {
        fecha: procesoWeb(p)?.cerrado ?? hoy(),
        mensaje: 'Esta vez no quedaste seleccionado. Gracias por todo el tiempo que nos diste: de verdad lo valoramos.',
        sugerencia: 'Tu perfil se queda con nosotros. Puedes postularte a otra vacante cuando quieras.',
        quien: 'nosotros',
        etiqueta: 'No seleccionado',
      }
    }

    // Cerrado desde el prototipo: se le dice lo mismo que a cualquier otro.
    if (cerrados.includes(p.id)) {
      return {
        fecha: hoy(),
        mensaje: 'Esta vez no se dio. Gracias por el tiempo que nos diste: de verdad lo valoramos.',
        motivoInterno: 'Cerrado desde el prototipo, para enseñar esta pantalla.',
        sugerencia: 'Tu perfil se queda con nosotros. Puedes postularte a otra vacante cuando quieras.',
      }
    }

    if (!ganada || ganada.id === p.id) return undefined

    // Lo que empezó después de que quedó es un cambio de puesto: ese sí sigue.
    if (esCambioDePuesto(vivos, p, quedadas)) return undefined

    // Donde está hoy no se cierra mientras el cambio no termine: hasta que entre al nuevo,
    // sigue siendo su chamba. Si el nuevo no se da, aquí no pasó nada.
    if (YA_QUEDO.includes(p.etapa)) {
      const hacia = cambioHacia(vivos, p, quedadas)
      if (!hacia || hacia.etapa !== 'contratado') return undefined
      return {
        fecha: hacia.fecha,
        mensaje: `Te cambiaste a ${puestos.find(x => x.id === hacia.puesto)?.nombre ?? 'otra vacante'}, así que aquí ya no estás: tu lugar quedó libre.`,
        sugerencia: 'Lo que sigue de tu cambio lo ves en el proceso nuevo.',
        quien: 'tu',
      }
    }

    // Si la eligieron en una, las demás no siguen: y se le dice por qué.
    const cerro = quienLaCerro(p)
    const nombreCerro = puestos.find(x => x.id === cerro?.puesto)?.nombre
    return {
      fecha: cerro?.fecha ?? ganada.fecha,
      mensaje: `Quedaste en ${nombreCerro ?? 'otra vacante'}, así que este proceso se cerró.`,
      sugerencia: 'Si algún día quieres cambiarte, puedes volver a postularte.',
    }
  }
}

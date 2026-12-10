// Vacantes: se arman desde los puestos abiertos del catálogo compartido con la app web de RH.
// Copiado de `src/features/bolsa/datos.ts` de people-management-prototype para que Chamba y
// People lean lo mismo.
import { horarios, sedes, type Sede } from './catalogos'
import { candidatos, puestos, type Puesto } from './personas'
import { alDia } from '@/lib/fechasDemo'

export interface Vacante {
  puesto: Puesto
  sede: Sede
  plazas: number
  postulados: number
  horario: string
  publicada: string
  /** Si Plazas decidió enseñar el sueldo. Por omisión no se enseña. */
  sueldoVisible: boolean
}

interface Publicacion {
  fecha: string
  /** Enseñar el sueldo es una decisión de quien publica; por omisión se queda guardado. */
  sueldoVisible?: boolean
}

/**
 * Lo que Plazas publicó. Estar abierta no basta: a Chamba solo salen las publicadas, así que
 * un puesto que no esté aquí no se le muestra a nadie.
 */
const publicadas: Record<string, Publicacion> = {
  'p-op-coacalco': { fecha: alDia('2026-10-14'), sueldoVisible: true },
  'p-alm-mty': { fecha: alDia('2026-10-09'), sueldoVisible: true },
  'p-pick-alm': { fecha: alDia('2026-10-20') },
  // Auxiliar de RH está abierta pero no publicada: esa no sale en Chamba.
  // Las plazas de la temporada de reclutamiento masivo, para poder ordenar por recientes.
  'p-capturista-alm': { fecha: alDia('2026-10-28') },
  'p-sup-almacen': { fecha: alDia('2026-11-05'), sueldoVisible: true },
  'p-limp-coacalco': { fecha: alDia('2026-11-10') },
  'p-aux-inv-alm': { fecha: alDia('2026-11-12') },
  'p-pack-alm': { fecha: alDia('2026-11-18'), sueldoVisible: true },
  'p-op-toreo': { fecha: alDia('2026-11-21') },
  'p-op-ajusco': { fecha: alDia('2026-11-24'), sueldoVisible: true },
  'p-op-raza': { fecha: alDia('2026-11-25') },
  'p-chofer-tol': { fecha: alDia('2026-11-27'), sueldoVisible: true },
}

/** Vacantes = puestos abiertos, con plazas por cubrir y publicados desde Plazas. */
export const vacantes: Vacante[] = puestos
  .filter(p => p.abierto && p.hcAutorizado > p.hcOcupado && publicadas[p.id])
  .map(p => {
    const h = horarios.find(x => x.id === p.horario)
    return {
      puesto: p,
      sede: sedes.find(s => s.id === p.sede)!,
      plazas: p.hcAutorizado - p.hcOcupado,
      postulados: candidatos.filter(c => c.puesto === p.id).length,
      horario: h ? `${h.dias} · ${h.entrada} a ${h.salida}` : '—',
      publicada: publicadas[p.id].fecha,
      sueldoVisible: Boolean(publicadas[p.id].sueldoVisible) && p.sueldoBase > 0,
    }
  })

/**
 * Qué tan lejos queda la vacante, en km (de 1.2 a 18). Es del prototipo: no medimos nada, sale
 * de su id, así que cada vacante tiene siempre la misma distancia (no brinca al recargar) y la
 * lista se ve variada. Es la que se enseña, la que ordena «Más cerca» y la que llega a RH.
 */
export function kmDe(puestoId: string) {
  let h = 2166136261
  for (let i = 0; i < puestoId.length; i++) h = Math.imul(h ^ puestoId.charCodeAt(i), 16777619)
  const r = (h >>> 0) / 4294967295
  return Math.round((1.2 + r * (18 - 1.2)) * 10) / 10
}

/** Minutos aproximados en transporte público (~2.2 min por km). */
export function minutosDe(puestoId: string) {
  return Math.max(5, Math.round(kmDe(puestoId) * 2.2))
}

/** Qué tan cerca queda: hasta 10 km es cerca, hasta 20 medio y más de 20 lejano. Es lo que ve RH en la web. */
export function nivelKm(km: number) {
  const k = Math.round(km)
  return k <= 10 ? { texto: 'Cerca', variante: 'success' as const } : k <= 20 ? { texto: 'Medio', variante: 'warning' as const } : { texto: 'Lejano', variante: 'danger' as const }
}

export function textoMinutos(min: number) {
  if (min <= 90) return `${min} min de ti`
  return 'Más de 1 h 30 min'
}

/** dd/mm/aaaa a partir de aaaa-mm-dd. */
export const fecha = (iso: string) => iso.split('-').reverse().join('/')

export interface Sucursal {
  sede: Sede
  /** La vacante más cercana de esa sucursal: es la que la pone primero o después. */
  km: number
  vacantes: Vacante[]
}

/**
 * Las vacantes agrupadas por sucursal, de la más cerca a la más lejos (por su vacante más
 * cercana); dentro de cada una, también de la más cerca a la más lejos.
 */
export function porSucursal(lista: Vacante[]): Sucursal[] {
  const grupos = new Map<string, Sucursal>()
  for (const v of lista) {
    const km = kmDe(v.puesto.id)
    const ya = grupos.get(v.sede.id)
    if (ya) { ya.vacantes.push(v); ya.km = Math.min(ya.km, km); continue }
    grupos.set(v.sede.id, { sede: v.sede, km, vacantes: [v] })
  }
  for (const g of grupos.values()) g.vacantes.sort((a, b) => kmDe(a.puesto.id) - kmDe(b.puesto.id))
  return [...grupos.values()].sort((a, b) => a.km - b.km)
}

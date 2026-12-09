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

/** Ubicación simulada del candidato (Ecatepec, Edo. Méx.) para la demo de "Usar mi ubicación". */
export const ubicacionDemo = { lat: 19.60, lng: -99.06, nombre: 'Ecatepec, Edo. Méx.' }

/** Un punto en el mapa: donde está la persona. */
export type Punto = { lat: number; lng: number }

/** Para el demo: fija qué tan lejos queda cualquier sede (cerca, medio, lejano) en vez de medirlo. */
export type SimulacionDistancia = 'real' | 'cerca' | 'medio' | 'lejano'
export const CLAVE_SIMULACION = 'chamba-distancia-sim'
const KM_SIMULADOS = { cerca: 6, medio: 15, lejano: 32 } as const
export function leerSimulacion(): SimulacionDistancia {
  try {
    const v = typeof window !== 'undefined' ? localStorage.getItem(CLAVE_SIMULACION) : null
    return v === 'cerca' || v === 'medio' || v === 'lejano' ? v : 'real'
  } catch { return 'real' }
}

/** Kilómetros en línea recta hasta la sede. Agregado en Chamba, para el radio de búsqueda. */
export function kmA(sede: Sede, origen: Punto = ubicacionDemo) {
  const sim = leerSimulacion()
  if (sim !== 'real') return KM_SIMULADOS[sim]
  const rad = Math.PI / 180
  const dLat = (sede.lat - origen.lat) * rad
  const dLng = (sede.lng - origen.lng) * rad
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(origen.lat * rad) * Math.cos(sede.lat * rad) * Math.sin(dLng / 2) ** 2
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

/** Minutos aproximados en transporte público (simulado: ~2.2 min por km en línea recta). */
export function minutosA(sede: Sede, origen: Punto = ubicacionDemo) {
  return Math.max(5, Math.round(kmA(sede, origen) * 2.2))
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

/**
 * Hasta dónde se busca chamba: 20 km a la redonda de donde vive la persona. Más lejos que
 * esto es un camión diario de hora y media, así que ni se enseña ni se puede pedir.
 */
export const RADIO_KM = 20

/** Ya no se recorta por distancia: toda vacante que RH publica en la web se ve, y la ubicación solo ordena y etiqueta. */
export function enElRadio(lista: Vacante[], _origen?: Punto) {
  void _origen
  return lista
}

export interface Sucursal {
  sede: Sede
  km: number
  minutos: number
  vacantes: Vacante[]
}

/**
 * Las vacantes agrupadas por sucursal, de la más cerca a la más lejos: primero lo que tiene
 * Azcapotzalco si es la que te queda a un camión, y hasta abajo la que está a 18 km.
 */
export function porSucursal(lista: Vacante[], origen: Punto): Sucursal[] {
  const grupos = new Map<string, Sucursal>()
  for (const v of lista) {
    const ya = grupos.get(v.sede.id)
    if (ya) { ya.vacantes.push(v); continue }
    grupos.set(v.sede.id, {
      sede: v.sede,
      km: kmA(v.sede, origen),
      minutos: minutosA(v.sede, origen),
      vacantes: [v],
    })
  }
  return [...grupos.values()].sort((a, b) => a.km - b.km)
}

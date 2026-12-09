// Cómo se agrupan las vacantes para que alguien las filtre: turno y tipo de trabajo. El
// catálogo de RH no los guarda así —tiene horarios y verticales—, así que se derivan aquí,
// con las palabras que usa quien busca chamba.

import { horarios } from './catalogos'
import type { Vacante } from './vacantes'

export type Turno = 'Mañana' | 'Tarde' | 'Noche' | 'Fin de semana'

/** El turno sale de la hora de entrada; el de fin de semana, de los días. */
export function turnoDe(v: Vacante): Turno {
  const h = horarios.find(x => x.id === v.puesto.horario)
  if (!h) return 'Mañana'
  if (h.dias.includes('Vie a Dom')) return 'Fin de semana'

  const hora = Number(h.entrada.split(':')[0])
  if (hora < 12) return 'Mañana'
  if (hora < 19) return 'Tarde'
  return 'Noche'
}

export type Tipo = 'Reparto' | 'Almacén' | 'Supervisión' | 'Oficina' | 'Limpieza'

/** Qué clase de trabajo es, por puesto. Lo que la gente diría que hace. */
const tipoPorPuesto: Record<string, Tipo> = {
  'Operador de reparto': 'Reparto',
  'Chofer de reparto': 'Reparto',
  'Almacenista': 'Almacén',
  'Picker': 'Almacén',
  'Empacador': 'Almacén',
  'Montacarguista': 'Almacén',
  'Auxiliar de inventarios': 'Almacén',
  'Capturista de datos': 'Almacén',
  'Supervisor de operación': 'Supervisión',
  'Supervisor de almacén': 'Supervisión',
  'Auxiliar de RH': 'Oficina',
  'Analista de finanzas': 'Oficina',
  'Auxiliar de limpieza': 'Limpieza',
}

export const tipoDeNombre = (nombre: string, corporativo = false): Tipo => tipoPorPuesto[nombre] ?? (corporativo ? 'Oficina' : 'Almacén')

/** Los puestos administrativos (vertical corporativo) también se publican en Chamba: sin tipo propio caen en Oficina. */
export const tipoDe = (v: Vacante): Tipo => tipoDeNombre(v.puesto.nombre, v.puesto.vertical === 'corporativo')

/** Solo se ofrecen los que hoy llevan a algo: un filtro vacío nada más estorba. */
export const turnosDisponibles = (lista: Vacante[]): Turno[] =>
  [...new Set(lista.map(turnoDe))].sort((a, b) => a.localeCompare(b))

export const tiposDisponibles = (lista: Vacante[]): Tipo[] =>
  [...new Set(lista.map(tipoDe))].sort((a, b) => a.localeCompare(b))

export const zonasDisponibles = (lista: Vacante[]): string[] =>
  [...new Set(lista.map(v => v.sede.municipio))].sort((a, b) => a.localeCompare(b))

// Quién está usando Chamba. A la persona la reconocemos por su celular, contra los mismos
// datos que la app web de RH: el empleado, la bolsa de candidatos, o nadie todavía.

import { nombre as nombreDe, sedes } from './catalogos'
import { candidatos, colaboradores, puestos, type Candidato } from './personas'
import { pasoVisible, pasosChamba, type Paso } from './procesos'

/** El empleado de la demo: Miguel Ángel ya reparte en Coacalco y busca cambiar de puesto. */
const registro = colaboradores.find(c => c.id === 'e2')!
const suPuesto = puestos.find(p => p.id === registro.puesto)

/**
 * Dónde queda la persona cuando acepta compartir su ubicación. En el prototipo es fija:
 * San Joaquín, en la colonia Granada de Miguel Hidalgo. Sin permiso no hay distancias.
 */
export const ubicacionConcedida = { lat: 19.4447, lng: -99.1888, nombre: 'San Joaquín, Lago Onega' }

export const empleado = {
  nombre: registro.nombre,
  /** Nombre de pila, para hablarle de tú sin apellidos («Miguel Ángel», no «Miguel»). */
  pila: registro.nombre.split(' ').slice(0, 2).join(' '),
  numero: registro.numero,
  telefono: '55 3344 5566',
  puesto: suPuesto?.nombre ?? '—',
  sede: nombreDe(sedes, suPuesto?.sede),
  ingreso: registro.ingreso,
}

/** Quién es alguien, según lo que ya sabemos de su celular. */
export interface Persona {
  nombre: string
  /** Ya trabaja en Daystore: su perfil muestra número, sede y fecha de ingreso. */
  esEmpleado: boolean
}

export const soloDigitos = (t: string) => t.replace(/\D/g, '')

/** 5544332211 se lee mejor como 55 4433 2211. */
export function formatoTelefono(t: string) {
  const d = soloDigitos(t).slice(0, 10)
  if (d.length < 10) return d
  return `${d.slice(0, 2)} ${d.slice(2, 6)} ${d.slice(6)}`
}

/**
 * Busca el celular en lo que ya tenemos: primero el empleado, luego la bolsa de candidatos.
 * Si no está, es alguien nuevo y le pedimos su nombre.
 */
export function identificar(telefono: string): Persona | null {
  const d = soloDigitos(telefono)
  if (soloDigitos(empleado.telefono) === d) return { nombre: empleado.nombre, esEmpleado: true }
  const c = candidatos.find(x => soloDigitos(x.telefono) === d)
  return c ? { nombre: c.nombre, esEmpleado: false } : null
}

/** Los procesos que la app de RH tiene a nombre de alguien, del más reciente al más viejo. */
export const postulacionesDe = (nombre: string): Candidato[] => candidatos
  .filter(c => c.nombre === nombre)
  .sort((a, b) => b.fecha.localeCompare(a.fecha))

/** Nombre de pila, para hablarle de tú sin apellidos («Miguel Ángel», no «Miguel»). */
export const pilaDe = (nombre: string) => nombre.split(' ').slice(0, 2).join(' ')

/** Posición de la etapa dentro del proceso, para el avance. */
export const pasoDeEtapa = (etapa: Paso) => pasosChamba.findIndex(e => e.id === pasoVisible(etapa))

/**
 * Cómo se le dice cada etapa a la persona. «Pasa a alta» es palabra de RH, no suya: para
 * quien está del otro lado, lo que pasó es que quedó.
 */
const comoSeLeDice: Partial<Record<Paso, string>> = {
  'a-alta': 'Ya quedaste',
}

export const nombreEtapa = (etapa: Paso) =>
  comoSeLeDice[etapa] ?? pasosChamba.find(e => e.id === etapa)?.nombre ?? '—'

/** Lo que el candidato tiene que entender de cada etapa: qué pasó y qué sigue. */
export const explicaEtapa: Record<Paso, string> = {
  'nuevo': 'Recibimos tu solicitud. En menos de 48 horas ves aquí qué sigue.',
  'contactado': 'Te vamos a llamar en estos días. Ten tu celular a la mano: con esa llamada sigue tu proceso.',
  'documentos': 'Escribe tu CURP y toma foto de tu INE. Si coinciden, pasas directo a tu entrevista.',
  'entrevista': 'Tienes entrevista. Te agendaremos una llamada o videollamada.',
  'pruebas': 'Vas a hacer una prueba psicométrica y de habilidades. Te decimos cómo y cuándo.',
  'oferta': 'Ya tienes tu oferta. Revísala y contéstanos.',
  'a-alta': 'Ya quedaste. Ahora sigue tu contratación: te vamos a pedir unos documentos.',
  'firma': 'Ya revisamos tus documentos y quedaron. Falta firmar tu contrato en la sede.',
  'contratado': 'Ya eres parte de Daystore. Nos vemos en tu primer día.',
}

export const varianteEtapa: Record<Paso, 'default' | 'info' | 'warning' | 'success'> = {
  'nuevo': 'default',
  'contactado': 'info',
  'documentos': 'info',
  'entrevista': 'info',
  'pruebas': 'warning',
  'oferta': 'warning',
  'a-alta': 'success',
  'firma': 'warning',
  'contratado': 'success',
}

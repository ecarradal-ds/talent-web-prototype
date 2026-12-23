'use client'

import { useUsuario, type Sesion } from '@/context/UsuarioContext'
import { sedes, type Sede } from '@/data/catalogos'
import { puestos } from '@/data/personas'
import { ingresoDe } from '@/data/procesos'
import { empleado, soloDigitos } from '@/data/usuario'
import { bajaDe, empleadosDeLaWeb, procesosDeLaWeb, procesoWeb, type EmpleadoPuente } from './puente'
import { useCierres } from './cierre'
import { useMisProcesos } from './misProcesos'

/** Lo que se le enseña en «Mi trabajo» a quien ya trabaja en Daystore. El sueldo no va, a propósito. */
export interface MiTrabajo {
  puesto: string
  sede?: Sede
  numero?: string
  /** aaaa-mm-dd */
  ingreso: string
  horario?: EmpleadoPuente['horario']
  jefe?: EmpleadoPuente['jefe']
  aprobador?: string
  equipo: string[]
  /** Su salida ya empezó, pero sigue trabajando aquí. */
  saliendo: boolean
}

/**
 * Su registro de empleado en People. Se busca por el id de su postulación, no por nombre: dos personas pueden
 * llamarse igual. Por nombre solo el empleado de ejemplo, que no entró por Chamba. Si cambió de puesto tiene
 * varias postulaciones, pero People solo manda la que cuenta hoy.
 */
function registroDe(sesion: Sesion, ids: string[]): EmpleadoPuente | undefined {
  const lista = empleadosDeLaWeb()
  return lista.filter(e => ids.includes(e.id)).sort((a, b) => b.ingreso.localeCompare(a.ingreso))[0]
    ?? (sesion.esEmpleado ? lista.find(e => e.nombre === sesion.nombre && !e.id.startsWith('s-')) : undefined)
}

/** Su trabajo de hoy en Daystore, o nada si no trabaja aquí (todavía no entra, o ya salió). */
export function useMiTrabajo(): MiTrabajo | null {
  const { sesion } = useUsuario()
  const procesos = useMisProcesos(sesion) // ya escucha el puente
  const cierreDe = useCierres(procesos)
  if (!sesion) return null

  const e = registroDe(sesion, procesos.map(p => p.id))
  if (e) {
    const puesto = puestos.find(p => p.id === e.puestoId)
    return {
      puesto: puesto?.nombre ?? '—', sede: sedes.find(s => s.id === puesto?.sede), numero: e.numero, ingreso: e.ingreso,
      horario: e.horario, jefe: e.jefe, aprobador: e.aprobador, equipo: e.equipo, saliendo: Boolean(e.saliendo),
    }
  }

  // People todavía no manda su registro (una versión vieja, o nadie la ha abierto): lo que ya se sabe por su proceso.
  const baja = bajaDe(sesion.nombre)
  if (baja?.tipo === 'baja') return null
  const contratado = procesos.filter(p => p.etapa === 'contratado' && !cierreDe(p))
    .sort((a, b) => ingresoDe(b).localeCompare(ingresoDe(a)))[0]
  const puesto = puestos.find(p => p.id === contratado?.puesto)
  if (contratado) {
    return {
      puesto: puesto?.nombre ?? '—', sede: sedes.find(s => s.id === puesto?.sede), equipo: puesto?.activos ?? [],
      ingreso: ingresoDe(contratado, procesoWeb(contratado)?.oferta?.inicio), saliendo: Boolean(baja),
    }
  }
  if (!sesion.esEmpleado) return null
  return {
    puesto: empleado.puesto, sede: sedes.find(s => s.nombre === empleado.sede), numero: empleado.numero,
    ingreso: empleado.ingreso, equipo: [], saliendo: Boolean(baja),
  }
}

/** Si este celular es de alguien que ya trabaja aquí. Sin suscribirse: es para decidir a dónde cae al entrar. */
export function yaTrabajaAqui(sesion: Sesion): boolean {
  let ids: string[] = []
  try {
    const l = JSON.parse(localStorage.getItem('chamba-solicitudes') ?? '[]') as { id: string; telefono?: string }[]
    ids = l.filter(s => soloDigitos(s.telefono ?? '') === soloDigitos(sesion.telefono)).map(s => s.id)
  } catch { /* nada guardado */ }
  if (registroDe(sesion, ids)) return true
  if (bajaDe(sesion.nombre)?.tipo === 'baja') return false
  return sesion.esEmpleado || procesosDeLaWeb().some(p => p.etapa === 'contratado' && !p.rechazado && ids.includes(p.id ?? ''))
}

const DIAS: Record<string, string> = {
  'L a S': 'Lunes a sábado', 'M a S': 'Martes a sábado', 'L a V': 'Lunes a viernes', 'V a D': 'Viernes a domingo',
}
/** «L a S» como se dice: «Lunes a sábado». */
export const diasDichos = (dias: string) => DIAS[dias] ?? dias
export const turnoDicho = (turno: string) => (turno === 'Oficina' ? 'Horario de oficina' : `Turno ${turno.toLowerCase()}`)

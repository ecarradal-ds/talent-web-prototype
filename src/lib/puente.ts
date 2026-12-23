'use client'

import { useSyncExternalStore } from 'react'
import { horarioDicho, horarios, sedes } from '@/data/catalogos'
import { candidatos, puestos, type EtapaSeleccion, type Puesto } from '@/data/personas'
import type { Paso } from '@/data/procesos'
import { fijarDocumentosPedidos, type DocumentosPedidos } from '@/data/documentos'
import { vacantes, type Vacante } from '@/data/vacantes'
import { soloDigitos } from '@/data/usuario'
import { purgarSolicitudes, type Solicitud } from './solicitudes'

// Puente con la app web de RH (People). Cuando Chamba corre dentro de su iframe, la web le manda
// lo que RH hace: vacantes publicadas, plazas cubiertas y en qué etapa va cada proceso. Sin backend:
// va por postMessage y se guarda aquí para que sobreviva a recargar.

export interface VacantePuente { puesto: Puesto; plazas: number; sueldoVisible: boolean; cubierta?: boolean }
export interface ProcesoPuente { /** Id del candidato en People: para lo que viene de Chamba es el id de la postulación (`s-…`). */ id?: string; nombre: string; puestoId: string; etapa: string; rechazado: boolean; /** Fecha real del cierre en People (aaaa-mm-dd). */ cerrado?: string; /** Rechazo sin sugerencias (no recontratable o lista negra). */ vetado?: boolean; /** La persona decidió no seguir (lo registró RH). */ porLaPersona?: boolean; fechas: Record<string, string>; docs: Record<string, string>; entrevista?: { fecha: string; hora: string; lugar: string; estado: 'agendada' | 'aceptada' | 'reagendar'; /** Cuándo la propuso RH (ms). */ propuesta?: number; resultado?: 'paso' }; /** `limite`: hasta cuándo puede responder, si RH puso fecha. */ oferta?: { sueldo: number; inicio: string; limite?: string }; /** RH aprobó su INE en People. */ identidadValidada?: boolean; /** Por qué RH le regresó su INE. */ identidadMotivo?: string; /** Lo que RH le pidió y sigue pendiente: sale como «Tienes una acción pendiente» (M-28, M-29, M-32). */ acciones?: AccionPuente[] }
/** Mismo contrato que `people-management-prototype/src/features/puente/acciones.ts`. */
export interface AccionPuente { id: string; tipo: 'corregir-documento' | 'actualizar-documento' | 'encuesta-salida'; documento?: string; nombreDocumento?: string; motivo?: string; preguntas?: string[] }
/** `vetado`: no recontratable. No se le invita a volver a postularse (tampoco se le dice el porqué). */
export interface BajaPuente { nombre: string; tipo: 'baja' | 'salida'; motivo: string; vetado?: boolean }
export interface InvitacionPuente { id: string; telefono: string; nombre: string; puestoId: string }
/** Quien trabaja hoy en Daystore, para «Mi trabajo». Mismo contrato que `people-management-prototype/src/features/puente/empleados.ts`. Sin sueldo. */
export interface EmpleadoPuente {
  /** Id de su contratación: el de la postulación en Chamba (`s-…`), o el de la persona si no entró por Chamba. */
  id: string
  nombre: string; numero: string; puestoId: string; ingreso: string
  horario?: { turno: string; dias: string; horasSemana: number }
  /** Sin valor: el puesto del jefe está vacío. */
  jefe?: { nombre: string; puesto?: string }
  aprobador?: string
  equipo: string[]
  saliendo?: boolean
}
export interface ResumenPuente { vacantes: VacantePuente[]; puestos?: Puesto[]; procesos: ProcesoPuente[]; invitaciones?: InvitacionPuente[]; bajas?: BajaPuente[]; empleados?: EmpleadoPuente[]; /** Qué documentos pide el ingreso y cuáles son opcionales. */ documentos?: DocumentosPedidos }

/** Las vacantes de fábrica, antes de que la web mande las suyas: es lo que el servidor dibuja. */
const estaticas: Vacante[] = [...vacantes]
/** Con versión 0 (servidor e hidratación) salen las de fábrica; después, las que mandó la web. */
export const vacantesDe = (version: number): Vacante[] => (version === 0 ? estaticas : vacantes)

const CLAVE = 'chamba-puente'
const oyentes = new Set<() => void>()
const suscribir = (f: () => void) => { oyentes.add(f); return () => { oyentes.delete(f) } }
let version = 0
let resumen: ResumenPuente | null = null

function limpiarDe(puestoIds: string[]) {
  try {
    const sols = JSON.parse(localStorage.getItem('chamba-solicitudes') ?? '[]') as Solicitud[]
    const ids = new Set(sols.filter(s => puestoIds.includes(s.puestoId)).map(s => s.id))
    purgarSolicitudes(puestoIds)
    if (!ids.size) return
    const ofertas = JSON.parse(localStorage.getItem('chamba-ofertas') ?? '[]') as { id: string }[]
    localStorage.setItem('chamba-ofertas', JSON.stringify(ofertas.filter(o => !ids.has(o.id))))
    for (const clave of ['chamba-documentos', 'chamba-ingreso', 'chamba-etapas', 'chamba-cerrados', 'chamba-entrevistas', 'chamba-reagendar']) {
      const m = JSON.parse(localStorage.getItem(clave) ?? 'null')
      if (m && typeof m === 'object' && !Array.isArray(m)) {
        for (const id of ids) delete m[id]
        localStorage.setItem(clave, JSON.stringify(m))
      }
    }
  } catch { /* sin almacenamiento */ }
}

/** Pone las vacantes de la web en las listas que usa toda la app, en el mismo arreglo. */
function aplicar(r: ResumenPuente) {
  fijarDocumentosPedidos(r.documentos)
  if (r.puestos) {
    // Lo que RH eliminó en la web se va también de aquí: el puesto y todo lo suyo (solicitudes, ofertas, documentos, ingreso).
    const vivos = new Set(r.puestos.map(p => p.id))
    const idsBorrados = puestos.filter(p => !vivos.has(p.id)).map(p => p.id)
    if (idsBorrados.length) {
      for (const id of idsBorrados) puestos.splice(puestos.findIndex(p => p.id === id), 1)
      limpiarDe(idsBorrados)
    }
  }
  for (const p of r.puestos ?? []) {
    const i = puestos.findIndex(x => x.id === p.id)
    if (i >= 0) Object.assign(puestos[i], p); else puestos.push({ ...p })
  }
  const nuevas: Vacante[] = []
  for (const v of r.vacantes) {
    const i = puestos.findIndex(p => p.id === v.puesto.id)
    if (i >= 0) Object.assign(puestos[i], v.puesto); else puestos.push({ ...v.puesto })
    if (v.cubierta || v.plazas <= 0) continue
    const sede = sedes.find(s => s.id === v.puesto.sede)
    if (!sede) continue
    const h = horarios.find(x => x.id === v.puesto.horario)
    nuevas.push({
      puesto: puestos.find(p => p.id === v.puesto.id)!,
      sede,
      plazas: v.plazas,
      postulados: candidatos.filter(c => c.puesto === v.puesto.id).length,
      horario: h ? horarioDicho(h) : '—',
      publicada: vacantes.find(x => x.puesto.id === v.puesto.id)?.publicada ?? new Date().toISOString().slice(0, 10),
      sueldoVisible: v.sueldoVisible && v.puesto.sueldoBase > 0,
    })
  }
  vacantes.splice(0, vacantes.length, ...nuevas)
}

export function recibirResumen(r: ResumenPuente) {
  resumen = r
  try { localStorage.setItem(CLAVE, JSON.stringify(r)) } catch { /* sin almacenamiento */ }
  aplicar(r)
  version++
  oyentes.forEach(f => f())
}

/** Al cargar en el cliente: retoma lo último que mandó la web, para no mostrar lo viejo mientras llega. */
export function retomarPuente() {
  if (resumen) return
  try {
    const crudo = localStorage.getItem(CLAVE)
    if (crudo) { resumen = JSON.parse(crudo) as ResumenPuente; aplicar(resumen); version++ }
  } catch { /* nada guardado */ }
}

/** Cambia cada vez que la web manda algo nuevo: úsalo en pantallas que lean vacantes o puestos. */
export const usePuente = () => useSyncExternalStore(suscribir, () => version, () => 0)

export const procesosDeLaWeb = () => resumen?.procesos ?? []
export const empleadosDeLaWeb = () => resumen?.empleados ?? []
export const invitacionesDe = (telefono: string) => (resumen?.invitaciones ?? []).filter(i => soloDigitos(i.telefono) === soloDigitos(telefono))

const ETAPAS: Record<string, Paso> = {
  nuevo: 'nuevo', llamada: 'contactado', documentos: 'documentos', entrevista: 'entrevista',
  oferta: 'oferta', ingreso: 'a-alta', contratado: 'contratado',
}
export const etapaDeLaWeb = (e: string): Paso | undefined => ETAPAS[e] as (EtapaSeleccion | Paso | undefined)

/**
 * El proceso de la web que corresponde a este proceso, si RH ya lo movió. Se busca por id (el de la
 * postulación): dos personas con el mismo nombre no deben verse una a la otra. Solo si la web no
 * manda ids (versión vieja) o es un proceso que RH ya tenía, se cae al nombre y la vacante.
 */
export const procesoWeb = (c: { id: string; nombre: string; puesto?: string }) => {
  const web = procesosDeLaWeb()
  const porId = web.find(p => p.id === c.id)
  if (porId) return porId
  if (c.id.startsWith('s-') && web.some(p => p.id)) return undefined
  const n = c.nombre.trim().toLowerCase()
  return web.find(p => p.puestoId === (c.puesto ?? '') && p.nombre.trim().toLowerCase() === n)
}

/** Si RH dio de baja (o ya inició la salida) a esta persona en la web. */
export const bajaDe = (nombre: string): BajaPuente | undefined => {
  const n = nombre.trim().toLowerCase()
  return (resumen?.bajas ?? []).find(b => b.nombre.trim().toLowerCase() === n)
}

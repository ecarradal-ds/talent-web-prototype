'use client'

import { useSyncExternalStore } from 'react'
import { identificar, soloDigitos } from '@/data/usuario'

/**
 * Cuentas de Chamba para el prototipo: la llave es el celular (10 dígitos). No hay contraseña ni
 * código: con escribir el celular se entra como esa persona. Se guarda en la base compartida
 * (`chamba-cuentas`), así que una cuenta creada en un teléfono sirve en cualquier otro.
 */
export interface Cuenta {
  telefono: string
  nombre: string
  correo?: string
  esEmpleado?: boolean
  /** ISO: cuándo se creó, para listar primero las más nuevas. */
  creada: string
}

const CLAVE = 'chamba-cuentas'
const VACIO: Record<string, Cuenta> = {}
const oyentes = new Set<() => void>()
const suscribir = (f: () => void) => { oyentes.add(f); return () => { oyentes.delete(f) } }

if (typeof window !== 'undefined') {
  // También cuando la base trae cuentas creadas en otro teléfono.
  window.addEventListener('storage', e => { if (e.key === CLAVE || e.key === 'chamba-solicitudes') oyentes.forEach(f => f()) })
}

let cache: { crudo: string | null; valor: Record<string, Cuenta> } = { crudo: null, valor: VACIO }

function leer(): Record<string, Cuenta> {
  let crudo: string | null = null
  try { crudo = localStorage.getItem(CLAVE) } catch { crudo = null }
  if (crudo !== cache.crudo) {
    let valor = VACIO
    try {
      const m = crudo ? JSON.parse(crudo) : null
      if (m && typeof m === 'object' && !Array.isArray(m)) valor = m as Record<string, Cuenta>
    } catch { valor = VACIO }
    cache = { crudo, valor }
  }
  return cache.valor
}

/** Crea la cuenta o le actualiza nombre y correo. Lo vacío no pisa lo que ya había. */
export function registrarCuenta(c: { telefono: string; nombre: string; correo?: string; esEmpleado?: boolean }) {
  const tel = soloDigitos(c.telefono)
  if (tel.length !== 10 || !c.nombre.trim()) return
  const m = leer()
  const previa = m[tel]
  const nueva: Cuenta = {
    telefono: tel,
    nombre: c.nombre.trim() || previa?.nombre || '',
    correo: c.correo?.trim() || previa?.correo,
    esEmpleado: c.esEmpleado ?? previa?.esEmpleado,
    creada: previa?.creada ?? new Date().toISOString(),
  }
  if (previa && JSON.stringify(previa) === JSON.stringify(nueva)) return
  try { localStorage.setItem(CLAVE, JSON.stringify({ ...m, [tel]: nueva })) } catch { /* modo privado */ }
  oyentes.forEach(f => f())
}

/** Solicitudes guardadas (sin importar el store de solicitudes, para no hacer un ciclo). */
function solicitudesCrudas(): { telefono: string; nombre: string; correo?: string; esEmpleado?: boolean }[] {
  try {
    const l = JSON.parse(localStorage.getItem('chamba-solicitudes') ?? '[]')
    return Array.isArray(l) ? l : []
  } catch { return [] }
}

/**
 * ¿Quién es este celular? Primero sus cuentas, luego quien ya aplicó con ese número (aunque haya sido
 * en otro teléfono) y al final los datos de ejemplo de RH. Null: es alguien nuevo.
 */
export function buscarCuenta(telefono: string): Cuenta | null {
  const tel = soloDigitos(telefono)
  const propia = leer()[tel]
  if (propia) return propia
  const sol = solicitudesCrudas().filter(s => soloDigitos(s.telefono ?? '') === tel && s.nombre).pop()
  if (sol) return { telefono: tel, nombre: sol.nombre, correo: sol.correo, esEmpleado: sol.esEmpleado, creada: '' }
  const rh = identificar(tel)
  return rh ? { telefono: tel, nombre: rh.nombre, esEmpleado: rh.esEmpleado, creada: '' } : null
}

let cacheLista: { base: Record<string, Cuenta>; sol: string | null; valor: Cuenta[] } = { base: VACIO, sol: null, valor: [] }

/** Todas las personas de la prueba (cuentas y quien ya aplicó), de la más nueva a la más vieja. */
function lista(): Cuenta[] {
  const base = leer()
  let sol: string | null = null
  try { sol = localStorage.getItem('chamba-solicitudes') } catch { sol = null }
  if (base === cacheLista.base && sol === cacheLista.sol) return cacheLista.valor
  const todas: Record<string, Cuenta> = {}
  solicitudesCrudas().forEach(s => {
    const tel = soloDigitos(s.telefono ?? '')
    if (tel.length === 10 && s.nombre) todas[tel] = { telefono: tel, nombre: s.nombre, correo: s.correo, esEmpleado: s.esEmpleado, creada: '' }
  })
  Object.values(base).forEach(c => { todas[c.telefono] = c })
  const valor = Object.values(todas).sort((a, b) => b.creada.localeCompare(a.creada))
  cacheLista = { base, sol, valor }
  return valor
}

const SIN_CUENTAS: Cuenta[] = []

export function useCuentas(): Cuenta[] {
  return useSyncExternalStore(suscribir, lista, () => SIN_CUENTAS)
}

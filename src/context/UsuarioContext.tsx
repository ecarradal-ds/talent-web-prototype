'use client'

import { createContext, useContext, useSyncExternalStore } from 'react'
import { registrarCuenta } from '@/lib/cuentas'

/** Quién entró. Sin sesión, la persona ve vacantes y puede postularse, pero nada suyo. */
export interface Sesion {
  /** Solo dígitos: es la llave con la que la reconocemos. */
  telefono: string
  nombre: string
  esEmpleado: boolean
}

interface UsuarioContextValue {
  sesion: Sesion | null
  entrar: (sesion: Sesion) => void
  salir: () => void
  /** Falso mientras no hidrata: evita enseñar lo de «sin cuenta» a quien ya entró. */
  listo: boolean
}

const UsuarioContext = createContext<UsuarioContextValue | undefined>(undefined)

// Mismo truco que el tema y la ubicación: se lee de localStorage con useSyncExternalStore.
// El valor se cachea porque useSyncExternalStore compara por identidad, y parsear el JSON
// en cada lectura devolvería un objeto distinto cada vez.
const CLAVE = 'chamba-sesion'
const oyentes = new Set<() => void>()
const suscribir = (f: () => void) => { oyentes.add(f); return () => { oyentes.delete(f) } }

let cache: { crudo: string | null; valor: Sesion | null } = { crudo: null, valor: null }

const leer = (): Sesion | null => {
  let crudo: string | null = null
  try { crudo = localStorage.getItem(CLAVE) } catch { crudo = null }
  if (crudo !== cache.crudo) {
    let valor: Sesion | null = null
    if (crudo) {
      try {
        const s = JSON.parse(crudo) as Partial<Sesion>
        if (s && typeof s.telefono === 'string' && typeof s.nombre === 'string') {
          valor = { telefono: s.telefono, nombre: s.nombre, esEmpleado: Boolean(s.esEmpleado) }
        }
      } catch { valor = null }
    }
    cache = { crudo, valor }
  }
  return cache.valor
}

const guardar = (s: Sesion | null) => {
  try {
    if (s) { localStorage.setItem(CLAVE, JSON.stringify(s)); registrarCuenta(s) }
    else localStorage.removeItem(CLAVE)
  } catch { /* modo privado */ }
  oyentes.forEach(f => f())
}

/**
 * La sesión de Chamba (solo en este navegador). La llave es el celular: en el prototipo se entra
 * escribiéndolo, sin código (ver `/entrar` y `@/lib/cuentas`). Cada sesión queda como cuenta en la base.
 */
export function UsuarioProvider({ children }: { children: React.ReactNode }) {
  const sesion = useSyncExternalStore(suscribir, leer, () => null)
  // En el servidor y durante la hidratación da false; ya en el cliente, true.
  const listo = useSyncExternalStore(suscribir, () => true, () => false)

  return (
    <UsuarioContext.Provider value={{ sesion, entrar: guardar, salir: () => guardar(null), listo }}>
      {children}
    </UsuarioContext.Provider>
  )
}

export function useUsuario() {
  const ctx = useContext(UsuarioContext)
  if (!ctx) throw new Error('useUsuario debe usarse dentro de UsuarioProvider')
  return ctx
}

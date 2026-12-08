'use client'

import { createContext, useContext, useSyncExternalStore } from 'react'
import { ubicacionConcedida } from '@/data/usuario'

/** Qué contestó la persona cuando le pedimos su ubicación. */
export type Permiso = 'sin-preguntar' | 'si' | 'no'

interface UbicacionContextValue {
  permiso: Permiso
  /** Dónde está, si lo dejó saber. Sin permiso no hay ubicación y no se muestran distancias. */
  ubicacion: typeof ubicacionConcedida | undefined
  aceptar: () => void
  rechazar: () => void
  /** Vuelve a dejar la pregunta sin contestar, para que salga otra vez el diálogo. */
  preguntar: () => void
  /** Falso mientras no hidrata: evita que el diálogo parpadee a quien ya contestó. */
  listo: boolean
}

const UbicacionContext = createContext<UbicacionContextValue | undefined>(undefined)

// Mismo truco que el tema y el rol: se lee de localStorage con useSyncExternalStore.
const oyentes = new Set<() => void>()
const suscribir = (f: () => void) => { oyentes.add(f); return () => { oyentes.delete(f) } }
const leer = (): Permiso => {
  try {
    const v = localStorage.getItem('chamba-ubicacion')
    return v === 'si' || v === 'no' ? v : 'sin-preguntar'
  } catch { return 'sin-preguntar' }
}
const guardar = (p: Permiso) => {
  try {
    if (p === 'sin-preguntar') localStorage.removeItem('chamba-ubicacion')
    else localStorage.setItem('chamba-ubicacion', p)
  } catch { /* modo privado */ }
  oyentes.forEach(f => f())
}

/**
 * El permiso de ubicación del prototipo. No se le pide nada al navegador: si acepta, se usa
 * una ubicación fija de prueba (San Joaquín, Lago Onega).
 */
export function UbicacionProvider({ children }: { children: React.ReactNode }) {
  const permiso = useSyncExternalStore(suscribir, leer, () => 'sin-preguntar' as Permiso)
  // En el servidor y durante la hidratación da false; ya en el cliente, true.
  const listo = useSyncExternalStore(suscribir, () => true, () => false)

  return (
    <UbicacionContext.Provider
      value={{
        permiso,
        ubicacion: permiso === 'si' ? ubicacionConcedida : undefined,
        aceptar: () => guardar('si'),
        rechazar: () => guardar('no'),
        preguntar: () => guardar('sin-preguntar'),
        listo,
      }}
    >
      {children}
    </UbicacionContext.Provider>
  )
}

export function useUbicacion() {
  const ctx = useContext(UbicacionContext)
  if (!ctx) throw new Error('useUbicacion debe usarse dentro de UbicacionProvider')
  return ctx
}

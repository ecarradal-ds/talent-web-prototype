'use client'

import { useSyncExternalStore } from 'react'

/**
 * Si el menú de la web va con sus palabras o nada más con los iconos. Quien ya se sabe la
 * app quiere la pantalla; quien llega por primera vez quiere leer de qué se trata, así que
 * empieza abierto y se queda como lo haya dejado.
 */
const CLAVE_MENU = 'chamba-menu'
const oyentesMenu = new Set<() => void>()
const suscribirMenu = (f: () => void) => { oyentesMenu.add(f); return () => { oyentesMenu.delete(f) } }

const leerMenu = (): boolean => {
  try { return localStorage.getItem(CLAVE_MENU) === 'iconos' } catch { return false }
}

export function alternarMenu() {
  try { localStorage.setItem(CLAVE_MENU, leerMenu() ? 'abierto' : 'iconos') } catch { /* modo privado */ }
  oyentesMenu.forEach(f => f())
}

/** Abierto en el servidor y durante la hidratación: es lo que pinta el servidor. */
export const useMenuEnIconos = () => useSyncExternalStore(suscribirMenu, leerMenu, () => false)

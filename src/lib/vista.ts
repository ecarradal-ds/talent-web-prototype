'use client'

import { useSyncExternalStore } from 'react'

/**
 * Cómo se está viendo Chamba en esta pantalla:
 *
 * - `web`: menú de un lado y contenido en columna, como una app de escritorio.
 * - `lateral`: el teléfono, con el menú de lado que se abre con el botón de barras.
 * - `inferior`: el teléfono, con el menú de pestañas abajo, al alcance del pulgar.
 *
 * Las dos del teléfono existen para poder compararlas en una demo; en una computadora se
 * dibujan dentro de un marco de teléfono. Es andamio de prototipo: se va con la barra ámbar
 * el día que esto tenga registro de verdad.
 */
export type Vista = 'web' | 'lateral' | 'inferior'

const VISTAS: Vista[] = ['web', 'lateral', 'inferior']

const CLAVE = 'chamba-vista'
const oyentes = new Set<() => void>()
const suscribir = (f: () => void) => { oyentes.add(f); return () => { oyentes.delete(f) } }

function leer(): Vista {
  try {
    const guardado = localStorage.getItem(CLAVE)
    // Lo guardado antes decía «celular», que era el menú de lado.
    if (guardado === 'celular' || guardado === 'lateral') return 'inferior'
    return VISTAS.find(v => v === guardado) ?? 'web'
  } catch { return 'web' }
}

/** Las dos vistas del teléfono comparten marco; lo que cambia es dónde va el menú. */
export const enTelefono = (vista: Vista) => vista !== 'web'

export function verComo(vista: Vista) {
  try { localStorage.setItem(CLAVE, vista) } catch { /* modo privado */ }
  oyentes.forEach(f => f())
}

/** En el servidor y durante la hidratación, web: es lo que pinta el servidor. */
export const useVista = () => useSyncExternalStore(suscribir, leer, () => 'web' as Vista)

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

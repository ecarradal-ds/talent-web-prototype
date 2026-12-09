'use client'

import { useParams } from 'next/navigation'
import { useSyncExternalStore } from 'react'

/**
 * El id de la ruta (`/vacantes/<id>`, `/mis-procesos/<id>`).
 *
 * Cuando Chamba va exportada como sitio estático dentro de la web, esas rutas se generan una sola
 * vez con el id «_» y el servidor reescribe cualquier id a esa página; entonces el id de verdad
 * se lee de la dirección del navegador. En `npm run dev` llega directo de la ruta.
 */
export const ID_COMODIN = '_'

const nadie = () => () => {}

function idDeLaDireccion(): string | undefined {
  const partes = window.location.pathname.split('/').filter(Boolean)
  const i = partes.findIndex(p => p === 'vacantes' || p === 'mis-procesos')
  return i >= 0 && partes[i + 1] ? decodeURIComponent(partes[i + 1]) : undefined
}

export function useIdDeRuta(): string {
  const { id } = useParams<{ id: string }>()
  const real = useSyncExternalStore(nadie, idDeLaDireccion, () => undefined)
  return id === ID_COMODIN ? real ?? id : id
}

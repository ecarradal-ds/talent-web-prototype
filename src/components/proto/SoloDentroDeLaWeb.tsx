'use client'

import { useEffect } from 'react'

/**
 * Chamba y la web de RH se hablan por la ventana de la web (`/movil`), que es la que trae el
 * selector Web | Móvil y pasa los datos de un lado a otro. Si alguien abre Chamba directo (por
 * ejemplo el puerto 3001), se le manda a esa ventana, en la misma pantalla en la que estaba.
 */
export function SoloDentroDeLaWeb() {
  useEffect(() => {
    if (window.parent !== window) return // ya va dentro de la web
    const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
    // Exportada va en el mismo dominio que la web; en desarrollo, la web corre en el 3000.
    const web = base ? window.location.origin : `${window.location.protocol}//${window.location.hostname}:3000`
    const ruta = window.location.pathname.slice(base.length) + window.location.search
    window.location.replace(`${web}/movil?ruta=${encodeURIComponent(ruta)}`)
  }, [])

  return null
}

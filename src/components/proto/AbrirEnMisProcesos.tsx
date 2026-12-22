'use client'

import { useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useUsuario } from '@/context/UsuarioContext'
import { useTieneAlgoQueHacer } from '@/lib/queHacer'

/** Solo al abrir la app: después la persona se mueve con libertad (Vacantes sigue a un toque). */
const VENTANA_MS = 4000
let abierta = 0
let decidido = false

/**
 * Si la persona tiene algo por hacer en un proceso, la app abre en Mis procesos y no en Vacantes. Se espera un
 * momento a que llegue lo último de RH; pasado ese rato, o si ya se movió a otra pantalla, no se le cambia nada.
 */
export function AbrirEnMisProcesos() {
  const router = useRouter()
  const pathname = usePathname()
  const { sesion } = useUsuario()
  const pendiente = useTieneAlgoQueHacer(sesion)

  useEffect(() => {
    if (!abierta) abierta = Date.now()
    if (decidido) return
    if (pathname !== '/vacantes' || Date.now() - abierta > VENTANA_MS) { decidido = true; return }
    if (sesion && pendiente) { decidido = true; router.replace('/mis-procesos') }
  }, [pathname, sesion, pendiente, router])

  return null
}

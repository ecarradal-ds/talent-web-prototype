'use client'

import { useRouter } from 'next/navigation'
import { Monitor, PanelBottom } from 'lucide-react'
import { Button } from '@/components/ds'
import { useVista, verComo, type Vista } from '@/lib/vista'

/** Las tres formas de ver la app, dichas por dónde queda el menú. */
const VISTAS: { id: Vista; nombre: string; Icono: typeof Monitor }[] = [
  { id: 'web', nombre: 'Web', Icono: Monitor },
  { id: 'inferior', nombre: 'Menú abajo', Icono: PanelBottom },
]
import { useUsuario } from '@/context/UsuarioContext'
import { empleado, soloDigitos } from '@/data/usuario'

/**
 * Barra de prototipo: atajos para entrar sin pasar por el código, y para salir.
 * Se va cuando el registro sea de verdad; el flujo que imita ya es el de `/entrar`.
 */
export function CambiarUsuario() {
  const { sesion, entrar } = useUsuario()
  const vista = useVista()
  const router = useRouter()

  return (
    <div className="flex shrink-0 items-center justify-center gap-3 border-b border-amber-200 bg-amber-50 px-4 py-2 dark:border-amber-500/30 dark:bg-amber-500/10 sm:rounded-lg sm:border">
      {/* Cómo se está viendo: web, o el teléfono con el menú de lado o abajo. */}
      <div className="hidden shrink-0 items-center gap-1 rounded-full border border-amber-300 p-0.5 sm:flex dark:border-amber-500/40">
        {VISTAS.map(({ id, nombre, Icono }) => (
          <Button
            key={id}
            variant={vista === id ? 'secondary' : 'ghost'}
            size="sm"
            aria-pressed={vista === id}
            onClick={() => verComo(id)}
            leftIcon={<Icono aria-hidden="true" />}
          >
            {nombre}
          </Button>
        ))}
      </div>

      {!sesion && (
        <div className="flex shrink-0 gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => entrar({
              telefono: soloDigitos(empleado.telefono),
              nombre: empleado.nombre,
              esEmpleado: true,
            })}
          >
            Empleado
          </Button>
          <Button variant="ghost" size="sm" onClick={() => router.push('/entrar?volver=/vacantes')}>
            Entrar
          </Button>
        </div>
      )}
    </div>
  )
}

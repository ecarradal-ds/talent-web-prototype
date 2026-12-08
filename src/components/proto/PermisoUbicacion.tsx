'use client'

import { MapPin } from 'lucide-react'
import { Button, Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ds'
import { useUbicacion } from '@/context/UbicacionContext'

/**
 * Le pide su ubicación la primera vez que entra a vacantes. Si dice que no, ve todas las
 * vacantes igual: nada se esconde por no aceptar.
 */
export function PermisoUbicacion() {
  const { permiso, listo, aceptar, rechazar } = useUbicacion()

  return (
    <Dialog open={listo && permiso === 'sin-preguntar'} onOpenChange={abierto => { if (!abierto) rechazar() }}>
      <DialogContent size="sm" showClose={false} className="text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
          <MapPin className="w-7 h-7" aria-hidden="true" />
        </span>

        <DialogTitle className="mt-4">¿Te mostramos lo que está cerca de ti?</DialogTitle>
        <DialogDescription className="mt-2 text-base">
          Con tu ubicación te ponemos primero las vacantes que te quedan cerca. No la guardamos
          ni se la damos a nadie, y puedes cambiar de opinión cuando quieras.
        </DialogDescription>

        <div className="mt-6 flex flex-col gap-2">
          <Button size="lg" fullWidth onClick={aceptar}>Sí, usar mi ubicación</Button>
          <Button variant="ghost" size="lg" fullWidth onClick={rechazar}>Ahora no</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

'use client'

import Link from 'next/link'
import { BellRing, ChevronRight } from 'lucide-react'
import { Card } from '@/components/ds'
import { pendientesDe, tituloAccion, useAccionesHechas } from '@/lib/acciones'
import { usePuente } from '@/lib/puente'
import { puestos } from '@/data/personas'
import type { Proceso } from '@/data/procesos'

/**
 * «Tienes una acción pendiente»: lo que RH le pidió desde People (volver a subir o actualizar un documento,
 * contestar la encuesta de salida). Regla general: todo lo que le toca hacer a la persona le sale así.
 * Se monta en Mis procesos, en Mi perfil y dentro del paso de su proceso.
 */
export function AccionesPendientes({ procesos, conPuesto = false, className }: {
  procesos: Proceso[]
  /** En listas con varios procesos, dice de cuál vacante es. */
  conPuesto?: boolean
  className?: string
}) {
  usePuente() // se vuelve a pintar cuando RH pide algo
  const hechas = useAccionesHechas()
  const pendientes = pendientesDe(procesos, hechas)
  if (!pendientes.length) return null

  return (
    <div className={className ?? 'flex flex-col gap-2'}>
      {pendientes.map(({ proceso, accion }) => (
        <Link key={accion.id} href={`/mis-procesos/${proceso.id}/accion?a=${accion.id}`} className="cursor-pointer">
          <Card padding="md" hoverable className="flex items-center gap-3 border-amber-300 bg-amber-50 dark:border-amber-500/40 dark:bg-amber-500/10">
            <BellRing className="h-6 w-6 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-amber-800 dark:text-amber-300">Tienes una acción pendiente</p>
              <p className="text-base font-semibold text-slate-900 dark:text-slate-100">{tituloAccion(accion)}</p>
              {accion.motivo && <p className="text-sm text-slate-600 dark:text-slate-300">«{accion.motivo}»</p>}
              {conPuesto && <p className="text-xs text-slate-500 dark:text-slate-400">{puestos.find(p => p.id === proceso.puesto)?.nombre ?? 'Tu proceso'}</p>}
            </div>
            <ChevronRight className="h-6 w-6 shrink-0 text-slate-400 dark:text-slate-500" aria-hidden="true" />
          </Card>
        </Link>
      ))}
    </div>
  )
}

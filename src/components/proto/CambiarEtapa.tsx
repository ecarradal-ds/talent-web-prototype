'use client'

import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ds'
import { etapaVecina, fijarEtapa, soltarEtapa } from '@/lib/etapas'
import { cerrarProceso, reabrirProceso, useCerrados } from '@/lib/cierre'
import { nombreEtapa } from '@/data/usuario'
import type { Paso } from '@/data/procesos'

/**
 * Barra de prototipo: mueve este proceso por las etapas, y lo cierra o lo reabre, para poder
 * enseñar el recorrido completo sin tocar los datos. Se va con el backend.
 */
export function CambiarEtapa({ id, etapa, forzada }: { id: string; etapa: Paso; forzada: boolean }) {
  const cerrado = useCerrados().includes(id)

  return (
    <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 dark:border-amber-500/30 dark:bg-amber-500/10">
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-2xs font-medium uppercase tracking-wide text-amber-700 dark:text-amber-300">
            Prototipo · etapa
          </p>
          <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
            {nombreEtapa(etapa)}
          </p>
        </div>

        {forzada && (
          <Button
            variant="ghost"
            size="sm"
            aria-label="Dejar la etapa como estaba"
            onClick={() => soltarEtapa(id)}
            leftIcon={<RotateCcw aria-hidden="true" />}
          />
        )}
        <Button
          variant="ghost"
          size="sm"
          aria-label="Etapa anterior"
          onClick={() => fijarEtapa(id, etapaVecina(etapa, -1))}
          leftIcon={<ChevronLeft aria-hidden="true" />}
        />
        <Button
          variant="ghost"
          size="sm"
          aria-label="Etapa siguiente"
          onClick={() => fijarEtapa(id, etapaVecina(etapa, 1))}
          leftIcon={<ChevronRight aria-hidden="true" />}
        />
      </div>

      {/* Cerrar a mano, para poder enseñar cómo se le dice que no se dio. */}
      <button
        type="button"
        onClick={() => (cerrado ? reabrirProceso(id) : cerrarProceso(id))}
        className="mt-1 cursor-pointer text-2xs font-medium uppercase tracking-wide text-amber-700 underline hover:no-underline dark:text-amber-300"
      >
        {cerrado ? 'Reabrir este proceso' : 'Cerrar este proceso'}
      </button>
    </div>
  )
}

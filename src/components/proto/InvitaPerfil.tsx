'use client'

import Link from 'next/link'
import { ArrowRight, Sparkles } from 'lucide-react'
import { Card, Progress } from '@/components/ds'
import { tiposDocumento } from '@/data/catalogos'
import { entregaDe, PERFIL, useEntregas } from '@/lib/documentos'
import { DOCUMENTOS_BASE, queTanCompleto, usePerfil } from '@/lib/perfil'

/** Qué tan completo está el perfil de quien tiene la sesión (las mismas partes de «Mis datos»). */
export function useQueTanCompleto() {
  const perfil = usePerfil()
  const entregas = useEntregas()
  const base = tiposDocumento.filter(d => DOCUMENTOS_BASE.includes(d.id))
  const subidos = base.filter(d => entregaDe(entregas, PERFIL()).archivos[d.id]).length
  return queTanCompleto(perfil, subidos)
}

/**
 * La invitación a completar el perfil (CH-02): breve, amable y en un solo lugar por pantalla (¡Listo!, Mis
 * procesos y Mi perfil). Toda la tarjeta lleva a «Mis datos». Si el perfil ya está completo, no sale.
 */
export function InvitaPerfil({ conAvance = false, className }: { conAvance?: boolean; className?: string }) {
  const { listos, total } = useQueTanCompleto()
  if (listos >= total) return null
  return (
    <Link href="/mi-perfil/datos" className={className ? `block cursor-pointer ${className}` : 'block cursor-pointer'}>
      <Card padding="md" variant="accent" hoverable className="flex flex-col gap-2 text-left">
        <p className="flex items-start gap-2 text-base text-slate-700 dark:text-slate-200">
          <Sparkles className="mt-0.5 w-5 h-5 shrink-0 text-amber-500 dark:text-amber-400" aria-hidden="true" />
          <span>
            <strong className="font-semibold text-slate-900 dark:text-slate-100">Completa tus datos y consigue chamba más rápido:</strong>{' '}
            RH ve primero los perfiles completos.
          </span>
        </p>
        {conAvance && (
          <>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-slate-900 dark:text-slate-100">{listos}</span> de {total}
            </p>
            <Progress value={listos} max={total} size="md" variant="default" />
          </>
        )}
        <span className="flex items-center gap-1 text-base font-medium text-blue-600 dark:text-blue-400">
          Completar mis datos
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </span>
      </Card>
    </Link>
  )
}

'use client'

import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * El título de una pantalla de adentro, con la flecha de regreso a su lado. No va en una
 * barra aparte —sería decir dos veces dónde estás— y se queda pegado arriba mientras se
 * recorre, para no tener que regresarse hasta arriba para salir.
 */
export function TituloPantalla({
  volver, children, className,
}: { volver: string; children: React.ReactNode; className?: string }) {
  return (
    <h2 className={cn(
      'relative flex items-center gap-2 text-2xl font-bold leading-tight text-slate-900 dark:text-slate-100',
      'sticky top-[-1.25rem] z-10 -mx-4 bg-white px-4 pt-5 pb-4 dark:bg-slate-900',
      'lg:[.vista-web_&]:-mx-8 lg:[.vista-web_&]:bg-slate-50 lg:[.vista-web_&]:px-8 dark:lg:[.vista-web_&]:bg-slate-950',
      // Una franja del mismo fondo arriba: así nada se asoma por encima al recorrer.
      "before:absolute before:inset-x-0 before:bottom-full before:h-8 before:bg-white before:content-[''] dark:before:bg-slate-900",
      'lg:[.vista-web_&]:before:bg-slate-50 dark:lg:[.vista-web_&]:before:bg-slate-950',
      className,
    )}>
      <Link
        href={volver}
        aria-label="Regresar"
        className="inline-flex shrink-0 cursor-pointer text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
      >
        <ArrowLeft className="w-6 h-6" aria-hidden="true" />
      </Link>
      <span className="min-w-0">{children}</span>
    </h2>
  )
}

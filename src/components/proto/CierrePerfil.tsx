'use client'

import { AlertCircle, CheckCircle2 } from 'lucide-react'
import { Button, Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ds'
import { useQueTanCompleto } from '@/components/proto/InvitaPerfil'

/**
 * El cierre de su perfil: al terminar de llenar o al salir se le dice qué le falta, por su nombre, y qué sigue
 * (retro de Jimena, 2026-12-22: «llevo 6 de 8» sin decir cuáles, y al salir no pasaba nada).
 */
export function CierrePerfil({ abierto, cerrar, completar = cerrar, continuar, textoContinuar }: {
  abierto: boolean; cerrar: () => void; completar?: () => void; continuar: () => void; textoContinuar: string
}) {
  const { faltan } = useQueTanCompleto()
  const completo = faltan.length === 0
  const Icono = completo ? CheckCircle2 : AlertCircle
  return (
    <Dialog open={abierto} onOpenChange={o => { if (!o) cerrar() }}>
      <DialogContent size="sm">
        <Icono className={completo ? 'h-10 w-10 text-emerald-500 dark:text-emerald-400' : 'h-10 w-10 text-amber-500 dark:text-amber-400'} aria-hidden="true" />
        <DialogTitle className="mt-3">{completo ? '¡Listo! Tu perfil está completo' : 'Guardamos tus datos'}</DialogTitle>
        <DialogDescription className="mt-2 text-base">
          Valoraremos tu perfil y, si cumples con los requisitos, nuestro equipo de Atracción de Talento se pondrá en contacto contigo.
        </DialogDescription>
        {!completo && (
          <>
            <p className="mt-4 text-base font-semibold text-slate-900 dark:text-slate-100">Todavía te {faltan.length === 1 ? 'falta' : 'faltan'}:</p>
            <FaltaEnPerfil faltan={faltan} />
          </>
        )}
        <div className="mt-6 flex flex-col gap-2">
          {!completo && <Button size="lg" fullWidth onClick={completar}>Completar lo que falta</Button>}
          <Button size="lg" fullWidth variant={completo ? 'primary' : 'ghost'} onClick={continuar}>{textoContinuar}</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export function FaltaEnPerfil({ faltan }: { faltan: string[] }) {
  return (
    <ul className="mt-2 flex flex-col gap-1.5">
      {faltan.map(f => (
        <li key={f} className="flex items-start gap-2 text-base text-slate-700 dark:text-slate-200">
          <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500 dark:bg-amber-400" aria-hidden="true" />{f}
        </li>
      ))}
    </ul>
  )
}

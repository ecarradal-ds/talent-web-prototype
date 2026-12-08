'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogTitle } from '@/components/ds'

/**
 * Qué hacer cuando ya no tienes el número con el que te registraste. Pasa seguido: estos
 * celulares se pierden, se roban o cambian de dueño, y con ellos se iría el proceso.
 */
export function CambieDeCelular() {
  const [abierto, setAbierto] = useState(false)

  return (
    <>
      <button
        type="button"
        onClick={() => setAbierto(true)}
        className="cursor-pointer text-sm text-blue-600 hover:underline dark:text-blue-400"
      >
        Cambié de celular
      </button>

      <Dialog open={abierto} onOpenChange={setAbierto}>
        <DialogContent size="sm">
          <DialogTitle>¿Cambiaste de celular?</DialogTitle>
          <p className="mt-2 text-base text-slate-700 dark:text-slate-200">
            No se pierde tu proceso. Lo movemos a tu número nuevo.
          </p>

          <ol className="mt-4 flex flex-col gap-3">
            {[
              'Escríbenos por el mismo WhatsApp donde te contactamos, o dile a tu reclutador en la sede.',
              'Te pedimos un dato para confirmar que eres tú: tu nombre completo y tu CURP.',
              'Movemos tu cuenta a tu número nuevo, con todo lo que llevas.',
            ].map((paso, i) => (
              <li key={paso} className="flex items-start gap-3 text-base text-slate-700 dark:text-slate-200">
                <span
                  className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                  aria-hidden="true"
                >
                  {i + 1}
                </span>
                {paso}
              </li>
            ))}
          </ol>

          <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
            Mientras tanto puedes entrar con tu número nuevo y postularte otra vez; cuando
            juntemos las cuentas no pierdes nada.
          </p>
        </DialogContent>
      </Dialog>
    </>
  )
}

'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogTitle } from '@/components/ds'

/**
 * El aviso de privacidad, en corto y en la pantalla donde se dan los datos. No es una
 * palomita que haya que marcar: al continuar se acepta, y aquí se dice qué se acepta.
 */
export function AvisoPrivacidad() {
  const [abierto, setAbierto] = useState(false)

  return (
    <>
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Al continuar aceptas que te escribamos por WhatsApp y nuestro{' '}
        <button
          type="button"
          onClick={() => setAbierto(true)}
          className="cursor-pointer text-blue-600 underline hover:no-underline dark:text-blue-400"
        >
          aviso de privacidad
        </button>.
      </p>

      <Dialog open={abierto} onOpenChange={setAbierto}>
        <DialogContent size="sm">
          <DialogTitle>Aviso de privacidad</DialogTitle>

          <ul className="mt-3 flex flex-col gap-3 text-base text-slate-700 dark:text-slate-200">
            <li>
              Daystore usa tus datos <strong className="font-semibold text-slate-900 dark:text-slate-100">
              solo para este proceso</strong>: contactarte, tu entrevista y, si quedas, tu alta.
            </li>
            <li>No los vendemos ni se los damos a nadie más.</li>
            <li>Te escribimos por WhatsApp al celular que nos diste.</li>
            <li>
              Puedes pedirnos que los <strong className="font-semibold text-slate-900 dark:text-slate-100">
              borremos</strong> cuando quieras, por el mismo WhatsApp.
            </li>
          </ul>

          <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
            Prototipo: el aviso completo lo redacta Legal.
          </p>
        </DialogContent>
      </Dialog>
    </>
  )
}

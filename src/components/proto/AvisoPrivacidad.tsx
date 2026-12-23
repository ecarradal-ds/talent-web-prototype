'use client'

import { useState } from 'react'
import { Checkbox, Dialog, DialogContent, DialogTitle } from '@/components/ds'

/**
 * El aviso de privacidad, en corto y en la pantalla donde se dan los datos. Se acepta con una casilla que la
 * persona marca (consentimiento expreso, retro de Héctor 2026-12-16): nunca viene marcada. El texto lo define Legal.
 */
export function AvisoPrivacidad({ aceptado, cambiar }: { aceptado: boolean; cambiar: (v: boolean) => void }) {
  const [abierto, setAbierto] = useState(false)

  return (
    <>
      <Checkbox
        id="acepto-aviso" size="lg" checked={aceptado} onChange={e => cambiar(e.target.checked)}
        label="Leí y acepto el aviso de privacidad"
        description="Autorizo a Daystore a usar mis datos para este proceso."
      />
      <button
        type="button"
        onClick={() => setAbierto(true)}
        className="mt-1 ml-9 min-h-11 cursor-pointer text-base text-blue-600 underline hover:no-underline dark:text-blue-400"
      >
        Leer el aviso de privacidad
      </button>

      <Dialog open={abierto} onOpenChange={setAbierto}>
        <DialogContent size="sm">
          <DialogTitle>Aviso de privacidad</DialogTitle>

          <ul className="mt-3 flex flex-col gap-3 text-base text-slate-700 dark:text-slate-200">
            <li>
              Daystore usa tus datos <strong className="font-semibold text-slate-900 dark:text-slate-100">
              solo para este proceso</strong>: contactarte, tu entrevista y, si quedas, tu alta.
            </li>
            <li>No los vendemos ni se los damos a nadie más.</li>
            <li>A tu celular solo te mandamos el código para entrar.</li>
            <li>
              Puedes pedirnos que los <strong className="font-semibold text-slate-900 dark:text-slate-100">
              borremos</strong> cuando quieras: díselo a tu reclutador.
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

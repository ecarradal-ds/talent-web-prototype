'use client'

import { useState } from 'react'
import { Camera, Check, RefreshCw } from 'lucide-react'
import { Button, Dialog, DialogContent, DialogTitle } from '@/components/ds'

/**
 * Tomar la foto de un documento con el marco a la vista. En el prototipo no se abre la cámara ni se revisa nada:
 * la foto se simula y pasa a la primera. Si algo no se lee, RH se la regresa desde People.
 */
export function TomarFoto({
  nombre, cerrar, listo,
}: { nombre: string; cerrar: () => void; listo: (archivo: string) => void }) {
  const [tomada, setTomada] = useState(false)

  return (
    <Dialog open onOpenChange={a => { if (!a) cerrar() }}>
      <DialogContent size="sm" showClose={false} className="flex flex-col gap-4">
        <DialogTitle>Tu {nombre}</DialogTitle>

        {/* El marco: lo único que tiene que hacer es acomodarlo adentro. */}
        <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl bg-slate-900">
          <div
            className={tomada
              ? 'h-[72%] w-[88%] rounded-lg border-2 border-emerald-400 bg-emerald-400/10'
              : 'h-[72%] w-[88%] rounded-lg border-2 border-dashed border-white/70'}
            aria-hidden="true"
          />
          <p className="absolute bottom-3 px-4 text-center text-sm text-white/80">
            {tomada ? 'Foto simulada' : 'Acomoda tu documento dentro del marco'}
          </p>
        </div>

        {tomada && (
          <p role="status" className="flex items-center gap-2 text-base font-semibold text-emerald-700 dark:text-emerald-300">
            <Check className="w-5 h-5 shrink-0" aria-hidden="true" /> Se ve bien
          </p>
        )}

        <div className="flex flex-col gap-2">
          {tomada ? (
            <>
              <Button size="lg" fullWidth leftIcon={<Check aria-hidden="true" />} onClick={() => listo(`${nombre}.jpg`)}>
                Usar esta foto
              </Button>
              <Button variant="ghost" size="lg" fullWidth leftIcon={<RefreshCw aria-hidden="true" />} onClick={() => setTomada(false)}>
                Tomar otra
              </Button>
            </>
          ) : (
            <Button size="lg" fullWidth leftIcon={<Camera aria-hidden="true" />} onClick={() => setTomada(true)}>
              Tomar la foto
            </Button>
          )}
          <Button variant="ghost" size="lg" fullWidth onClick={cerrar}>Cancelar</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

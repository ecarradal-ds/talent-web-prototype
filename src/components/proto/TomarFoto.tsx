'use client'

import { useState } from 'react'
import { Camera, Check, RefreshCw, X } from 'lucide-react'
import { Button, Dialog, DialogContent, DialogTitle } from '@/components/ds'

/**
 * Tomar la foto de un documento con el marco a la vista. La mitad de los documentos que se
 * rechazan es por la foto, no por el papel: si se le dice en el momento que no se ve, lo
 * repite ahí mismo en vez de enterarse tres días después.
 *
 * En el prototipo no se abre la cámara ni se revisa nada: el primer intento sale mal a
 * propósito, para que se vea el aviso, y el segundo pasa. Se va cuando esto hable con un
 * backend que de verdad lea la foto.
 */
export function TomarFoto({
  nombre, cerrar, listo,
}: { nombre: string; cerrar: () => void; listo: (archivo: string) => void }) {
  const [intentos, setIntentos] = useState(0)
  const bien = intentos > 1

  return (
    <Dialog open onOpenChange={a => { if (!a) cerrar() }}>
      <DialogContent size="sm" showClose={false} className="flex flex-col gap-4">
        <DialogTitle>Tu {nombre}</DialogTitle>

        {/* El marco: lo único que tiene que hacer es acomodarlo adentro. */}
        <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl bg-slate-900">
          <div
            className={intentos === 0
              ? 'h-[72%] w-[88%] rounded-lg border-2 border-dashed border-white/70'
              : bien
                ? 'h-[72%] w-[88%] rounded-lg border-2 border-emerald-400 bg-emerald-400/10'
                : 'h-[72%] w-[88%] rounded-lg border-2 border-amber-400 bg-amber-400/10'}
            aria-hidden="true"
          />
          <p className="absolute bottom-3 px-4 text-center text-sm text-white/80">
            {intentos === 0 ? 'Acomoda tu documento dentro del marco' : 'Foto simulada'}
          </p>
        </div>

        {intentos > 0 && (
          bien ? (
            <p className="flex items-center gap-2 text-base font-semibold text-emerald-700 dark:text-emerald-300">
              <Check className="w-5 h-5 shrink-0" aria-hidden="true" /> Se ve bien
            </p>
          ) : (
            <div className="flex items-start gap-2">
              <X className="mt-0.5 w-5 h-5 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              <p className="min-w-0 text-base text-slate-700 dark:text-slate-200">
                <span className="font-semibold text-amber-700 dark:text-amber-300">No se ve bien.</span>{' '}
                Se cortó una orilla y hay reflejo. Acércate y quítale la luz de enfrente.
              </p>
            </div>
          )
        )}

        <div className="flex flex-col gap-2">
          {bien ? (
            <Button size="lg" fullWidth leftIcon={<Check aria-hidden="true" />} onClick={() => listo(`${nombre}.jpg`)}>
              Usar esta foto
            </Button>
          ) : (
            <Button
              size="lg"
              fullWidth
              leftIcon={intentos === 0 ? <Camera aria-hidden="true" /> : <RefreshCw aria-hidden="true" />}
              onClick={() => setIntentos(n => n + 1)}
            >
              {intentos === 0 ? 'Tomar la foto' : 'Tomar otra'}
            </Button>
          )}
          <Button variant="ghost" size="lg" fullWidth onClick={cerrar}>Cancelar</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

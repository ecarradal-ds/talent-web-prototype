'use client'

import { useState } from 'react'
import { Camera, Check, FileText, Lock } from 'lucide-react'
import { Button, Card } from '@/components/ds'
import { TomarFoto } from '@/components/proto/TomarFoto'
import { SubirArchivo } from '@/components/proto/MiExperiencia'
import { comoConseguirlo, paraQue } from '@/data/documentos'
import type { TipoDocumento } from '@/data/catalogos'

/**
 * Un documento: qué es, de dónde se saca y el botón para subirlo. El mismo renglón sirve en
 * el alta, donde ya es obligatorio, y en el perfil, donde todavía es opcional.
 */
export function SubirDocumento({
  doc, archivo, cambiar, opcional = false,
}: {
  doc: TipoDocumento
  archivo?: string
  cambiar: (archivo?: string) => void
  /** En el ingreso: se ofrece, pero no frena nada. */
  opcional?: boolean
}) {
  const [conCamara, setConCamara] = useState(false)

  return (
    <Card padding="md" className="flex flex-col gap-3">
      <div className="flex items-start gap-3">
        <span className={archivo
          ? 'mt-0.5 shrink-0 text-emerald-500 dark:text-emerald-400'
          : 'mt-0.5 shrink-0 text-slate-400 dark:text-slate-500'}
        >
          {archivo
            ? <Check className="w-5 h-5" aria-hidden="true" />
            : <FileText className="w-5 h-5" aria-hidden="true" />}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-base font-semibold text-slate-900 dark:text-slate-100">{doc.nombre}{opcional && <span className="font-normal text-slate-500 dark:text-slate-400"> · Opcional</span>}</p>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            {comoConseguirlo[doc.id] ?? doc.descripcionIA}
          </p>
          {paraQue[doc.id] && (
            <p className="mt-1 flex items-start gap-1 text-sm text-slate-500 dark:text-slate-400">
              <Lock className="mt-0.5 w-3 h-3 shrink-0" aria-hidden="true" />
              {paraQue[doc.id]}
            </p>
          )}
        </div>
      </div>

      {archivo ? (
        <SubirArchivo archivo={archivo} cambiar={cambiar} etiqueta="Tomar foto o subir" nombre={`${doc.nombre}.pdf`} />
      ) : (
        <div className="flex flex-col gap-2">
          {/* La foto va primero: casi nadie trae el archivo en el teléfono, trae el papel. */}
          <Button
            variant="outline"
            size="lg"
            fullWidth
            leftIcon={<Camera aria-hidden="true" />}
            onClick={() => setConCamara(true)}
          >
            Tomar la foto
          </Button>
          <SubirArchivo archivo={undefined} cambiar={cambiar} etiqueta="O subir un archivo" nombre={`${doc.nombre}.pdf`} />
        </div>
      )}

      {conCamara && (
        <TomarFoto
          nombre={doc.nombre}
          cerrar={() => setConCamara(false)}
          listo={a => { setConCamara(false); cambiar(a) }}
        />
      )}
    </Card>
  )
}

'use client'

import { useRef, useState } from 'react'
import { Camera, Check, FileText, Lock, Upload } from 'lucide-react'
import { Button, Card } from '@/components/ds'
import { TomarFoto } from '@/components/proto/TomarFoto'
import { SubirArchivo } from '@/components/proto/MiExperiencia'
import { comoConseguirlo, paraQue } from '@/data/documentos'
import type { TipoDocumento } from '@/data/catalogos'
import { DatosDelDocumento } from '@/components/proto/DatosDelDocumento'
import { useOcrActivo } from '@/lib/ocrActivo'
import { ACEPTA, subirArchivo } from '@/lib/subirArchivo'

/**
 * Un documento: qué es, de dónde se saca y el botón para subirlo. El mismo renglón sirve en
 * el alta, donde ya es obligatorio, y en el perfil, donde todavía es opcional.
 */
export function SubirDocumento({
  doc, proceso, archivo, cambiar, opcional = false,
}: {
  doc: TipoDocumento
  /** Dónde se guardan los datos que se leen: el proceso, o la clave del perfil. */
  proceso: string
  archivo?: string
  cambiar: (archivo?: string) => void
  /** En el ingreso: se ofrece, pero no frena nada. */
  opcional?: boolean
}) {
  const [conCamara, setConCamara] = useState(false)
  const ocr = useOcrActivo()
  const camara = useRef<HTMLInputElement>(null)
  const selector = useRef<HTMLInputElement>(null)
  const [subiendo, setSubiendo] = useState(false)
  const [error, setError] = useState<string>()
  const subir = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    setSubiendo(true)
    setError(undefined)
    try { cambiar(await subirArchivo(f, doc.id)) } catch (err) { setError(err instanceof Error ? err.message : 'No se pudo subir') }
    setSubiendo(false)
  }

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
            disabled={subiendo || ocr === undefined}
            onClick={() => (ocr ? camara.current?.click() : setConCamara(true))}
          >
            {subiendo ? 'Subiendo…' : 'Tomar la foto'}
          </Button>
          {ocr === undefined ? <Button variant="outline" size="lg" fullWidth disabled leftIcon={<Upload aria-hidden="true" />}>O subir un archivo</Button> : ocr ? (
            <>
              <input ref={camara} type="file" accept="image/*" capture="environment" className="hidden" aria-label={`Foto de ${doc.nombre}`} onChange={e => void subir(e)} />
              <input ref={selector} type="file" accept={ACEPTA} className="hidden" aria-label={`Archivo de ${doc.nombre}`} onChange={e => void subir(e)} />
              <Button variant="outline" size="lg" fullWidth disabled={subiendo} leftIcon={<Upload aria-hidden="true" />} onClick={() => selector.current?.click()}>O subir un archivo</Button>
            </>
          ) : <SubirArchivo archivo={undefined} cambiar={cambiar} etiqueta="O subir un archivo" nombre={`${doc.nombre}.pdf`} />}
          {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
        </div>
      )}

      {archivo && <DatosDelDocumento key={archivo} doc={doc.id} proceso={proceso} archivo={archivo} />}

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

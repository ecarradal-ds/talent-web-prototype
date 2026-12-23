'use client'

import { useEffect, useRef, useState } from 'react'
import { FileText, Mic, Square, Trash2, Upload } from 'lucide-react'
import { Button, Card, Checkbox } from '@/components/ds'

export interface Experiencia {
  /** Nombre del archivo que eligió, si subió CV. */
  archivo?: string
  /** Segundos de la nota de voz, si la grabó. */
  segundos?: number
  /** Marcó que no tiene experiencia laboral. */
  ninguna?: boolean
}

export const reloj = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

/**
 * Grabar una nota de voz. En el prototipo es simulada: corre el cronómetro, no se pide el
 * micrófono y no se guarda nada.
 */
export function GrabarVoz({
  segundos, cambiar, maximo = 120, etiqueta = 'Grabar una nota de voz',
}: {
  segundos?: number
  cambiar: (segundos?: number) => void
  maximo?: number
  etiqueta?: string
}) {
  const [grabando, setGrabando] = useState(false)
  const [corre, setCorre] = useState(0)
  const cronometro = useRef<ReturnType<typeof setInterval> | null>(null)

  const detener = () => {
    if (cronometro.current) clearInterval(cronometro.current)
    cronometro.current = null
  }

  const parar = (hasta: number) => {
    detener()
    setGrabando(false)
    cambiar(Math.max(1, hasta))
  }

  const empezar = () => {
    setGrabando(true)
    setCorre(0)
    cronometro.current = setInterval(() => {
      setCorre(s => {
        // Se corta sola al llegar al máximo: nadie escucha más que eso.
        if (s + 1 >= maximo) { parar(maximo); return maximo }
        return s + 1
      })
    }, 1000)
  }

  if (grabando) {
    return (
      <Card padding="md" className="flex flex-col items-center gap-3">
        <p className="flex items-center gap-2 text-base text-slate-900 dark:text-slate-100">
          <span className="h-3 w-3 animate-pulse rounded-full bg-red-500" aria-hidden="true" />
          Grabando · {reloj(corre)} <span className="text-slate-400">/ {reloj(maximo)}</span>
        </p>
        <p className="text-center text-sm text-slate-500 dark:text-slate-400">
          Di en qué has trabajado y cuánto tiempo. Con un minuto basta.
        </p>
        <Button size="lg" fullWidth variant="danger" onClick={() => parar(corre)} leftIcon={<Square aria-hidden="true" />}>
          Terminar
        </Button>
      </Card>
    )
  }

  // Con una nota grabada no se ofrece grabar otra: primero la borra, y así no se duplica.
  if (segundos) {
    return (
      <Card padding="md" className="flex items-center gap-3">
        <Mic className="w-6 h-6 shrink-0 text-blue-500 dark:text-blue-400" aria-hidden="true" />
        <p className="min-w-0 flex-1 text-base text-slate-900 dark:text-slate-100">
          Nota de voz · {reloj(segundos)}
        </p>
        <Button
          variant="ghost" size="sm" aria-label="Borrar la nota de voz"
          onClick={() => cambiar(undefined)} leftIcon={<Trash2 aria-hidden="true" />}
        />
      </Card>
    )
  }

  return (
    <Button variant="outline" size="lg" fullWidth leftIcon={<Mic aria-hidden="true" />} onClick={empezar}>
      {etiqueta}
    </Button>
  )
}

/**
 * Subir un archivo. En el prototipo no se abre el selector de archivos ni se sube nada: al tocar,
 * se simula la subida (un instante «Subiendo…») y el archivo queda con un nombre de ejemplo, que
 * es lo que luego ve RH en la web.
 */
export function SubirArchivo({
  archivo, cambiar, etiqueta, nombre = 'documento.pdf', icono,
}: {
  archivo?: string
  cambiar: (archivo?: string) => void
  etiqueta: string
  /** Cómo se llama el archivo simulado. */
  nombre?: string
  icono?: React.ReactNode
}) {
  const [subiendo, setSubiendo] = useState(false)
  const espera = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => () => { if (espera.current) clearTimeout(espera.current) }, [])

  const subir = () => {
    setSubiendo(true)
    espera.current = setTimeout(() => { setSubiendo(false); cambiar(nombre) }, 900)
  }

  return (
    <div className="flex flex-col gap-2">
      {/* Igual que con la voz: con un archivo ya no se ofrece subir otro, se quita este. */}
      {archivo ? (
        <div className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 dark:bg-slate-800">
          <FileText className="w-4 h-4 shrink-0 text-slate-400 dark:text-slate-500" aria-hidden="true" />
          <span className="min-w-0 flex-1 truncate text-sm text-slate-700 dark:text-slate-200">{archivo}</span>
          <Button
            variant="ghost" size="sm" aria-label={`Quitar ${archivo}`}
            onClick={() => cambiar(undefined)} leftIcon={<Trash2 aria-hidden="true" />}
          />
        </div>
      ) : (
        <Button
          variant="outline"
          size="lg"
          fullWidth
          disabled={subiendo}
          leftIcon={icono ?? <Upload aria-hidden="true" />}
          onClick={subir}
        >
          {subiendo ? 'Subiendo…' : etiqueta}
        </Button>
      )}
    </div>
  )
}

/**
 * Dos caminos para contar tu experiencia al postularte: subir el CV o grabar una nota de voz.
 * Con uno basta, así que los dos botones solo están a la vista mientras no haya elegido: en
 * cuanto da uno, se queda lo que dio con su bote de basura, y los botones vuelven si lo borra.
 * Quien no tiene experiencia lo dice con la casilla: no se deja en blanco (retro de Jimena, 2026-12-22).
 */
export function MiExperiencia({ valor, cambiar, maximo, etiqueta = 'Grabar una nota de voz' }: {
  valor: Experiencia; cambiar: (e: Experiencia) => void; maximo?: number; etiqueta?: string
}) {
  return (
    <div className="flex flex-col gap-2">
      {!valor.ninguna && !valor.archivo && (
        <GrabarVoz
          segundos={valor.segundos}
          cambiar={segundos => cambiar({ ...valor, segundos })}
          maximo={maximo}
          etiqueta={etiqueta}
        />
      )}
      {!valor.ninguna && !valor.segundos && (
        <SubirArchivo
          archivo={valor.archivo}
          cambiar={archivo => cambiar({ ...valor, archivo })}
          etiqueta="Subir mi CV"
          nombre="Mi_CV.pdf"
        />
      )}
      {!valor.archivo && !valor.segundos && (
        <div className="mt-2">
          <Checkbox
            id="sin-experiencia" size="lg" checked={Boolean(valor.ninguna)}
            onChange={e => cambiar({ ninguna: e.target.checked || undefined })}
            label="No tengo experiencia laboral" description="También puedes postularte: márcalo para continuar."
          />
        </div>
      )}
    </div>
  )
}

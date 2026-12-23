'use client'

import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { CheckCircle2 } from 'lucide-react'
import { Alert, Button, Card, Textarea } from '@/components/ds'
import { Encabezado } from '@/components/proto/Encabezado'
import { TituloPantalla } from '@/components/proto/TituloPantalla'
import { SoloConCuenta } from '@/components/proto/SoloConCuenta'
import { SubirDocumento } from '@/components/proto/SubirDocumento'
import { useUsuario } from '@/context/UsuarioContext'
import { useIdDeRuta } from '@/lib/idDeRuta'
import { useMisProcesos } from '@/lib/misProcesos'
import { procesoWeb } from '@/lib/puente'
import { marcarHecha, tituloAccion, useAccionesHechas } from '@/lib/acciones'
import { ponerDocumento } from '@/lib/documentos'
import { tiposDocumento } from '@/data/catalogos'
import { cn } from '@/lib/utils'

/** Las de siempre, por si RH no las mandó con la acción. */
const PREGUNTAS = [
  '¿Cuál es la razón principal por la que te vas?',
  '¿Cómo calificas el trato de tu jefe directo (1 a 5)?',
  '¿Recomendarías trabajar en Daystore?',
]

/** Botones grandes para contestar con un toque (calificación o sí/no). */
function Opciones({ opciones, valor, cambiar }: { opciones: string[]; valor: string; cambiar: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {opciones.map(o => (
        <button
          key={o} type="button" onClick={() => cambiar(o)} aria-pressed={valor === o}
          className={cn(
            'min-w-12 cursor-pointer rounded-lg border px-4 py-2 text-base font-medium',
            valor === o
              ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
              : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700',
          )}
        >
          {o}
        </button>
      ))}
    </div>
  )
}

/**
 * Donde la persona resuelve lo que RH le pidió desde People (M-28, M-29, M-32): volver a subir o actualizar un
 * documento, o contestar su encuesta de salida. Al terminar, le llega a RH por el puente.
 */
function ResolverAccion() {
  const id = useIdDeRuta()
  const router = useRouter()
  const accionId = useSearchParams().get('a') ?? ''
  const { sesion } = useUsuario()
  const hechas = useAccionesHechas()
  const c = useMisProcesos(sesion).find(x => x.id === id)
  const accion = c ? procesoWeb(c)?.acciones?.find(a => a.id === accionId) : undefined
  const [archivo, setArchivo] = useState<string>()
  const preguntas = accion?.preguntas?.length ? accion.preguntas : PREGUNTAS
  const [respuestas, setRespuestas] = useState<string[]>(() => preguntas.map(() => ''))
  const volver = c ? `/mis-procesos/${c.id}` : '/mis-procesos'
  const hecha = hechas[accionId]

  if (!c || (!accion && !hecha)) {
    return (
      <main className="flex-1 px-4 py-6">
        <Alert variant="info">Esta acción ya no está pendiente.</Alert>
        <Button className="mt-4" variant="outline" onClick={() => router.push('/mis-procesos')}>Ver mis procesos</Button>
      </main>
    )
  }

  if (hecha) {
    return (
      <main className="flex-1 px-4 py-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <CheckCircle2 className="h-12 w-12 text-emerald-500 dark:text-emerald-400" aria-hidden="true" />
          <p className="text-xl font-semibold text-slate-900 dark:text-slate-100">¡Listo, gracias!</p>
          <p className="text-base text-slate-500 dark:text-slate-400">
            {hecha.tipo === 'encuesta-salida' ? 'Ya le llegaron tus respuestas a RH.' : 'Ya le llegó a RH tu documento nuevo.'}
          </p>
          <Button size="lg" fullWidth onClick={() => router.push(volver)}>Regresar</Button>
        </div>
      </main>
    )
  }
  if (!accion) return null

  const doc = accion.documento ? tiposDocumento.find(d => d.id === accion.documento) : undefined
  const esEncuesta = accion.tipo === 'encuesta-salida'

  const mandarDocumento = () => {
    if (!archivo || !accion.documento) return
    ponerDocumento(c.id, accion.documento, archivo)
    marcarHecha(accion.id, { proceso: c.id, tipo: accion.tipo, documento: accion.documento, archivo })
  }
  const mandarEncuesta = () => marcarHecha(accion.id, { proceso: c.id, tipo: accion.tipo, respuestas: respuestas.map(r => r.trim()) })

  return (
    <main className="flex-1 overflow-y-auto px-4 pt-5 pb-8">
      <TituloPantalla volver={volver}>{tituloAccion(accion)}</TituloPantalla>
      <p className="mt-1 text-base text-slate-500 dark:text-slate-400">
        {esEncuesta
          ? 'Son tres preguntas y te toma un minuto. Nos ayuda a mejorar; gracias por tu tiempo con nosotros.'
          : accion.tipo === 'actualizar-documento' ? 'RH te pide una versión nueva. Súbela y listo.' : 'RH revisó lo que subiste y te pide volver a subirlo.'}
      </p>
      {accion.motivo && <Alert variant="warning" className="mt-4">«{accion.motivo}»</Alert>}

      {esEncuesta ? (
        <div className="mt-4 flex flex-col gap-3">
          {preguntas.map((p, i) => {
            const cambiar = (v: string) => setRespuestas(r => r.map((x, j) => (j === i ? v : x)))
            return (
              <Card key={p} padding="md" className="flex flex-col gap-3">
                <p className="text-base font-semibold text-slate-900 dark:text-slate-100">{p}</p>
                {/1 a 5/.test(p)
                  ? <Opciones opciones={['1', '2', '3', '4', '5']} valor={respuestas[i]} cambiar={cambiar} />
                  : /^¿Recomendarías/.test(p)
                    ? <Opciones opciones={['Sí', 'No']} valor={respuestas[i]} cambiar={cambiar} />
                    : <Textarea aria-label={p} rows={3} value={respuestas[i]} onChange={e => cambiar(e.target.value)} placeholder="Escribe tu respuesta" />}
              </Card>
            )
          })}
          <Button size="lg" fullWidth disabled={respuestas.some(r => !r.trim())} onClick={mandarEncuesta}>Mandar mis respuestas</Button>
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-3">
          {doc
            ? <SubirDocumento doc={doc} proceso={c.id} archivo={archivo} cambiar={setArchivo} />
            : <Alert variant="warning">No encontramos ese documento. Pregúntale a RH.</Alert>}
          <Button size="lg" fullWidth disabled={!archivo} onClick={mandarDocumento}>Mandar a RH</Button>
        </div>
      )}
    </main>
  )
}

export default function AccionPage() {
  return (
    <>
      <Encabezado soloEnTelefono titulo="Acción pendiente" volver="/mis-procesos" />
      <SoloConCuenta>
        <Suspense fallback={<main className="flex-1 px-4 py-5" />}>
          <ResolverAccion />
        </Suspense>
      </SoloConCuenta>
    </>
  )
}

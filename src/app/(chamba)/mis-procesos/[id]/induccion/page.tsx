'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useIdDeRuta } from '@/lib/idDeRuta'
import { Check, Play, Wifi } from 'lucide-react'
import { Alert, Button, Card, Progress } from '@/components/ds'
import { Encabezado } from '@/components/proto/Encabezado'
import { TituloPantalla } from '@/components/proto/TituloPantalla'
import { SoloConCuenta } from '@/components/proto/SoloConCuenta'
import { useUsuario } from '@/context/UsuarioContext'
import { useMisProcesos } from '@/lib/misProcesos'
import { datosIngreso, guardarIngreso, useIngresos } from '@/lib/ingreso'
import { videos } from '@/data/ingreso'
import { cn } from '@/lib/utils'

/**
 * La inducción: tres videos cortos, de lo que de verdad se necesita el primer día. Cortos a
 * propósito: se ven en el camión y muchas veces con datos, no con wifi.
 *
 * En el prototipo no hay video: el reproductor es una caja que se palomea. Ver
 * «Lo simulado se dice que es simulado».
 */
export default function InduccionPage() {
  const id = useIdDeRuta()
  const router = useRouter()
  const { sesion } = useUsuario()
  const ingresos = useIngresos()
  const [viendo, setViendo] = useState<string>()
  const c = useMisProcesos(sesion).find(x => x.id === id)

  if (!c) {
    return (
      <>
        <Encabezado soloEnTelefono titulo="Tu inducción" volver="/mis-procesos" />
        <main className="flex-1 px-4 py-6">
          <Alert variant="warning">No encontramos ese proceso.</Alert>
        </main>
      </>
    )
  }

  const vistos = datosIngreso(ingresos, c.id).vistos
  const volver = `/mis-procesos/${c.id}/ingreso`
  const marcar = (v: string) => guardarIngreso(c.id, {
    vistos: vistos.includes(v) ? vistos : [...vistos, v],
  })

  return (
    <>
      <Encabezado soloEnTelefono titulo="Tu inducción" volver={volver} />
      <SoloConCuenta>
        <main className="flex-1 overflow-y-auto px-4 pt-5 pb-8">
          <TituloPantalla volver={volver}>
            Tu inducción
          </TituloPantalla>
          <p className="mt-1 text-base text-slate-500 dark:text-slate-400">
            Tres videos cortos, ocho minutos en total. Véelos antes de tu primer día.
          </p>

          <div className="mt-4">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-slate-900 dark:text-slate-100">{vistos.length}</span> de {videos.length}
            </p>
            <Progress
              value={vistos.length}
              max={videos.length}
              size="md"
              variant={vistos.length === videos.length ? 'success' : 'default'}
              className="mt-2"
            />
          </div>

          <div className="mt-4 flex flex-col gap-3">
            {videos.map(v => {
              const visto = vistos.includes(v.id)
              return (
                <Card key={v.id} padding="md" className="flex flex-col gap-3">
                  <div className="flex items-start gap-3">
                    <span className={cn(
                      'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2',
                      visto
                        ? 'border-emerald-500 bg-emerald-500 text-white'
                        : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800',
                    )} aria-hidden="true">
                      {visto && <Check className="w-4 h-4" />}
                    </span>
                    <div className="min-w-0">
                      <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
                        {v.titulo} <span className="font-normal text-slate-500 dark:text-slate-400">· {v.duracion}</span>
                      </p>
                      <p className="mt-0.5 text-base text-slate-700 dark:text-slate-200">{v.deQueVa}</p>
                    </div>
                  </div>

                  {viendo === v.id ? (
                    <div className="flex flex-col items-center gap-3 rounded-xl bg-slate-900 px-4 py-6">
                      <p className="text-center text-sm text-white/70">
                        Video simulado · {v.duracion}
                      </p>
                      <Button
                        size="lg"
                        fullWidth
                        leftIcon={<Check aria-hidden="true" />}
                        onClick={() => { marcar(v.id); setViendo(undefined) }}
                      >
                        Ya lo vi
                      </Button>
                    </div>
                  ) : (
                    <Button
                      variant={visto ? 'secondary' : 'outline'}
                      size="lg"
                      fullWidth
                      leftIcon={<Play aria-hidden="true" />}
                      onClick={() => setViendo(v.id)}
                    >
                      {visto ? 'Verlo otra vez' : 'Ver el video'}
                    </Button>
                  )}
                </Card>
              )
            })}
          </div>

          {/* Si no tiene datos, que no se quede sin inducción. */}
          <Card padding="md" className="mt-4 flex items-start gap-3">
            <Wifi className="mt-0.5 w-5 h-5 shrink-0 text-slate-400 dark:text-slate-500" aria-hidden="true" />
            <p className="min-w-0 text-sm text-slate-600 dark:text-slate-300">
              Si no tienes datos, en la sede hay wifi y los puedes ver ahí el día que firmes.
            </p>
          </Card>

          <Button variant="secondary" size="lg" fullWidth className="mt-6" onClick={() => router.push(volver)}>
            Volver a mi primer día
          </Button>
        </main>
      </SoloConCuenta>
    </>
  )
}

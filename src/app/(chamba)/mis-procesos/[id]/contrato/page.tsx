'use client'

import { useParams, useRouter } from 'next/navigation'
import { Check, PenLine } from 'lucide-react'
import { Alert, Button, Card, Progress } from '@/components/ds'
import { Encabezado } from '@/components/proto/Encabezado'
import { TituloPantalla } from '@/components/proto/TituloPantalla'
import { SoloConCuenta } from '@/components/proto/SoloConCuenta'
import { useUsuario } from '@/context/UsuarioContext'
import { useMisProcesos } from '@/lib/misProcesos'
import { datosIngreso, guardarIngreso, useIngresos } from '@/lib/ingreso'
import { partesContrato } from '@/data/ingreso'
import { firmaDe } from '@/data/procesos'
import { fecha } from '@/data/vacantes'
import { cn } from '@/lib/utils'

/**
 * El contrato leído por partes, cada una en el idioma de la persona y con su palomita. No
 * sustituye al contrato: sirve para que llegue a firmar sabiendo qué firma, en vez de
 * enterarse en la sede con la pluma en la mano.
 *
 * Aquí no se firma. La firma es presencial y así se dice, para que no se quede esperando un
 * botón que no existe.
 */
export default function ContratoPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { sesion } = useUsuario()
  const ingresos = useIngresos()
  const c = useMisProcesos(sesion).find(x => x.id === id)

  if (!c) {
    return (
      <>
        <Encabezado soloEnTelefono titulo="Tu contrato" volver="/mis-procesos" />
        <main className="flex-1 px-4 py-6">
          <Alert variant="warning">No encontramos ese proceso.</Alert>
        </main>
      </>
    )
  }

  const ingreso = datosIngreso(ingresos, c.id)
  const leidas = ingreso.contrato
  const firma = firmaDe(c)
  const volver = `/mis-procesos/${c.id}/ingreso`

  const palomear = (i: number) => guardarIngreso(c.id, {
    contrato: leidas.includes(i) ? leidas.filter(x => x !== i) : [...leidas, i],
  })

  return (
    <>
      <Encabezado soloEnTelefono titulo="Tu contrato" volver={volver} />
      <SoloConCuenta>
        <main className="flex-1 overflow-y-auto px-4 pt-5 pb-8">
          <TituloPantalla volver={volver}>
            Tu contrato, por partes
          </TituloPantalla>
          <p className="mt-1 text-base text-slate-500 dark:text-slate-400">
            Seis cosas que conviene que sepas antes de firmar. Ve palomeando lo que ya leíste.
          </p>

          <div className="mt-4">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-slate-900 dark:text-slate-100">{leidas.length}</span> de {partesContrato.length}
            </p>
            <Progress
              value={leidas.length}
              max={partesContrato.length}
              size="md"
              variant={leidas.length === partesContrato.length ? 'success' : 'default'}
              className="mt-2"
            />
          </div>

          <div className="mt-4 flex flex-col gap-3">
            {partesContrato.map((parte, i) => {
              const leida = leidas.includes(i)
              return (
                <Card key={i} padding="md" className="flex flex-col gap-3">
                  <div>
                    <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
                      {i + 1}. {parte.titulo}
                    </p>
                    <p className="mt-1 text-base text-slate-700 dark:text-slate-200">{parte.texto}</p>
                  </div>
                  <Button
                    variant={leida ? 'secondary' : 'outline'}
                    size="lg"
                    fullWidth
                    leftIcon={leida ? <Check aria-hidden="true" /> : undefined}
                    onClick={() => palomear(i)}
                  >
                    {leida ? 'Ya la leí' : 'Marcar como leída'}
                  </Button>
                </Card>
              )
            })}
          </div>

          {/* Se firma en la sede: se dice aquí, donde acaba de leerlo. */}
          <Card padding="md" variant="accent" className={cn('mt-6 flex flex-col gap-2')}>
            <p className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-slate-100">
              <PenLine className="w-5 h-5 shrink-0 text-amber-500 dark:text-amber-400" aria-hidden="true" />
              El contrato se firma en la sede
            </p>
            <p className="text-base text-slate-700 dark:text-slate-200">
              No se firma desde el teléfono. {firma
                ? `Te esperamos el ${fecha(firma.fecha)} a las ${firma.hora} en ${firma.sede}, ${firma.direccion}.`
                : 'Te decimos el día y la hora por WhatsApp.'} Lleva tu INE original.
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Ese día te damos el contrato completo, impreso, para que lo leas con calma antes
              de firmar. Si algo no te cuadra, dilo ahí mismo.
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

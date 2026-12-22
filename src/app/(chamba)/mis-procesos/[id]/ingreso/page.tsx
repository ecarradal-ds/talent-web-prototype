'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useIdDeRuta } from '@/lib/idDeRuta'
import { Check, ChevronRight, PartyPopper, PenLine } from 'lucide-react'
import { Alert, Button, Card, Progress } from '@/components/ds'
import { Encabezado } from '@/components/proto/Encabezado'
import { TituloPantalla } from '@/components/proto/TituloPantalla'
import { SoloConCuenta } from '@/components/proto/SoloConCuenta'
import { DatosDeIngreso } from '@/components/proto/DatosDeIngreso'
import { useUsuario } from '@/context/UsuarioContext'
import { useMisProcesos } from '@/lib/misProcesos'
import { archivoDe, useEntregas } from '@/lib/documentos'
import { usePerfil } from '@/lib/perfil'
import { comoVaElIngreso, cuantoFalta, datosIngreso, queFaltaParaEntrar, useIngresos } from '@/lib/ingreso'
import { documentosExtras } from '@/data/documentos'
import { rfcCompleto } from '@/lib/identidad'
import { puestos } from '@/data/personas'
import { ingresoDe as diaDeIngreso } from '@/data/procesos'
import { fecha } from '@/data/vacantes'
import { cn } from '@/lib/utils'

/**
 * Todo lo que hoy se captura a mano el día del alta, hecho desde el teléfono antes de llegar.
 * La pantalla es una lista de lo que falta: lo que ya está se ve palomeado y no estorba.
 */
export default function IngresoPage() {
  const id = useIdDeRuta()
  const router = useRouter()
  const { sesion } = useUsuario()
  const entregas = useEntregas()
  const ingresos = useIngresos()
  const perfil = usePerfil()
  const [abierto, setAbierto] = useState<string>()
  const c = useMisProcesos(sesion).find(x => x.id === id)

  if (!c) {
    return (
      <>
        <Encabezado soloEnTelefono titulo="Datos faltantes" volver="/mis-procesos" />
        <main className="flex-1 px-4 py-6">
          <Alert variant="warning">No encontramos ese proceso.</Alert>
        </main>
      </>
    )
  }

  const puesto = puestos.find(p => p.id === c.puesto)
  const docs = puesto ? documentosExtras(puesto) : []
  const conRfc = docs.some(d => d.id === 'csf')
  const ingreso = datosIngreso(ingresos, c.id)
  const lista = queFaltaParaEntrar(ingreso, {
    // El RFC cuenta con los documentos: va junto a la constancia fiscal (CH-14).
    listos: docs.filter(d => archivoDe(entregas, c.id, d.id)).length + (conRfc && rfcCompleto(perfil.rfc) ? 1 : 0),
    total: docs.length + (conRfc ? 1 : 0),
  }, { selfie: Boolean(perfil.selfie), correo: Boolean(perfil.correo && perfil.correoValidado) })
  const faltan = cuantoFalta(lista)
  const listos = lista.length - faltan

  const ir = (p: string) => {
    // Documentos y selfie son un solo renglón (M-25): los dos viven en la pantalla de documentos.
    if (p === 'documentos') return router.push(`/mis-procesos/${c.id}/documentos`)
    if (p === 'induccion') return router.push(`/mis-procesos/${c.id}/induccion`)
    setAbierto(a => (a === p ? undefined : p))
  }

  return (
    <>
      <Encabezado soloEnTelefono titulo="Datos faltantes" volver={`/mis-procesos/${c.id}`} />
      <SoloConCuenta>
        <main className="flex-1 overflow-y-auto px-4 pt-5 pb-8">
          {/* El título dice de qué es la pantalla; cómo va, en el renglón de abajo. */}
          <TituloPantalla volver={`/mis-procesos/${c.id}`}>
            {faltan === 0 ? 'Tu primer día' : 'Datos faltantes'}
          </TituloPantalla>
          <p className="mt-1 text-base text-slate-500 dark:text-slate-400">
            {comoVaElIngreso(faltan)}.{' '}
            {faltan === 0
              ? `Nos vemos el ${fecha(diaDeIngreso(c))}: ya no tienes que llenar nada en la sede.`
              : 'Déjalo listo desde aquí y el día que llegues no tienes que capturar nada.'}
          </p>

          <div className="mt-4">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-slate-900 dark:text-slate-100">{listos}</span> de {lista.length}
            </p>
            <Progress
              value={listos}
              max={lista.length}
              size="md"
              variant={faltan === 0 ? 'success' : 'default'}
              className="mt-2"
            />
          </div>

          {faltan === 0 && (
            <Card padding="md" variant="accent" className="mt-4 flex items-start gap-3">
              <PartyPopper className="mt-0.5 w-5 h-5 shrink-0 text-emerald-500 dark:text-emerald-400" aria-hidden="true" />
              <p className="min-w-0 text-base text-slate-700 dark:text-slate-200">
                Ya quedó todo de tu lado. Solo falta la firma de tu contrato: RH te avisa cuándo.
              </p>
            </Card>
          )}

          <div className="mt-4 flex flex-col gap-3">
            {lista.map(p => (
              <Card key={p.id} padding="md" className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => ir(p.id)}
                  className="flex cursor-pointer items-center gap-3 text-left"
                >
                  <span className={cn(
                    'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2',
                    p.listo
                      ? 'border-emerald-500 bg-emerald-500 text-white'
                      : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800',
                  )} aria-hidden="true">
                    {p.listo && <Check className="w-4 h-4" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-semibold text-slate-900 dark:text-slate-100">
                      {p.titulo}
                    </span>
                    <span className="block text-sm text-slate-500 dark:text-slate-400">{p.detalle}</span>
                  </span>
                  <ChevronRight
                    className={cn(
                      'w-5 h-5 shrink-0 text-slate-400 transition-transform dark:text-slate-500',
                      abierto === p.id && 'rotate-90',
                    )}
                    aria-hidden="true"
                  />
                </button>

                {/* Lo que son dos datos se llena aquí mismo, sin cambiar de pantalla. */}
                {abierto === p.id && (
                  <DatosDeIngreso que={p.id} proceso={c.id} ingreso={ingreso} cerrar={() => setAbierto(undefined)} />
                )}
              </Card>
            ))}
          </div>

          {/* La firma es de RH y la persona no ve el contrato: solo ve que está en espera. */}
          <Card padding="md" className="mt-3 flex items-center gap-3">
            <PenLine className="w-5 h-5 shrink-0 text-amber-500 dark:text-amber-400" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block text-base font-semibold text-slate-900 dark:text-slate-100">Esperando firma</span>
              <span className="block text-sm text-slate-500 dark:text-slate-400">RH prepara tu contrato y te avisa cuándo pasar a firmarlo.</span>
            </span>
          </Card>

          <Button
            variant="secondary"
            size="lg"
            fullWidth
            className="mt-6"
            onClick={() => router.push(`/mis-procesos/${c.id}`)}
          >
            Volver a mi proceso
          </Button>
        </main>
      </SoloConCuenta>
    </>
  )
}

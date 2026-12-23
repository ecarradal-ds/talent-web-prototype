'use client'

import { useRouter } from 'next/navigation'
import { CalendarDays, Clock, IdCard, MapPin, ShieldCheck, UserRound } from 'lucide-react'
import { Avatar, Badge, Button, Card, Separator } from '@/components/ds'
import { AccionesPendientes } from '@/components/proto/AccionesPendientes'
import { Encabezado } from '@/components/proto/Encabezado'
import { SoloConCuenta } from '@/components/proto/SoloConCuenta'
import { useUsuario } from '@/context/UsuarioContext'
import { fecha } from '@/data/vacantes'
import { useMisProcesos } from '@/lib/misProcesos'
import { diasDichos, turnoDicho, useMiTrabajo } from '@/lib/miTrabajo'

const hoy = () => new Date().toLocaleDateString('en-CA')

/** Un dato con su nombre arriba y, si hace falta, una línea que lo explica. El texto se parte, no se corta. */
function Dato({ Icon, etiqueta, valor, detalle }: { Icon: typeof MapPin; etiqueta: string; valor: string; detalle?: string }) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="mt-1 w-5 h-5 shrink-0 text-slate-400 dark:text-slate-500" aria-hidden="true" />
      <div className="min-w-0">
        <p className="text-sm text-slate-500 dark:text-slate-400">{etiqueta}</p>
        <p className="text-base font-medium text-slate-900 dark:text-slate-100">{valor}</p>
        {detalle && <p className="text-sm text-slate-500 dark:text-slate-400">{detalle}</p>}
      </div>
    </div>
  )
}

const titulo = 'mt-6 text-lg font-semibold text-slate-900 dark:text-slate-100'
const POR_CONFIRMAR = 'Por confirmar'

/**
 * Lo de quien ya trabaja en Daystore: su puesto, dónde y cuándo trabaja, su jefe y quién le aprueba. Solo informa; los
 * datos salen de su vacante en People. El sueldo no se enseña, a propósito.
 */
export default function MiTrabajoPage() {
  const router = useRouter()
  const { sesion } = useUsuario()
  const procesos = useMisProcesos(sesion)
  const t = useMiTrabajo()
  const porEntrar = Boolean(t && t.ingreso > hoy())

  return (
    <>
      <Encabezado />
      <SoloConCuenta>
        <main className="flex-1 overflow-y-auto px-4 py-5">
          <h2 className="text-2xl font-bold leading-tight text-slate-900 dark:text-slate-100">Mi trabajo</h2>

          {!t ? (
            <div className="mt-10 flex flex-col items-center gap-4 text-center">
              <IdCard className="w-12 h-12 text-slate-300 dark:text-slate-600" aria-hidden="true" />
              <p className="text-base text-slate-500 dark:text-slate-400">
                Cuando trabajes en Daystore, aquí ves tu lugar, tu horario y quién es tu jefe.
              </p>
              <Button size="lg" onClick={() => router.push('/vacantes')}>Ver vacantes</Button>
            </div>
          ) : (
            <>
              <Card padding="md" className="mt-4 flex items-center gap-3">
                <Avatar fallback={sesion?.nombre ?? ''} size="lg" />
                <div className="min-w-0">
                  <p className="text-lg font-semibold leading-tight text-slate-900 dark:text-slate-100">{t.puesto}</p>
                  <p className="mt-0.5 text-base text-slate-500 dark:text-slate-400">{sesion?.nombre}</p>
                  <Badge size="sm" variant={t.saliendo ? 'warning' : 'success'} className="mt-2">
                    {t.saliendo ? 'Salida en proceso' : porEntrar ? `Empiezas el ${fecha(t.ingreso)}` : 'Trabajas en Daystore'}
                  </Badge>
                </div>
              </Card>

              <AccionesPendientes procesos={procesos} className="mt-4 flex flex-col gap-2" />

              <h3 className={titulo}>Dónde y cuándo</h3>
              <Card padding="md" className="mt-3 flex flex-col gap-4">
                <Dato
                  Icon={MapPin} etiqueta="Tu lugar de trabajo" valor={t.sede?.nombre ?? POR_CONFIRMAR}
                  detalle={t.sede && `${t.sede.municipio}, ${t.sede.estado}`}
                />
                <Separator />
                <Dato
                  Icon={Clock} etiqueta="Tu horario" valor={t.horario ? diasDichos(t.horario.dias) : POR_CONFIRMAR}
                  detalle={t.horario && `${turnoDicho(t.horario.turno)} · ${t.horario.horasSemana} horas por semana`}
                />
              </Card>

              <h3 className={titulo}>Con quién</h3>
              <Card padding="md" className="mt-3 flex flex-col gap-4">
                <Dato Icon={UserRound} etiqueta="Tu jefe directo" valor={t.jefe?.nombre ?? POR_CONFIRMAR} detalle={t.jefe?.puesto} />
                <Separator />
                <Dato
                  Icon={ShieldCheck} etiqueta="Quién te aprueba" valor={t.aprobador ?? POR_CONFIRMAR}
                  detalle="Tus permisos, faltas y vacaciones"
                />
              </Card>

              <h3 className={titulo}>Tus datos de empleado</h3>
              <Card padding="md" className="mt-3 flex flex-col gap-4">
                {t.numero && (
                  <>
                    <Dato Icon={IdCard} etiqueta="Tu número de empleado" valor={t.numero} />
                    <Separator />
                  </>
                )}
                <Dato Icon={CalendarDays} etiqueta={porEntrar ? 'Tu primer día' : 'Trabajas aquí desde'} valor={fecha(t.ingreso)} />
                {t.equipo.length > 0 && (
                  <>
                    <Separator />
                    <div>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Tu equipo de trabajo</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {t.equipo.map(x => <Badge key={x} size="sm" variant="outline">{x}</Badge>)}
                      </div>
                    </div>
                  </>
                )}
              </Card>

              <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">¿Ves algo que no está bien? Avísale a RH.</p>
            </>
          )}
        </main>
      </SoloConCuenta>
    </>
  )
}

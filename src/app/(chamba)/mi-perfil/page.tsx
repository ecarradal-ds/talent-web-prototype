'use client'

import Link from 'next/link'
import { ArrowRight, Briefcase, CheckCircle2, FileText, IdCard, LogOut, MapPin, Phone, Shield } from 'lucide-react'
import { Avatar, Badge, Button, Card, Separator } from '@/components/ds'
import { Encabezado } from '@/components/proto/Encabezado'
import { AccionesPendientes } from '@/components/proto/AccionesPendientes'
import { InvitaPerfil, useQueTanCompleto } from '@/components/proto/InvitaPerfil'
import { SoloConCuenta } from '@/components/proto/SoloConCuenta'
import { useUsuario } from '@/context/UsuarioContext'
import { useCierres } from '@/lib/cierre'
import { bajaDe, procesoWeb, usePuente } from '@/lib/puente'
import { useMisProcesos } from '@/lib/misProcesos'
import { empleado, formatoTelefono } from '@/data/usuario'
import { ingresoDe } from '@/data/procesos'
import { nombre as nombreDe, sedes } from '@/data/catalogos'
import { puestos } from '@/data/personas'
import { fecha } from '@/data/vacantes'

function Dato({ icono, etiqueta, valor }: { icono: React.ReactNode; etiqueta: string; valor: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="shrink-0 text-slate-400 dark:text-slate-500">{icono}</span>
      <div className="min-w-0">
        <p className="text-xs text-slate-500 dark:text-slate-400">{etiqueta}</p>
        <p className="truncate text-base text-slate-900 dark:text-slate-100">{valor}</p>
      </div>
    </div>
  )
}

export default function MiPerfilPage() {
  const { sesion, salir } = useUsuario()
  const procesos = useMisProcesos(sesion)

  // Si uno de sus procesos llegó hasta el final, su perfil ya es el de alguien que trabaja aquí.
  usePuente()
  const cierreDe = useCierres(procesos) // el puesto que dejó por cambiarse ya no cuenta
  const baja = sesion ? bajaDe(sesion.nombre) : undefined
  const contratado = baja ? undefined : [...procesos].filter(p => p.etapa === 'contratado' && !cierreDe(p)).sort((x, y) => ingresoDe(y).localeCompare(ingresoDe(x)))[0] // el más reciente: si cambió de puesto, es el nuevo
  const suPuesto = contratado ? puestos.find(p => p.id === contratado.puesto) : undefined
  const trabajaAqui = !baja && (Boolean(sesion?.esEmpleado) || Boolean(contratado))
  const puestoActual = suPuesto?.nombre ?? empleado.puesto
  const sedeActual = suPuesto ? nombreDe(sedes, suPuesto.sede) : empleado.sede
  const ingresoActual = contratado ? (procesoWeb(contratado)?.oferta?.inicio ?? ingresoDe(contratado)) : empleado.ingreso

  const { listos, total } = useQueTanCompleto()
  // Lo que llenó vive en su propia pantalla, llena o no: el perfil es para ver cómo va y
  // entrar a lo que falta, no un formulario de dos pantallas de largo cada vez que abre.
  const completo = listos === total

  return (
    <>
      {/* Aquí no se busca chamba: se revisa lo suyo. */}
      <Encabezado />
      <SoloConCuenta>
        <main className="flex-1 overflow-y-auto px-4 py-5">
          <h2 className="text-2xl font-bold leading-tight text-slate-900 dark:text-slate-100">Mi perfil</h2>

          <Card padding="md" className="mt-4 flex items-center gap-3">
            <Avatar fallback={sesion?.nombre ?? ''} size="lg" />
            <div className="min-w-0">
              <p className="truncate text-lg font-semibold text-slate-900 dark:text-slate-100">
                {sesion?.nombre}
              </p>
              {trabajaAqui ? (
                <>
                  <p className="truncate text-sm text-slate-500 dark:text-slate-400">{puestoActual}</p>
                  <Badge size="sm" variant="success" className="mt-1">Ya trabajas aquí</Badge>
                </>
              ) : baja ? (
                <>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {baja.tipo === 'salida' ? 'Tu salida está en proceso' : 'Tu salida de Daystore quedó cerrada'}
                  </p>
                  {!baja.vetado && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Puedes postularte a más vacantes.</p>}
                </>
              ) : (
                <p className="truncate text-sm text-slate-500 dark:text-slate-400">
                  Buscando chamba en Daystore
                </p>
              )}
            </div>
          </Card>

          {/* Lo que RH le pidió (actualizar un documento, encuesta de salida…). */}
          <AccionesPendientes procesos={procesos} conPuesto className="mt-4 flex flex-col gap-2" />

          {/*
            Mientras falte algo, la puerta a sus datos es la invitación (CH-02): una sola tarjeta, con su avance.
            Nada es obligatorio, pero RH ve primero los perfiles completos.
          */}
          {!completo && <InvitaPerfil conAvance className="mt-4" />}

          {completo && (
            <p className="mt-4 flex items-center gap-2 text-base text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
              Tu perfil está completo. Así te tomamos en cuenta para más vacantes.
            </p>
          )}

          {/*
            Con el perfil completo, la puerta a sus datos es esta tarjeta. En el teléfono va sin la
            explicación, que ahí ocuparía media pantalla para decir lo que el título ya dice.
          */}
          {completo && (
          <Link href="/mi-perfil/datos" className="block cursor-pointer">
            <Card padding="md" hoverable className="mt-3 flex flex-col gap-3">
              {/* El icono y el nombre en el mismo renglón: se lee de un vistazo. */}
              <span className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300">
                  <FileText className="w-5 h-5" aria-hidden="true" />
                </span>
                <span className="min-w-0 text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Mis datos y documentos
                </span>
              </span>
              <span className="hidden text-base text-slate-500 lg:[.vista-web_&]:block dark:text-slate-400">
                Dónde vives, tu experiencia, los días y turnos que puedes, y tus papeles.
                Cámbialo cuando quieras.
              </span>
              <span className="flex items-center gap-1 text-base font-medium text-blue-600 dark:text-blue-400">
                Ver mis datos
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </span>
            </Card>
          </Link>
          )}

          <Separator className="my-6" />

          <Card padding="md" className="flex flex-col gap-4">
            <Dato
              icono={<Phone className="w-5 h-5" aria-hidden="true" />}
              etiqueta="Celular"
              valor={formatoTelefono(sesion?.telefono ?? '')}
            />
            {trabajaAqui && (
              <>
                {sesion?.esEmpleado && (
                  <>
                    <Separator />
                    <Dato icono={<IdCard className="w-5 h-5" aria-hidden="true" />} etiqueta="Tu número" valor={empleado.numero} />
                  </>
                )}
                <Separator />
                <Dato
                  icono={<Briefcase className="w-5 h-5" aria-hidden="true" />}
                  etiqueta={contratado ? 'Entras el' : 'Entraste el'}
                  valor={fecha(ingresoActual)}
                />
                <Separator />
                <Dato icono={<MapPin className="w-5 h-5" aria-hidden="true" />} etiqueta="Dónde trabajas" valor={sedeActual} />
              </>
            )}
          </Card>

          <Card padding="md" className="mt-4 flex flex-col gap-4">
            <span className="flex items-center gap-3 text-base text-slate-700 dark:text-slate-200">
              <Shield className="w-5 h-5 shrink-0 text-slate-400 dark:text-slate-500" aria-hidden="true" />
              Privacidad y datos
            </span>
          </Card>

          <Button variant="secondary" size="lg" fullWidth className="mt-6" leftIcon={<LogOut aria-hidden="true" />} onClick={salir}>
            Salir
          </Button>

          <p className="mt-6 text-center text-xs text-slate-400 dark:text-slate-500">
            Prototipo · datos de ejemplo
          </p>
        </main>
      </SoloConCuenta>
    </>
  )
}

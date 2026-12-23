'use client'

import Link from 'next/link'
import { Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Briefcase, CalendarClock, ChevronRight, MapPin } from 'lucide-react'
import { Badge, Button, Card } from '@/components/ds'
import { Encabezado } from '@/components/proto/Encabezado'
import { AccionesPendientes } from '@/components/proto/AccionesPendientes'
import { InvitaPerfil } from '@/components/proto/InvitaPerfil'
import { SoloConCuenta } from '@/components/proto/SoloConCuenta'
import { useUsuario } from '@/context/UsuarioContext'
import { nombreEtapa, varianteEtapa } from '@/data/usuario'
import { bajaDe, procesoWeb } from '@/lib/puente'
import { useMisProcesos } from '@/lib/misProcesos'
import { useCierres } from '@/lib/cierre'
import { useQueLeToca } from '@/lib/queHacer'
import { documentoListo, useEntregas } from '@/lib/documentos'
import { documentosDe, esOpcional } from '@/data/documentos'
import { DOCUMENTOS_BASE } from '@/lib/perfil'
import { proximoPaso, type Proceso, type Rechazo } from '@/data/procesos'
import { puestos } from '@/data/personas'
import { sedes } from '@/data/catalogos'
import { cn } from '@/lib/utils'

/** Renglón de proceso: en qué va, qué le toca y cuándo. Lo demás se cuenta al abrirlo. */
function TarjetaProceso({ c, cierre, leToca }: { c: Proceso; cierre?: Rechazo; leToca?: string }) {
  const puesto = puestos.find(p => p.id === c.puesto)
  const sede = sedes.find(s => s.id === puesto?.sede)
  const cita = procesoWeb(c)?.entrevista
  const paso = leToca ? { texto: leToca, pronto: true } : c.etapa === 'documentos' ? { texto: 'RH está revisando tu INE', pronto: false }
    : c.etapa === 'entrevista' && cita?.resultado === 'paso' ? { texto: 'Pasaste tu entrevista: RH prepara tu oferta', pronto: false }
    : c.etapa === 'entrevista' && cita && cita.estado !== 'reagendar' ? { texto: `Tu entrevista: ${cita.fecha.split('-').reverse().join('/')} a las ${cita.hora}`, pronto: true }
    : proximoPaso(c)
  const baja = c.etapa === 'contratado' ? bajaDe(c.nombre) : undefined

  return (
    <Link href={`/mis-procesos/${c.id}`} className="cursor-pointer">
      <Card padding="md" hoverable className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="text-lg font-semibold leading-tight text-slate-900 dark:text-slate-100">
              {puesto?.nombre ?? 'Vacante'}
            </p>
            <Badge
              size="sm"
              variant={baja || cierre ? 'danger' : varianteEtapa[c.etapa]}
              className="shrink-0 whitespace-nowrap"
            >
              {baja ? (baja.tipo === 'salida' ? 'Salida en proceso' : 'Ya no trabajas aquí') : cierre ? (cierre.etiqueta ?? 'No seguiste') : nombreEtapa(c.etapa)}
            </Badge>
          </div>
          <p className="mt-1 flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400">
            <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" /> {sede?.municipio ?? '—'}
          </p>

          {/* Lo que necesita saber de un vistazo: qué sigue, o por qué ya no sigue. */}
          {baja ? (
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{baja.tipo === 'salida' ? 'Tu salida está en proceso.' : 'Tu salida de Daystore quedó cerrada.'}{baja.vetado ? '' : ' Puedes postularte a más vacantes cuando quieras.'}</p>
          ) : cierre ? (
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{cierre.mensaje}</p>
          ) : (
            <p className={cn(
              'mt-2 flex items-center gap-1.5 text-base',
              paso.pronto
                ? 'font-medium text-blue-700 dark:text-blue-300'
                : 'text-slate-700 dark:text-slate-200',
            )}>
              <CalendarClock className="w-4 h-4 shrink-0" aria-hidden="true" />
              {paso.texto}
            </p>
          )}
        </div>

        <ChevronRight className="w-6 h-6 shrink-0 text-slate-400 dark:text-slate-500" aria-hidden="true" />
      </Card>
    </Link>
  )
}

/** Quita acentos y mayúsculas: quien escribe «picker» también debe encontrar «Picker». */
const normaliza = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

function MisProcesos() {
  const router = useRouter()
  const { sesion } = useUsuario()
  const parametros = useSearchParams()
  // Lo que escribió en la barra de arriba: se busca por puesto y por lugar, que es como se
  // acuerda uno de una vacante.
  const busqueda = normaliza(parametros.get('buscar') ?? '')
  const todos = useMisProcesos(sesion)
  const misPostulaciones = busqueda
    ? todos.filter(c => {
      const puesto = puestos.find(p => p.id === c.puesto)
      const sede = sedes.find(x => x.id === puesto?.sede)
      return normaliza(`${puesto?.nombre ?? ''} ${sede?.municipio ?? ''} ${sede?.estado ?? ''}`).includes(busqueda)
    })
    : todos
  const cierreDe = useCierres(misPostulaciones)
  const entregas = useEntregas()
  const queLeToca = useQueLeToca(todos)

  /*
   * Los documentos base (INE, NSS, constancia) no viven en el proceso: viven en la
   * persona, en su perfil. Si lo que le falta para seguir es alguno de esos, el renglón del
   * proceso no la lleva a donde están, así que el botón sí: es el único pendiente que no se
   * resuelve adentro del proceso.
   */
  const faltanEnPerfil = misPostulaciones.some(c => {
    if (cierreDe(c)) return false
    if (c.etapa !== 'a-alta' && c.etapa !== 'firma') return false
    const puesto = puestos.find(p => p.id === c.puesto)
    if (!puesto) return false
    return documentosDe(puesto).some(d =>
      DOCUMENTOS_BASE.includes(d.id) && !esOpcional(d.id) && !documentoListo(entregas, c.id, d.id))
  })

  // Mientras busca chamba, una sola invitación a completar su perfil (CH-02). A quien ya quedó o ya trabaja aquí, no.
  const buscando = !sesion?.esEmpleado && !todos.some(c => !cierreDe(c) && ['a-alta', 'firma', 'contratado'].includes(c.etapa))

  return (
    <>
      <Encabezado buscador="procesos" />
      <SoloConCuenta>
        <main className="flex-1 overflow-y-auto px-4 py-5">
          <h2 className="text-2xl font-bold leading-tight text-slate-900 dark:text-slate-100">Mis procesos</h2>
          <p className="mt-1 text-base text-slate-500 dark:text-slate-400">
            Aquí ves en qué va cada vacante a la que te postulaste.
          </p>

          {/* Lo que RH le pidió (corregir un documento, encuesta de salida…): siempre arriba y igual. */}
          <AccionesPendientes procesos={todos} conPuesto className="mt-4 flex flex-col gap-2" />

          {/* Lo único que no se arregla dentro del proceso: sus papeles están en el perfil. */}
          {faltanEnPerfil && (
            <Card padding="md" variant="accent" className="mt-4">
              <Button
                variant="outline"
                size="lg"
                fullWidth
                onClick={() => router.push('/mi-perfil')}
              >
                Para seguir, completa tus documentos en tu perfil
              </Button>
            </Card>
          )}

          {misPostulaciones.length === 0 ? (
            <div className="mt-10 flex flex-col items-center gap-4 text-center">
              <Briefcase className="w-12 h-12 text-slate-300 dark:text-slate-600" aria-hidden="true" />
              <p className="text-base text-slate-500 dark:text-slate-400">
                {busqueda
                  ? 'Ninguno de tus procesos coincide con lo que buscaste.'
                  : 'Todavía no te postulas a nada. Cuando lo hagas, aquí le sigues el paso.'}
              </p>
              <Button size="lg" onClick={() => router.push('/vacantes')}>Ver vacantes</Button>
            </div>
          ) : (
            <div className="mt-4 flex flex-col gap-3">
              {misPostulaciones.map(c => (
                <TarjetaProceso key={c.id} c={c} cierre={cierreDe(c)} leToca={queLeToca(c)} />
              ))}
            </div>
          )}

          {buscando && !faltanEnPerfil && misPostulaciones.length > 0 && <InvitaPerfil className="mt-6" />}
        </main>
      </SoloConCuenta>
    </>
  )
}

/** `useSearchParams` pide su propio límite para no tumbar el prerenderizado. */
export default function MisProcesosPage() {
  return (
    <Suspense fallback={<main className="flex-1 px-4 py-5" />}>
      <MisProcesos />
    </Suspense>
  )
}

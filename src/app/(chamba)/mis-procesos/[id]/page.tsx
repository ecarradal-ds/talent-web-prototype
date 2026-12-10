'use client'

import { Festejo } from '@/components/proto/Festejo'
import { entregaDe, useEntregas } from '@/lib/documentos'
import { useRouter } from 'next/navigation'
import { useIdDeRuta } from '@/lib/idDeRuta'
import { ArrowRightLeft, Briefcase, Check, Clock, MapPin, PartyPopper, PenLine, XCircle } from 'lucide-react'
import { Alert, Badge, Button, Card, Separator } from '@/components/ds'
import { Encabezado } from '@/components/proto/Encabezado'
import { TituloPantalla } from '@/components/proto/TituloPantalla'
import { SoloConCuenta } from '@/components/proto/SoloConCuenta'
import { useUsuario } from '@/context/UsuarioContext'
import { explicaEtapa, nombreEtapa, varianteEtapa } from '@/data/usuario'
import { bajaDe, procesoWeb } from '@/lib/puente'
import { useMisProcesos } from '@/lib/misProcesos'
import { respuestaDe, useRespuestas } from '@/lib/ofertas'
import { cambioHacia, esCambioDePuesto, puestoQueDeja, useCierres, useProcesosVivos, useQuedadas } from '@/lib/cierre'
import { RespuestaOferta, TuOferta } from '@/components/proto/TuOferta'
import { TusDocumentos } from '@/components/proto/TusDocumentos'
import { TuEntrevista } from '@/components/proto/TuEntrevista'
import { claveEntrevista, useEntrevistasAceptadas, yaAcepto } from '@/lib/entrevistas'
import { TuPrimerDia } from '@/components/proto/TuPrimerDia'
import { VacantesParecidas } from '@/components/proto/VacantesParecidas'
import { etapaForzada, useEtapas } from '@/lib/etapas'
import { firmaDe, ingresoDe, ofertaDe, pasosDe, rechazoDe } from '@/data/procesos'
import { puestos } from '@/data/personas'
import { fecha } from '@/data/vacantes'
import { sedes } from '@/data/catalogos'
import { cn } from '@/lib/utils'

export default function ProcesoPage() {
  const id = useIdDeRuta()
  const router = useRouter()
  const { sesion } = useUsuario()
  const respuestas = useRespuestas()
  const etapas = useEtapas()
  const procesos = useMisProcesos(sesion)
  // Un proceso cerrado no cuenta para el cambio de puesto: si no se dio, nada se movió.
  const vivos = useProcesosVivos(procesos)
  const quedadas = useQuedadas()
  const cierreDe = useCierres(procesos)
  const entregas = useEntregas()
  const aceptadas = useEntrevistasAceptadas()
  const c = procesos.find(x => x.id === id)

  if (!c) {
    return (
      <>
        <Encabezado soloEnTelefono titulo="Proceso" volver="/mis-procesos" />
        <main className="flex-1 px-4 py-6">
          <Alert variant="warning">No encontramos ese proceso.</Alert>
        </main>
      </>
    )
  }

  const puesto = puestos.find(p => p.id === c.puesto)
  const sede = sedes.find(s => s.id === puesto?.sede)
  // Decir que no a la oferta también cierra el proceso, así que se cuenta igual. Si alguien
  // movió la etapa desde el prototipo, el cierre que traía el dato deja de aplicar.
  const forzada = Boolean(etapaForzada(etapas, c.id))
  const respuesta = respuestaDe(respuestas, c.id)
  const cerrado = cierreDe(c)
  // Si alguien movió la etapa desde el prototipo, el cierre que traía el dato deja de aplicar.
  const rechazo = forzada && cerrado === rechazoDe(c) ? undefined : cerrado
  // Lo que se le ofrece es lo que RH mandó en la web (sueldo y fecha de inicio); el resto sale del puesto.
  const deRH = procesoWeb(c)?.oferta
  const base = c.etapa === 'oferta' && !respuesta ? ofertaDe(c) : null
  // No se le puede pedir que conteste después del día en que empezaría.
  const oferta = base && deRH
    ? { ...base, sueldo: deRH.sueldo, inicio: deRH.inicio, limite: base.limite < deRH.inicio ? base.limite : deRH.inicio }
    : base

  // Al quedar, lo que sigue es dejar listo su ingreso; después, firmar en la sede.
  const porEntrar = c.etapa === 'a-alta' || c.etapa === 'firma'
  const firma = c.etapa === 'firma' ? firmaDe(c) : null
  // Quien ya trabaja aquí también se mueve: este proceso es para cambiar de puesto.
  const cambio = esCambioDePuesto(vivos, c, quedadas) ? puestoQueDeja(vivos, c, quedadas) : undefined
  // Visto desde la chamba que tiene hoy: se está yendo a otra, pero todavía no se va.
  const seVa = cambioHacia(vivos, c, quedadas)
  const haciaDonde = seVa && seVa.etapa !== 'contratado'
    ? puestos.find(p => p.id === seVa.puesto)?.nombre
    : undefined
  const entrevistaWeb = procesoWeb(c)?.entrevista
  // Si RH ya marcó que pasó la prueba, ese paso se cumple aunque la oferta todavía no salga.
  const pasoPrueba = c.etapa === 'entrevista' && entrevistaWeb?.resultado === 'paso'
  const web = procesoWeb(c)
  // Ya mandó sus documentos y RH aún no los aprueba: ese paso queda «pendiente de aprobación».
  const documentosEnviados = Boolean(entregaDe(entregas, c.id).enviado)
  const todos = pasosDe(c, web?.fechas).map(p => {
    if (pasoPrueba && p.etapa === 'entrevista') return { ...p, cumplido: true, texto: 'Pasaste tu entrevista y pruebas' }
    // Si el proceso se cerró en esta etapa, lo que sí hizo cuenta: su línea de tiempo llega hasta ahí.
    if (rechazo && !p.cumplido && p.etapa === c.etapa) {
      if (p.etapa === 'entrevista' && web?.entrevista?.estado === 'aceptada') return { ...p, cumplido: true, texto: 'Hiciste tu entrevista y pruebas', fecha: web.entrevista.fecha }
      if (p.etapa === 'documentos' && documentosEnviados) return { ...p, cumplido: true, texto: 'Subiste tus documentos', fecha: entregaDe(entregas, c.id).enviado?.slice(0, 10) }
    }
    return p
  })
  const pasos = rechazo ? todos.filter(p => p.cumplido) : todos
  // Lo que RH agendó de la entrevista y si la persona ya la aceptó.
  const entrevista = procesoWeb(c)?.entrevista
  const aceptoEntrevista = Boolean(entrevista) && (entrevista!.estado === 'aceptada' || yaAcepto(aceptadas, c.id, claveEntrevista(entrevista!)))
  /** Un paso en el que el proceso está parado esperando algo: dice qué, en vez de «todavía no pasa». */
  const enCurso = (etapa: string, cumplido: boolean): { texto: string; nota: string } | undefined => {
    if (cumplido || c.etapa !== etapa) return undefined
    if (etapa === 'documentos' && documentosEnviados) return { texto: 'Pendiente de aprobación de documentos', nota: 'RH los está revisando' }
    if (etapa === 'entrevista') {
      if (!entrevista) return { texto: 'Esperando tu entrevista', nota: 'RH te la va a agendar' }
      if (!aceptoEntrevista) return { texto: 'Esperando que aceptes tu entrevista', nota: 'Acéptala arriba para confirmar' }
      return { texto: 'Entrevista confirmada, esperando resultado', nota: 'RH te avisa cómo te fue' }
    }
    return undefined
  }

  return (
    <>
      <Encabezado soloEnTelefono titulo={puesto?.nombre ?? 'Proceso'} volver="/mis-procesos" />
      <SoloConCuenta>
        <main className="flex-1 overflow-y-auto px-4 pt-5 pb-8">
          <TituloPantalla volver="/mis-procesos">
            {puesto?.nombre ?? 'Vacante'}
          </TituloPantalla>
          <p className="mt-1 flex items-center gap-1 text-base text-slate-500 dark:text-slate-400">
            <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
            {sede?.municipio ?? '—'}{sede ? `, ${sede.estado}` : ''}
          </p>

          <Badge
            size="sm"
            variant={rechazo || (c.etapa === 'contratado' && bajaDe(c.nombre)) ? 'danger' : varianteEtapa[c.etapa]}
            className="mt-3 whitespace-nowrap"
          >
            {rechazo ? (rechazo.etiqueta ?? 'No seguiste') : c.etapa === 'contratado' && bajaDe(c.nombre) ? (bajaDe(c.nombre)?.tipo === 'salida' ? 'Salida en proceso' : 'Ya no trabajas aquí') : nombreEtapa(c.etapa)}
          </Badge>

          {haciaDonde && (
            <Card padding="md" className="mt-4 flex items-start gap-3">
              <ArrowRightLeft className="mt-0.5 w-5 h-5 shrink-0 text-blue-500 dark:text-blue-400" aria-hidden="true" />
              <p className="min-w-0 text-base text-slate-700 dark:text-slate-200">
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  Te estás cambiando a {haciaDonde}.
                </span>{' '}
                Mientras no entres allá, esta sigue siendo tu chamba. Si aquello no se da, aquí
                no pasa nada.
              </p>
            </Card>
          )}

          {cambio && (
            <Card padding="md" className="mt-4 flex items-start gap-3">
              <ArrowRightLeft className="mt-0.5 w-5 h-5 shrink-0 text-blue-500 dark:text-blue-400" aria-hidden="true" />
              <p className="min-w-0 text-base text-slate-700 dark:text-slate-200">
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  Es un cambio de puesto.
                </span>{' '}
                {c.etapa === 'contratado'
                  ? `Dejaste ${cambio}: esa plaza quedó libre.`
                  : `Mientras tanto sigues en ${cambio}; el día que entres aquí, esa plaza queda libre.`}
              </p>
            </Card>
          )}

          {rechazo ? (
            <Card padding="md" className="mt-4 flex flex-col gap-3">
              <p className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-slate-100">
                <XCircle className="w-5 h-5 shrink-0 text-slate-400 dark:text-slate-500" aria-hidden="true" />
                Este proceso se cerró
              </p>
              <p className="text-base text-slate-700 dark:text-slate-200">{rechazo.mensaje}</p>

              {/* Que no se sienta borrada: su perfil sigue ahí (salvo a quien no se quiere de vuelta). */}
              {rechazo.sugerencia && (
                <p className="rounded-lg bg-blue-50 px-3 py-2 text-base text-blue-900 dark:bg-blue-500/10 dark:text-blue-100">
                  {rechazo.sugerencia}
                </p>
              )}

              <Separator />
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {rechazo.quien === 'tu' ? 'Nos avisaste' : 'Te avisamos'} el {fecha(rechazo.fecha)}.
              </p>
            </Card>
          ) : oferta ? (
            <TuOferta oferta={oferta} id={c.id} />
          ) : firma ? (
            <>
            <Card padding="md" className="mt-4 flex items-start gap-3">
              <PenLine className="mt-0.5 w-5 h-5 shrink-0 text-amber-500 dark:text-amber-400" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-base font-semibold text-slate-900 dark:text-slate-100">Esperando firma</p>
                <p className="mt-1 text-base text-slate-700 dark:text-slate-200">
                  Ya revisamos tus documentos y quedaron. RH prepara tu contrato y te avisa cuándo pasar a firmarlo.
                </p>
              </div>
            </Card>
            {/* Firmar no es lo único que falta: lo del ingreso sigue abierto hasta entrar. */}
            <TuPrimerDia c={c} />
            </>
          ) : c.etapa === 'contratado' ? (
            <Card padding="md" className="mt-4 flex flex-col gap-3">
              {!bajaDe(c.nombre) && <Festejo proceso={c.id} nombre={c.nombre} />}
              <div className="flex items-start gap-3">
                <PartyPopper className="mt-0.5 w-5 h-5 shrink-0 text-emerald-500 dark:text-emerald-400" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    {bajaDe(c.nombre) ? (bajaDe(c.nombre)?.tipo === 'salida' ? 'Tu salida está en proceso' : 'Tu salida quedó cerrada') : 'Ya trabajas en Daystore'}
                  </p>
                  <p className="mt-1 text-base text-slate-700 dark:text-slate-200">
                    {bajaDe(c.nombre)
                      ? (bajaDe(c.nombre)?.vetado ? 'Gracias por tu tiempo en Daystore.' : 'Gracias por tu tiempo en Daystore. Puedes postularte a más vacantes cuando quieras; tu perfil sigue aquí.')
                      : `Firmaste tu contrato. Tu primer día es el ${fecha(ingresoDe(c, web?.oferta?.inicio))}; llega 15 minutos antes y pregunta por tu supervisor.`}
                  </p>
                </div>
              </div>
            </Card>
          ) : porEntrar ? (
            <TuPrimerDia c={c} />
          ) : c.etapa === 'documentos' ? (
            <TusDocumentos c={c} />
          ) : c.etapa === 'entrevista' && procesoWeb(c)?.entrevista ? (
            <TuEntrevista c={c} />
          ) : (
            <Card padding="md" className="mt-4 flex gap-3">
              <Clock className="mt-0.5 w-5 h-5 shrink-0 text-blue-500 dark:text-blue-400" aria-hidden="true" />
              <div>
                <p className="text-base font-semibold text-slate-900 dark:text-slate-100">Qué sigue</p>
                <p className="mt-1 text-base text-slate-700 dark:text-slate-200">{explicaEtapa[c.etapa]}</p>
              </div>
            </Card>
          )}

          <h3 className="mt-6 text-lg font-semibold text-slate-900 dark:text-slate-100">Tu proceso</h3>
          <ol className="mt-3 flex flex-col">
            {pasos.map((paso, i) => (
              <li key={paso.etapa} className="flex gap-3">
                {/* La línea une los puntos; el último no la necesita. */}
                <div className="flex flex-col items-center">
                  <span
                    className={cn(
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 text-xs font-semibold',
                      paso.cumplido
                        ? 'border-blue-500 bg-blue-500 text-white'
                        : enCurso(paso.etapa, paso.cumplido) ? 'border-blue-500 bg-white text-blue-600 dark:bg-slate-800 dark:text-blue-400' : 'border-slate-300 bg-white text-slate-400 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-500',
                    )}
                    aria-hidden="true"
                  >
                    {paso.cumplido ? <Check className="w-4 h-4" /> : i + 1}
                  </span>
                  {(i < pasos.length - 1 || rechazo) && (
                    <span
                      className={cn(
                        'w-0.5 flex-1',
                        paso.cumplido ? 'bg-blue-500' : 'bg-slate-200 dark:bg-slate-700',
                      )}
                      aria-hidden="true"
                    />
                  )}
                </div>

                <div className="pb-6">
                  <p className={cn(
                    'text-base',
                    paso.cumplido
                      ? 'font-medium text-slate-900 dark:text-slate-100'
                      : enCurso(paso.etapa, paso.cumplido) ? 'font-medium text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500',
                  )}>
                    {enCurso(paso.etapa, paso.cumplido)?.texto ?? paso.texto}
                  </p>
                  <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                    {paso.fecha ? fecha(paso.fecha) : pasoPrueba && paso.etapa === 'entrevista' ? 'RH te prepara tu oferta' : enCurso(paso.etapa, paso.cumplido)?.nota ?? 'Todavía no pasa'}
                  </p>
                </div>
              </li>
            ))}

            {rechazo && (
              <li className="flex gap-3">
                <span
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-red-500 bg-red-500 text-white"
                  aria-hidden="true"
                >
                  <XCircle className="w-4 h-4" />
                </span>
                <div className="pb-6">
                  <p className="text-base font-medium text-slate-900 dark:text-slate-100">
                    Hasta aquí llegó este proceso
                  </p>
                  <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{fecha(rechazo.fecha)}</p>
                </div>
              </li>
            )}
          </ol>

          {/* Un proceso cerrado no debería terminar en una puerta: aquí van otras. */}
          {rechazo && !rechazo.sinSugerencias && (
            <VacantesParecidas
              puestoId={c.puesto ?? ''}
              excluir={procesos.map(p => p.puesto).filter((x): x is string => Boolean(x))}
            />
          )}

          {/* A quien no se quiere de vuelta no se le invita a buscar más empleos. */}
          {!rechazo?.sinSugerencias && !(c.etapa === 'contratado' && bajaDe(c.nombre)?.vetado) && (
            <Button
              variant="secondary"
              size="lg"
              fullWidth
              className="mt-6"
              leftIcon={<Briefcase aria-hidden="true" />}
              onClick={() => router.push('/vacantes')}
            >
              Ver todos los empleos
            </Button>
          )}
        </main>
        {oferta && <RespuestaOferta id={c.id} />}
      </SoloConCuenta>
    </>
  )
}

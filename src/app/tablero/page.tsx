'use client'

import Link from 'next/link'
import { ArrowLeft, ArrowRightLeft, Check, FileText, Mic, MessageCircleQuestion, Sparkles } from 'lucide-react'
import { Alert, Badge, Card, Logo, Separator } from '@/components/ds'
import { useBolsa } from '@/lib/bolsa'
import { perfilDe, usePerfil } from '@/lib/perfil'
import { esCambioDePuesto, puestoQueDeja, useProcesosVivos, useQuedadas } from '@/lib/cierre'
import { useMisProcesos } from '@/lib/misProcesos'
import { useUsuario } from '@/context/UsuarioContext'
import { reloj } from '@/components/proto/MiExperiencia'
import { archivoDe, clavePerfil, entregaDe, useEntregas } from '@/lib/documentos'
import { cuantoFalta, datosIngreso, queFaltaParaEntrar, textoDomicilioCorto, useIngresos } from '@/lib/ingreso'
import { documentosExtras } from '@/data/documentos'
import { soloDigitos, varianteEtapa } from '@/data/usuario'
import { preguntasDe, usePreguntas } from '@/lib/preguntas'
import { tiposDocumento } from '@/data/catalogos'
import { etapasSeleccion, formatoMoneda, puestos } from '@/data/personas'
import { nombre as nombreDe, sedes } from '@/data/catalogos'
import { fecha } from '@/data/vacantes'

/**
 * El tablero de quien recluta, del lado de People. Aquí no se trabaja: existe para enseñar
 * que lo que alguien manda desde Chamba **llega al instante** a la bolsa, que es el único
 * criterio que no se puede ver desde el teléfono.
 *
 * Se va cuando esto hable con un backend: entonces la bolsa de verdad es la de People.
 */
/** En la bolsa cada etapa se llama como la llama RH, no como se la decimos al candidato. */
const nombreEtapaRH = (etapa: string) =>
  etapasSeleccion.find(e => e.id === etapa)?.nombre ?? '—'

/** Lo que la persona llenó en su perfil, del lado de quien recluta. */
function SuPerfil({ telefono }: { telefono: string }) {
  usePerfil() // para volver a pintar cuando cambie
  const perfil = perfilDe(soloDigitos(telefono))
  const entregas = useEntregas()
  const papeles = tiposDocumento.filter(d => entregaDe(entregas, clavePerfil(soloDigitos(telefono))).archivos[d.id])
  const hay = perfil.colonia || perfil.notaVoz || perfil.cv
    || perfil.dias.length || perfil.turnos.length || perfil.oficios.length || papeles.length
  if (!hay) return null

  const renglon = (etiqueta: string, valor: React.ReactNode) => (
    <div>
      <dt className="text-slate-500 dark:text-slate-400">{etiqueta}</dt>
      <dd className="text-slate-900 dark:text-slate-100">{valor}</dd>
    </div>
  )

  return (
    <>
      <Separator />
      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Lo que nos contó</p>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-4">
        {perfil.colonia && renglon('Vive en', perfil.colonia)}
        {perfil.dias.length > 0 && renglon('Días', perfil.dias.join(', '))}
        {perfil.turnos.length > 0 && renglon('Turnos', perfil.turnos.join(', '))}
        {perfil.oficios.length > 0 && renglon('Ha trabajado en', perfil.oficios.join(', '))}
        {perfil.notaVoz && renglon('Experiencia', (
          <span className="flex items-center gap-1">
            <Mic className="w-4 h-4 shrink-0 text-blue-500 dark:text-blue-400" aria-hidden="true" />
            Nota de voz · {reloj(perfil.notaVoz)}
          </span>
        ))}
        {perfil.cv && renglon('CV', (
          <span className="flex items-center gap-1">
            <FileText className="w-4 h-4 shrink-0 text-slate-400 dark:text-slate-500" aria-hidden="true" />
            <span className="min-w-0 truncate">{perfil.cv}</span>
          </span>
        ))}
        {papeles.length > 0 && renglon('Ya subió', papeles.map(d => d.nombre).join(', '))}
      </dl>
    </>
  )
}

/**
 * Lo que la persona dejó listo para entrar. Es el criterio de la historia: cuando termina,
 * quien recluta lo ve listo aquí y **no captura nada**; mientras tanto, ve qué le falta.
 */
function CompletarElIngreso({ id, puestoId }: { id: string; puestoId?: string }) {
  const entregas = useEntregas()
  const ingresos = useIngresos()
  const puesto = puestos.find(p => p.id === puestoId)
  const docs = puesto ? documentosExtras(puesto) : []
  const ingreso = datosIngreso(ingresos, id)
  const lista = queFaltaParaEntrar(ingreso, {
    listos: docs.filter(d => archivoDe(entregas, id, d.id)).length,
    total: docs.length,
  })
  const faltan = cuantoFalta(lista)

  return (
    <>
      <Separator />
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Completar el ingreso</p>
        <Badge size="sm" variant={faltan === 0 ? 'success' : 'warning'} className="shrink-0 whitespace-nowrap">
          {faltan === 0 ? 'Listo para alta' : `Le faltan ${faltan}`}
        </Badge>
      </div>

      <ul className="grid grid-cols-1 gap-x-4 gap-y-1 text-sm sm:grid-cols-2">
        {lista.map(p => (
          <li key={p.id} className="flex items-center gap-2">
            <span className={p.listo
              ? 'shrink-0 text-emerald-500 dark:text-emerald-400'
              : 'shrink-0 text-slate-300 dark:text-slate-600'}
            >
              <Check className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="min-w-0 truncate text-slate-700 dark:text-slate-200">
              {p.titulo} <span className="text-slate-500 dark:text-slate-400">· {p.detalle}</span>
            </span>
          </li>
        ))}
      </ul>

      {/* Lo que ya no hay que capturar a mano el día del alta. */}
      {(ingreso.emergencia || ingreso.cuenta || ingreso.talla || ingreso.personales || ingreso.domicilio) && (
        <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-3">
          {ingreso.emergencia && (
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Emergencia</dt>
              <dd className="break-words text-slate-900 dark:text-slate-100">
                {ingreso.emergencia.nombre} · {ingreso.emergencia.parentesco} ·{' '}
                <span className="tabular-nums">{ingreso.emergencia.telefono}</span>
              </dd>
            </div>
          )}
          {ingreso.beneficiario && (
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Beneficiario</dt>
              <dd className="break-words text-slate-900 dark:text-slate-100">{ingreso.beneficiario.nombre} · {ingreso.beneficiario.parentesco}</dd>
            </div>
          )}
          {ingreso.personales && (
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Sobre ti</dt>
              <dd className="break-words text-slate-900 dark:text-slate-100">{ingreso.personales.estadoCivil} · {ingreso.personales.escolaridad}</dd>
            </div>
          )}
          {ingreso.domicilio && (
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Domicilio</dt>
              <dd className="break-words text-slate-900 dark:text-slate-100">{textoDomicilioCorto(ingreso.domicilio)} · CP {ingreso.domicilio.cp}</dd>
            </div>
          )}
          {ingreso.cuenta && (
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Depósito</dt>
              <dd className="break-all text-slate-900 dark:text-slate-100">
                {ingreso.cuenta.banco} · <span className="tabular-nums">{ingreso.cuenta.clabe}</span>
              </dd>
            </div>
          )}
          {(ingreso.talla || ingreso.calzado) && (
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Tallas</dt>
              <dd className="text-slate-900 dark:text-slate-100">
                {[ingreso.talla && `Uniforme ${ingreso.talla}`, ingreso.calzado && `Calzado ${ingreso.calzado}`].filter(Boolean).join(' · ')}
              </dd>
            </div>
          )}
        </dl>
      )}
    </>
  )
}

export default function TableroPage() {
  const bolsa = useBolsa()
  const preguntas = usePreguntas()
  const { sesion } = useUsuario()
  // Para saber cuáles de estos renglones son un cambio de puesto y no una contratación nueva.
  const suyos = useProcesosVivos(useMisProcesos(sesion))
  const quedadas = useQuedadas()
  const deChamba = bolsa.filter(x => x.deChamba).length

  return (
    <div className="min-h-dvh bg-slate-100 dark:bg-slate-950">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur dark:border-slate-700 dark:bg-slate-900/95">
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          <Logo variant="horizontal" size="xs" theme="auto" />
          <span className="min-w-0 flex-1 truncate font-semibold text-slate-900 dark:text-slate-100">
            Bolsa y selección
          </span>
          <Link
            href="/vacantes"
            className="flex shrink-0 cursor-pointer items-center gap-1 text-sm text-blue-600 hover:underline dark:text-blue-400"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Volver a Chamba
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-6">
        <h1 className="text-2xl font-bold leading-tight text-slate-900 dark:text-slate-100">
          Candidatos
        </h1>
        <p className="mt-1 text-base text-slate-500 dark:text-slate-400">
          {bolsa.length} en la bolsa
          {deChamba > 0 && `, ${deChamba} ${deChamba === 1 ? 'llegada' : 'llegadas'} desde Chamba`}.
        </p>

        <Alert variant="warning" className="mt-4">
          Vista de prototipo. Está aquí para enseñar que una postulación hecha en el teléfono
          aparece de inmediato; el tablero de verdad vive en People.
        </Alert>

        <div className="mt-6 flex flex-col gap-3">
          {bolsa.map(({ candidato: c, deChamba: nueva, sueldoDesde, sueldoHasta }) => {
            const puesto = puestos.find(p => p.id === c.puesto)
            return (
              <Card
                key={c.id}
                padding="md"
                variant={nueva ? 'accent' : 'default'}
                className="flex flex-col gap-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100">
                      {c.nombre}
                      {nueva && (
                        <Badge size="sm" variant="primary" className="shrink-0 whitespace-nowrap">
                          <Sparkles className="w-3 h-3" aria-hidden="true" /> Nueva
                        </Badge>
                      )}
                    </p>
                    <p className="mt-0.5 truncate text-sm text-slate-500 dark:text-slate-400">
                      {puesto?.nombre ?? '—'} · {nombreDe(sedes, puesto?.sede)}
                    </p>
                  </div>
                  <Badge
                    size="sm"
                    variant={varianteEtapa[c.etapa]}
                    className="shrink-0 whitespace-nowrap"
                  >
                    {nombreEtapaRH(c.etapa)}
                  </Badge>
                </div>

                <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-4">
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">Celular</dt>
                    <dd className="tabular-nums text-slate-900 dark:text-slate-100">{c.telefono}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">Origen</dt>
                    <dd className="text-slate-900 dark:text-slate-100">{c.origen}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">Se postuló</dt>
                    <dd className="tabular-nums text-slate-900 dark:text-slate-100">{fecha(c.fecha)}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">Pide</dt>
                    <dd className="text-slate-900 dark:text-slate-100">
                      {sueldoDesde
                        ? `${formatoMoneda(sueldoDesde)} a ${formatoMoneda(sueldoHasta ?? sueldoDesde)} al mes`
                        : '—'}
                    </dd>
                  </div>
                </dl>

                {/* Preguntar no mueve la etapa, pero alguien tiene que verlo y contestar. */}
                {preguntasDe(preguntas, c.id).map((p, i) => (
                  <p
                    key={i}
                    className="flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:bg-amber-500/10 dark:text-amber-100"
                  >
                    <MessageCircleQuestion className="mt-0.5 w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="min-w-0">
                      Te preguntó el {fecha(p.fecha)}: «{p.texto}»
                    </span>
                  </p>
                ))}

                {/* Un cambio de puesto no suma una plaza: mueve una y deja otra libre. */}
                {(() => {
                  const mio = suyos.find(p => p.id === c.id)
                  const deja = mio ? puestoQueDeja(suyos, mio, quedadas) : undefined
                  if (!mio || !esCambioDePuesto(suyos, mio, quedadas) || !deja) return null
                  return (
                    <p className="flex items-start gap-2 rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-900 dark:bg-blue-500/10 dark:text-blue-100">
                      <ArrowRightLeft className="mt-0.5 w-4 h-4 shrink-0" aria-hidden="true" />
                      <span className="min-w-0">
                        Es un cambio de puesto: al entrar deja libre su plaza de {deja}.
                      </span>
                    </p>
                  )
                })()}

                {/* Desde que queda, lo que importa es si ya puede entrar. */}
                {/* Para la bolsa, quien firmó o entró sigue en «Pasa a alta». */}
                {c.etapa === 'a-alta' && <CompletarElIngreso id={c.id} puestoId={c.puesto} />}

                {/* El perfil es de quien lo llenó: solo se enseña en su renglón. */}
                <SuPerfil telefono={c.telefono} />
              </Card>
            )
          })}
        </div>
      </main>
    </div>
  )
}

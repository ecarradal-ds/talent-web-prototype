'use client'

import { useRouter } from 'next/navigation'
import { useIdDeRuta } from '@/lib/idDeRuta'
import { Award, Briefcase, Check, Clock, Gift, GraduationCap, IdCard, MapPin, Package, Wallet } from 'lucide-react'
import { Alert, Badge, Button, Card, Separator } from '@/components/ds'
import { Encabezado } from '@/components/proto/Encabezado'
import { TituloPantalla } from '@/components/proto/TituloPantalla'
import { Escuchar } from '@/components/proto/Escuchar'
import { AvisoTurnos } from '@/components/proto/TurnosRotativos'
import { OtrosEmpleos } from '@/components/proto/OtrosEmpleos'
import { useUbicacion } from '@/context/UbicacionContext'
import { useUsuario } from '@/context/UsuarioContext'
import { useProcesoDeVacante } from '@/lib/misProcesos'
import { descripcionDe, queOfrecemos, sobreDaystore, sueldoDicho } from '@/data/descripciones'
import { comoEsElProceso } from '@/data/procesos'
import { bajaDe, usePuente, vacantesDe } from '@/lib/puente'
import { kmDe, minutosDe, nivelKm, textoMinutos } from '@/data/vacantes'
import { habilidadesDe, textoAnios } from '@/lib/habilidades'
import { ordenarRequisitos } from '@/lib/requisitos'

// En Next 16 los params de una página cliente se leen con useParams(), no con props.
export default function VacantePage() {
  const versionPuente = usePuente()
  const { ubicacion } = useUbicacion()
  const { sesion } = useUsuario()
  const id = useIdDeRuta()
  const yaAqui = useProcesoDeVacante(sesion, id)
  const router = useRouter()
  const v = vacantesDe(versionPuente).find(x => x.puesto.id === id)

  if (!v) {
    return (
      <>
        <Encabezado soloEnTelefono titulo="Vacante" volver="/vacantes" />
        <main className="flex-1 px-4 py-6">
          <Alert variant="warning">
            {yaAqui?.proceso.etapa === 'contratado' && sesion && bajaDe(sesion.nombre)
              ? 'Tu salida de esta vacante ya quedó registrada.'
              : yaAqui?.proceso.etapa === 'contratado'
              ? 'Ya quedaste contratado en esta vacante: ya no está abierta.'
              : 'Esta vacante ya se cerró. Mira las que siguen abiertas.'}
          </Alert>
          {yaAqui && (
            <Button className="mt-4" variant="secondary" size="lg" fullWidth onClick={() => router.push(`/mis-procesos/${yaAqui.proceso.id}`)}>
              Ver mi proceso
            </Button>
          )}
        </main>
      </>
    )
  }

  // Igual que en la lista: la distancia solo si nos dejó saber dónde está.
  const minutos = ubicacion ? minutosDe(v.puesto.id, ubicacion) : undefined
  const km = ubicacion ? Math.round(kmDe(v.puesto.id, ubicacion)) : undefined
  // Experiencia y habilidades que pide RH, con los años mínimos si los puso.
  const pedidas = habilidadesDe(v.puesto)
  // Sin años mínimos: no es requisito, solo suma. Se dice «deseable» para que no se vea vacío.
  const habilidadDicha = (h: { nombre: string; anios?: number }) => `${h.nombre} · ${h.anios ? textoAnios(h.anios) : 'deseable'}`
  const req = ordenarRequisitos(v.puesto)
  // La experiencia junta la que pide la lista («6 meses en almacén») y las habilidades con sus años.
  const experiencia = [...req.experiencia, ...pedidas.map(habilidadDicha)]
  const listasDeRequisitos = [
    { etiqueta: 'Certificaciones', icono: Award, items: req.certificaciones },
    { etiqueta: req.licencias.length === 1 ? 'Licencia' : 'Licencias', icono: IdCard, items: req.licencias },
    { etiqueta: 'Experiencia', icono: Briefcase, items: experiencia },
  ].filter(l => l.items.length > 0)
  const hayRequisitos = Boolean(req.escolaridad) || listasDeRequisitos.length > 0 || req.otros.length > 0
  const descripcion = descripcionDe(v.puesto.nombre)
  const ofrecemos = queOfrecemos(v)
  const proceso = comoEsElProceso()

  // Lo mismo que se lee, para quien prefiere escucharlo.
  const paraEscuchar = [
    `${v.puesto.nombre} en ${v.sede.municipio}, ${v.sede.estado}.`,
    sueldoDicho(v) + '.',
    `Horario: ${v.horario}.`,
    v.puesto.vertical !== 'corporativo' ? 'Los turnos son rotativos, con un día de descanso a la semana.' : '',
    descripcion.resumen,
    descripcion.funciones.length ? `Qué vas a hacer: ${descripcion.funciones.join('. ')}.` : '',
    req.escolaridad ? `Escolaridad mínima: ${req.escolaridad}.` : '',
    req.certificaciones.length ? `Certificaciones: ${req.certificaciones.join(', ')}.` : '',
    req.licencias.length ? `Licencia: ${req.licencias.join(', ')}.` : '',
    experiencia.length ? `Experiencia: ${[...req.experiencia, ...pedidas.map(h => (h.anios ? `${h.nombre}, ${textoAnios(h.anios).replace('+', ' o más')}` : `${h.nombre}, deseable`))].join('. ')}.` : '',
    req.otros.length ? `También: ${req.otros.join('. ')}.` : '',
    `Qué te ofrecemos: ${ofrecemos.join('. ')}.`,
  ].filter(Boolean).join(' ')

  // La acción: en el teléfono va en la barra pegada abajo; en la web, en la tarjeta de la columna de al lado.
  const acciones = yaAqui ? (
    <>
      <p className="text-center text-sm text-slate-500 dark:text-slate-400">
        {yaAqui.proceso.etapa === 'contratado' && sesion && bajaDe(sesion.nombre)
          ? 'Tu salida de esta vacante ya quedó registrada.'
          : yaAqui.proceso.etapa === 'contratado'
          ? 'Ya quedaste contratado en esta vacante.'
          : yaAqui.cerrado
            ? 'Ya te postulaste a esta vacante y ese proceso se cerró.'
            : 'Ya te postulaste a esta vacante.'}
      </p>
      <Button
        variant="secondary"
        size="lg"
        fullWidth
        onClick={() => router.push(`/mis-procesos/${yaAqui.proceso.id}`)}
      >
        Ver mi proceso
      </Button>
    </>
  ) : (
    <>
      {sesion && (
        <p className="text-center text-sm text-slate-500 dark:text-slate-400">
          Usamos tu perfil: tus datos ya vienen puestos.
        </p>
      )}
      <Button size="lg" fullWidth onClick={() => router.push(`/vacantes/${v.puesto.id}/postularme`)}>
        Me interesa
      </Button>
    </>
  )

  // Sueldo, horario y lugares: en el teléfono van arriba; en la web, en la columna de al lado, con la acción.
  const resumen = (
    <>
      {/* Aquí el sueldo siempre se dice: la cifra si Plazas la enseña, y si no, que se platica. */}
      <div className="flex items-center gap-3">
        <Wallet className="w-5 h-5 shrink-0 text-slate-400 dark:text-slate-500" aria-hidden="true" />
        <span className={v.sueldoVisible
          ? 'font-semibold text-slate-900 dark:text-slate-100'
          : 'text-slate-700 dark:text-slate-200'}
        >
          {sueldoDicho(v)}
        </span>
      </div>
      <Separator />
      <div className="flex items-center gap-3">
        <Clock className="w-5 h-5 shrink-0 text-slate-400 dark:text-slate-500" aria-hidden="true" />
        <span className="text-slate-700 dark:text-slate-200">{v.horario}</span>
      </div>
      <Separator />
      <div className="flex items-center gap-3">
        <Package className="w-5 h-5 shrink-0 text-slate-400 dark:text-slate-500" aria-hidden="true" />
        <span className="text-slate-700 dark:text-slate-200">
          {v.plazas} {v.plazas === 1 ? 'lugar disponible' : 'lugares disponibles'}
        </span>
      </div>
    </>
  )

  const titulo = 'text-lg font-semibold text-slate-900 dark:text-slate-100'

  return (
    <>
      <Encabezado soloEnTelefono titulo={v.puesto.nombre} volver="/vacantes" />

      {/*
        En la web es una página de empleo como cualquier otra: el detalle a la izquierda y, a la
        derecha, una columna con el sueldo, la acción y los otros empleos. El contenido ocupa todo
        el ancho de la ventana (así la barra para recorrer queda en la orilla) y se centra con el
        relleno.
      */}
      <main className="flex-1 overflow-y-auto px-4 pt-5 pb-24 lg:[.vista-web_&]:max-w-none lg:[.vista-web_&]:px-[max(2rem,calc((100%-72rem)/2))] lg:[.vista-web_&]:pb-12">
        <div className="lg:[.vista-web_&]:grid lg:[.vista-web_&]:grid-cols-[minmax(0,1fr)_22rem] lg:[.vista-web_&]:items-start lg:[.vista-web_&]:gap-10">
        <div className="min-w-0">
        <TituloPantalla volver="/vacantes">
          {v.puesto.nombre}
        </TituloPantalla>
        <p className="mt-1 flex items-center gap-1 text-base text-slate-500 dark:text-slate-400">
          <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
          {v.sede.municipio}, {v.sede.estado}
          {km !== undefined && ` · ${km} km de ti`}
        </p>
        {minutos !== undefined && km !== undefined && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Badge size="sm" variant={nivelKm(km).variante}>{nivelKm(km).texto}</Badge>
            <Badge size="sm" variant={minutos <= 30 ? 'success' : minutos <= 90 ? 'warning' : 'default'}>
              {textoMinutos(minutos)} · {km} km
            </Badge>
          </div>
        )}

        <Card padding="md" className="mt-4 flex flex-col gap-3 text-base lg:[.vista-web_&]:hidden">
          {resumen}
        </Card>

        {/* En la operación los turnos rotan; en el corporativo el horario es fijo. */}
        {v.puesto.vertical !== 'corporativo' && <AvisoTurnos className="mt-4" />}

        {/* Escuchar va junto al título, que es justo lo que va a leer. */}
        <h3 className={`mt-6 flex items-center gap-1 ${titulo}`}>
          Descripción del empleo
          <Escuchar texto={paraEscuchar} etiqueta="Escuchar la vacante" soloIcono />
        </h3>
        <p className="mt-2 text-base text-slate-700 dark:text-slate-200">{descripcion.resumen}</p>
        <p className="mt-2 text-base text-slate-500 dark:text-slate-400">{sobreDaystore}</p>

        {descripcion.funciones.length > 0 && (
          <>
            <h3 className={`mt-6 ${titulo}`}>Qué vas a hacer</h3>
            <ul className="mt-2 flex flex-col gap-2">
              {descripcion.funciones.map(f => (
                <li key={f} className="flex items-start gap-2 text-base text-slate-700 dark:text-slate-200">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400 dark:bg-slate-500" aria-hidden="true" />
                  {f}
                </li>
              ))}
            </ul>
          </>
        )}

        {/*
          Lo que pide RH, cada cosa con su nombre (M-12): escolaridad, certificaciones, licencias y luego la
          experiencia (la de la lista y las habilidades con sus años). Lo que no se reconoce va al final.
        */}
        {hayRequisitos && (
          <>
            <h3 className={`mt-6 ${titulo}`}>Qué necesitas</h3>
            <dl className="mt-2 flex flex-col gap-3 text-base text-slate-700 dark:text-slate-200">
              {req.escolaridad && (
                <div className="flex items-start gap-2">
                  <GraduationCap className="mt-1 w-4 h-4 shrink-0 text-slate-400 dark:text-slate-500" aria-hidden="true" />
                  <div className="min-w-0">
                    <dt className="inline font-semibold text-slate-900 dark:text-slate-100">Escolaridad mínima: </dt>
                    <dd className="inline">{req.escolaridad}</dd>
                  </div>
                </div>
              )}
              {listasDeRequisitos.map(l => (
                <div key={l.etiqueta} className="flex items-start gap-2">
                  <l.icono className="mt-1 w-4 h-4 shrink-0 text-slate-400 dark:text-slate-500" aria-hidden="true" />
                  <div className="min-w-0">
                    <dt className="font-semibold text-slate-900 dark:text-slate-100">{l.etiqueta}:</dt>
                    <dd>
                      <ul className="mt-1 flex flex-col gap-1">
                        {l.items.map(x => (
                          <li key={x} className="flex items-start gap-2">
                            <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400 dark:bg-slate-500" aria-hidden="true" />
                            {x}
                          </li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                </div>
              ))}
            </dl>
            {req.otros.length > 0 && (
              <ul className="mt-3 flex flex-col gap-2">
                {req.otros.map(r => (
                  <li key={r} className="flex items-start gap-2 text-base text-slate-700 dark:text-slate-200">
                    <Check className="mt-1 w-4 h-4 shrink-0 text-emerald-500 dark:text-emerald-400" aria-hidden="true" />
                    {r}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}

        <h3 className={`mt-6 ${titulo}`}>Qué te ofrecemos</h3>
        <ul className="mt-2 flex flex-col gap-2 pb-2">
          {ofrecemos.map(o => (
            <li key={o} className="flex items-start gap-2 text-base text-slate-700 dark:text-slate-200">
              <Gift className="mt-1 w-4 h-4 shrink-0 text-blue-500 dark:text-blue-400" aria-hidden="true" />
              {o}
            </li>
          ))}
        </ul>

        <h3 className={`mt-6 ${titulo}`}>¿Cómo es el proceso?</h3>
        <ol className="mt-2 flex flex-col gap-2">
          {proceso.map((paso, i) => (
            <li key={paso} className="flex items-start gap-3 text-base text-slate-700 dark:text-slate-200">
              <span
                className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                aria-hidden="true"
              >
                {i + 1}
              </span>
              {paso}
            </li>
          ))}
        </ol>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Todo lo vas siguiendo aquí, en Mis procesos.
        </p>
        </div>

        {/* En la web: el resumen con la acción, y debajo los otros empleos. Se queda a la vista al recorrer. */}
        <aside className="hidden lg:[.vista-web_&]:sticky lg:[.vista-web_&]:top-0 lg:[.vista-web_&]:flex lg:[.vista-web_&]:flex-col lg:[.vista-web_&]:gap-8">
          <Card padding="md" className="flex flex-col gap-3 text-base">
            {resumen}
            <div className="mt-2 flex flex-col gap-2">{acciones}</div>
          </Card>
          <OtrosEmpleos actual={v.puesto.id} cuantas={4} />
        </aside>
        </div>
      </main>

      {/*
        En el teléfono: una sola acción principal, abajo y al ancho completo. Se queda pegada
        arriba de la barra del menú para que no haya que llegar al final para postularse.
      */}
      <div data-pie className="sticky bottom-[env(safe-area-inset-bottom)] z-10 flex shrink-0 flex-col gap-2 border-t border-slate-200 bg-white px-4 py-3 lg:[.vista-web_&]:hidden dark:border-slate-700 dark:bg-slate-900">
        {acciones}
      </div>
    </>
  )
}

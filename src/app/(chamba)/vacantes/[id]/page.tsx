'use client'

import { useRouter } from 'next/navigation'
import { useIdDeRuta } from '@/lib/idDeRuta'
import { Check, Clock, Gift, MapPin, Package, Wallet } from 'lucide-react'
import { Alert, Badge, Button, Card, Separator } from '@/components/ds'
import { Encabezado } from '@/components/proto/Encabezado'
import { TituloPantalla } from '@/components/proto/TituloPantalla'
import { Escuchar } from '@/components/proto/Escuchar'
import { OtrosEmpleos } from '@/components/proto/OtrosEmpleos'
import { useUbicacion } from '@/context/UbicacionContext'
import { useUsuario } from '@/context/UsuarioContext'
import { useProcesoDeVacante } from '@/lib/misProcesos'
import { descripcionDe, queOfrecemos, sobreDaystore, sueldoDicho } from '@/data/descripciones'
import { comoEsElProceso } from '@/data/procesos'
import { bajaDe, usePuente, vacantesDe } from '@/lib/puente'
import { kmA, minutosA, nivelKm, textoMinutos } from '@/data/vacantes'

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
  const minutos = ubicacion ? minutosA(v.sede, ubicacion) : undefined
  const km = ubicacion ? Math.round(kmA(v.sede, ubicacion)) : undefined
  const descripcion = descripcionDe(v.puesto.nombre)
  const ofrecemos = queOfrecemos(v)
  const proceso = comoEsElProceso()

  // Lo mismo que se lee, para quien prefiere escucharlo.
  const paraEscuchar = [
    `${v.puesto.nombre} en ${v.sede.municipio}, ${v.sede.estado}.`,
    sueldoDicho(v) + '.',
    `Horario: ${v.horario}.`,
    descripcion.resumen,
    descripcion.funciones.length ? `Qué vas a hacer: ${descripcion.funciones.join('. ')}.` : '',
    `Qué necesitas: ${v.puesto.requisitos.join('. ')}.`,
    `Qué te ofrecemos: ${ofrecemos.join('. ')}.`,
  ].filter(Boolean).join(' ')

  // Lo que va en la barra de acción, que en el teléfono cruza toda la pantalla y en la web
  // se queda sobre la columna del empleo, sin pasar por encima de los otros empleos.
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
          Usamos tu perfil: no llenas nada otra vez.
        </p>
      )}
      <Button size="lg" fullWidth onClick={() => router.push(`/vacantes/${v.puesto.id}/postularme`)}>
        Me interesa
      </Button>
    </>
  )

  const pegada = 'z-10 shrink-0 flex-col gap-2 border-t border-slate-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-900'

  return (
    <>
      <Encabezado soloEnTelefono titulo={v.puesto.nombre} volver="/vacantes" />

      {/*
        En la web la vacante no va sola: a un lado se enseñan las demás, para poder brincar
        de una a otra. Por eso aquí la columna es más ancha que en el resto de la app.
      */}
      <main className="flex-1 overflow-y-auto px-4 pt-5 pb-24 lg:[.vista-web_&]:max-w-6xl">
        <div className="lg:[.vista-web_&]:grid lg:[.vista-web_&]:grid-cols-[minmax(0,1fr)_20rem] lg:[.vista-web_&]:items-start lg:[.vista-web_&]:gap-8">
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

        <Card padding="md" className="mt-4 flex flex-col gap-3 text-base">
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
        </Card>

        {/* Escuchar va junto al título, que es justo lo que va a leer. */}
        <h3 className="mt-6 flex items-center gap-1 text-lg font-semibold text-slate-900 dark:text-slate-100">
          Descripción del empleo
          <Escuchar texto={paraEscuchar} etiqueta="Escuchar la vacante" soloIcono />
        </h3>
        <p className="mt-2 text-base text-slate-700 dark:text-slate-200">{descripcion.resumen}</p>
        <p className="mt-2 text-base text-slate-500 dark:text-slate-400">{sobreDaystore}</p>

        {descripcion.funciones.length > 0 && (
          <>
            <h3 className="mt-6 text-lg font-semibold text-slate-900 dark:text-slate-100">
              Qué vas a hacer
            </h3>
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

        <h3 className="mt-6 text-lg font-semibold text-slate-900 dark:text-slate-100">Qué necesitas</h3>
        <ul className="mt-2 flex flex-col gap-2">
          {v.puesto.requisitos.map(r => (
            <li key={r} className="flex items-start gap-2 text-base text-slate-700 dark:text-slate-200">
              <Check className="mt-1 w-4 h-4 shrink-0 text-emerald-500 dark:text-emerald-400" aria-hidden="true" />
              {r}
            </li>
          ))}
        </ul>

        <h3 className="mt-6 text-lg font-semibold text-slate-900 dark:text-slate-100">
          Qué te ofrecemos
        </h3>
        <ul className="mt-2 flex flex-col gap-2 pb-2">
          {ofrecemos.map(o => (
            <li key={o} className="flex items-start gap-2 text-base text-slate-700 dark:text-slate-200">
              <Gift className="mt-1 w-4 h-4 shrink-0 text-blue-500 dark:text-blue-400" aria-hidden="true" />
              {o}
            </li>
          ))}
        </ul>

        <h3 className="mt-6 text-lg font-semibold text-slate-900 dark:text-slate-100">
          Cómo es el proceso
        </h3>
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
          Todo lo vas siguiendo desde aquí, y te avisamos por WhatsApp.
        </p>

        {/* En la web se pega al fondo de su columna: la de al lado se sigue leyendo. */}
        <div className={`sticky bottom-0 -mx-4 mt-6 hidden rounded-t-xl lg:[.vista-web_&]:flex ${pegada}`}>
          {acciones}
        </div>
        </div>

        <OtrosEmpleos actual={v.puesto.id} />
        </div>
      </main>

      {/*
        Una sola acción principal por pantalla, abajo y al ancho completo. Se queda pegada
        arriba de la barra del menú para que no haya que llegar al final para postularse.
      */}
      <div className={`sticky bottom-[env(safe-area-inset-bottom)] lg:[.vista-web_&]:hidden flex ${pegada}`}>
        {acciones}
      </div>
    </>
  )
}

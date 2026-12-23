'use client'

import { Suspense, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft, ChevronRight, Clock, LocateFixed, MapPin, Search, Users } from 'lucide-react'
import { Badge, Button, Card, Input } from '@/components/ds'
import { Encabezado } from '@/components/proto/Encabezado'
import { PermisoUbicacion } from '@/components/proto/PermisoUbicacion'
import { FiltroVacantes, FILTROS_INICIALES, type Filtros } from '@/components/proto/FiltroVacantes'
import { useUbicacion } from '@/context/UbicacionContext'
import { useUsuario } from '@/context/UsuarioContext'
import { useProcesosPorVacante, type MiProcesoAqui } from '@/lib/misProcesos'
import { descripcionDe, sueldoDicho } from '@/data/descripciones'
import { usePuente, vacantesDe } from '@/lib/puente'
import { kmDe, minutosDe, porSucursal, textoMinutos, vacantes, type Vacante } from '@/data/vacantes'
import { tipoDe, tiposDisponibles, turnoDe, turnosDisponibles } from '@/data/filtros'

/** Cuántas vacantes caben en una pantalla antes de que valga la pena partirla en páginas. */
const PORPAGINA = 10

/** Renglón de vacante: lo justo para decidir si entras, y el renglón completo abre el detalle. */
function TarjetaVacante({ v, minutos, km, aqui }: { v: Vacante; minutos?: number; km?: number; aqui?: MiProcesoAqui }) {
  // Si ya se postuló, la tarjeta lo lleva a su proceso: ahí sigue en qué va (y desde ahí ve la vacante).
  return (
    <Link href={aqui ? `/mis-procesos/${aqui.proceso.id}` : `/vacantes/${v.puesto.id}`} className="cursor-pointer">
      <Card padding="md" hoverable className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="text-lg font-semibold leading-tight text-slate-900 dark:text-slate-100">
              {v.puesto.nombre}
            </p>
            {/* Si ya se postuló, eso importa más que la distancia: no se postula dos veces. */}
            {aqui ? (
              <Badge
                size="sm"
                variant={aqui.cerrado ? 'default' : 'info'}
                className="shrink-0 whitespace-nowrap"
              >
                {aqui.proceso.etapa === 'contratado' ? 'Ya quedaste' : 'Ya te postulaste'}
              </Badge>
            ) : minutos !== undefined && (
              <Badge
                size="sm"
                variant={minutos <= 30 ? 'success' : minutos <= 90 ? 'warning' : 'default'}
                className="shrink-0 whitespace-nowrap"
              >
                {textoMinutos(minutos)}
              </Badge>
            )}
          </div>

          <p className="mt-1 flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400">
            <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
            {v.sede.municipio}, {v.sede.estado}
            {km !== undefined && ` · ${Math.round(km)} km`}
          </p>

          {/*
            En la web cabe más y se ve de un vistazo: de qué se trata, el horario y cuántos
            lugares hay. En el teléfono se quedan fuera a propósito —ahí la tarjeta tiene que
            caber en el pulgar— y todo eso se cuenta al abrir la vacante.
          */}
          <p className="mt-2 hidden text-base text-slate-600 lg:[.vista-web_&]:block dark:text-slate-300">
            {descripcionDe(v.puesto.nombre).resumen}
          </p>
          <p className="mt-2 hidden flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500 lg:[.vista-web_&]:flex dark:text-slate-400">
            <span className="flex items-center gap-1">
              <Clock className="w-4 h-4 shrink-0" aria-hidden="true" /> {v.horario}
            </span>
            <span className="flex items-center gap-1">
              <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
              {v.plazas} {v.plazas === 1 ? 'lugar disponible' : 'lugares disponibles'}
            </span>
          </p>

          {aqui && (
            <p className="mt-2 text-sm font-medium text-blue-600 dark:text-blue-400">
              {aqui.cerrado ? 'Ese proceso se cerró · Ver mi proceso' : 'Ver mi proceso'}
            </p>
          )}

          {/* Si Plazas no enseña el sueldo, la tarjeta no dice nada: eso se explica adentro. */}
          {v.sueldoVisible && (
            <p className="mt-2 text-base font-semibold text-slate-900 dark:text-slate-100">
              {sueldoDicho(v)}
            </p>
          )}
        </div>

        <ChevronRight className="w-6 h-6 shrink-0 text-slate-400 dark:text-slate-500" aria-hidden="true" />
      </Card>
    </Link>
  )
}

/** Quita acentos y mayúsculas: quien escribe «monterrey» también debe encontrar «MONTERREY». */
const normaliza = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

/** Lo que hay hoy en la bolsa, para no ofrecer filtros que no llevan a nada. */
const turnos = turnosDisponibles(vacantes)
const tipos = tiposDisponibles(vacantes)

function Vacantes() {
  const versionPuente = usePuente()
  // Lo que escribió en la barra de arriba llega por la URL; de ahí en adelante es de aquí.
  const parametros = useSearchParams()
  const { ubicacion, porCp, permiso, preguntar, rechazar } = useUbicacion()
  const { sesion } = useUsuario()
  const postulado = useProcesosPorVacante(sesion)
  const [busqueda, setBusqueda] = useState(parametros.get('buscar') ?? '')
  const [filtros, setFiltros] = useState<Filtros>(FILTROS_INICIALES)
  const [pagina, setPagina] = useState(1)
  const cuerpo = useRef<HTMLElement>(null)

  // Sin ubicación, «cerca de mí» no significa nada: se cae a lo más nuevo.
  const orden = !ubicacion && filtros.orden === 'cerca' ? 'recientes' : filtros.orden
  // La ubicación no restringe: toda vacante publicada se ve; la ubicación solo ordena y pone la distancia.
  const alAlcance = useMemo(() => vacantesDe(versionPuente), [versionPuente])

  // Las sucursales de cerca, de la más cerca a la más lejos: así se ofrecen en el filtro.
  const sucursales = useMemo(
    () => (ubicacion ? porSucursal(alAlcance, ubicacion).map(g => g.sede.municipio) : []),
    [alAlcance, ubicacion],
  )
  const zonas = ubicacion ? sucursales : [...new Set(vacantesDe(versionPuente).map(v => v.sede.municipio))].sort()
  const lugar = zonas.includes(filtros.lugar) ? filtros.lugar : 'todos'

  const lista = useMemo(() => {
    const texto = normaliza(busqueda.trim())

    const encontradas = alAlcance
      .filter(v => !texto || [v.puesto.nombre, v.sede.municipio, v.sede.estado, v.horario]
        .some(campo => normaliza(campo).includes(texto)))
      .filter(v => filtros.turno === 'todos' || turnoDe(v) === filtros.turno)
      .filter(v => filtros.tipo === 'todos' || tipoDe(v) === filtros.tipo)
      .filter(v => lugar === 'todos' || v.sede.municipio === lugar)
      .map(v => ({
        v,
        // La distancia solo se enseña si nos dejó saber dónde está.
        min: ubicacion ? minutosDe(v.puesto.id, ubicacion) : undefined,
        km: ubicacion ? kmDe(v.puesto.id, ubicacion) : undefined,
      }))

    return [...encontradas].sort((a, b) => {
      switch (orden) {
        case 'cerca': return (a.km ?? 0) - (b.km ?? 0)
        case 'lugares': return b.v.plazas - a.v.plazas
        default: return b.v.publicada.localeCompare(a.v.publicada)
      }
    })
  }, [busqueda, ubicacion, alAlcance, filtros.turno, filtros.tipo, lugar, orden])

  /**
   * Con ubicación, la lista va por sucursal: primero la que te queda más cerca con todas sus
   * vacantes, luego la que sigue. Es como se busca chamba de verdad: no por puesto, por
   * a cuál te alcanza a llegar diario.
   */
  const grupos = useMemo(() => {
    if (!ubicacion || orden !== 'cerca') return null
    return porSucursal(lista.map(x => x.v), ubicacion)
  }, [lista, ubicacion, orden])

  // Agrupado por sucursal no se pagina: partir una sucursal a la mitad confunde más de lo que ayuda.
  const paginas = grupos ? 1 : Math.max(1, Math.ceil(lista.length / PORPAGINA))
  const actual = Math.min(pagina, paginas)
  const visibles = lista.slice((actual - 1) * PORPAGINA, actual * PORPAGINA)

  // Cualquier cambio deja la lista distinta, así que siempre se regresa a la primera página.
  const buscar = (texto: string) => { setBusqueda(texto); setPagina(1) }
  const filtrar = (f: Filtros) => { setFiltros(f); setPagina(1) }

  // El punto en el ícono solo aparece si eligió algo distinto a lo de siempre.
  const marcado = filtros.turno !== 'todos'
    || filtros.tipo !== 'todos'
    || lugar !== 'todos'
    || orden !== (ubicacion ? 'cerca' : 'recientes')

  // Al cambiar de página se regresa arriba: si no, caes a media lista.
  const irA = (n: number) => {
    setPagina(n)
    cuerpo.current?.scrollTo({ top: 0 })
    // En el celular la que se mueve es la página entera, no solo la lista.
    window.scrollTo({ top: 0 })
  }

  return (
    <>
      <PermisoUbicacion />
      <Encabezado
        buscador="empleos"
        acciones={(
          // En el teléfono el filtro vive arriba, junto al buscador; en la web, en su fila.
          <span className="lg:[.vista-web_&]:hidden">
            <FiltroVacantes
              filtros={filtros}
              cambiar={filtrar}
              zonas={zonas}
              turnos={turnos}
              tipos={tipos}
              conUbicacion={Boolean(ubicacion)}
              resultados={lista.length}
              marcado={marcado}
              compacto
            />
          </span>
        )}
      />
      <main ref={cuerpo} className="flex-1 overflow-y-auto px-4 py-5">
        {/* En el teléfono, buscar y filtrar ya están arriba: aquí sería dos veces. */}
        <div className="hidden items-start gap-2 lg:[.vista-web_&]:flex">
          <div className="min-w-0 flex-1">
            <Input
              size="lg"
              fullWidth
              type="search"
              inputMode="search"
              value={busqueda}
              onChange={e => buscar(e.target.value)}
              placeholder="Busca vacante o lugar"
              aria-label="Buscar empleos por vacante o lugar"
              leftIcon={<Search aria-hidden="true" />}
            />
          </div>
          <FiltroVacantes
            filtros={filtros}
            cambiar={filtrar}
            zonas={zonas}
            turnos={turnos}
            tipos={tipos}
            conUbicacion={Boolean(ubicacion)}
            resultados={lista.length}
            marcado={marcado}
          />
        </div>

        {/* Cuántos empleos hay y hasta dónde estamos buscando. */}
        <p aria-live="polite" className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-500 dark:text-slate-400">
          <span>
            <span className="font-semibold text-slate-900 dark:text-slate-100">{lista.length}</span>{' '}
            {lista.length === 1 ? 'empleo' : 'empleos'}
            {lugar !== 'todos'
              ? ` en ${lugar}`
              : ubicacion
                ? ' · de la más cerca a la más lejos'
                : ''}
          </span>

          {lugar !== 'todos' && (
            <button
              type="button"
              onClick={() => filtrar({ ...filtros, lugar: 'todos' })}
              className="cursor-pointer text-blue-600 hover:underline dark:text-blue-400"
            >
              Ver todas las zonas
            </button>
          )}
          {porCp && (
            <Link href="/mi-perfil/datos" className="flex cursor-pointer items-center gap-1 text-blue-600 hover:underline dark:text-blue-400">
              <LocateFixed className="w-4 h-4 shrink-0" aria-hidden="true" />
              Desde tu {ubicacion?.nombre} · Cambiar
            </Link>
          )}
          {ubicacion && !porCp && (
            <button
              type="button"
              onClick={rechazar}
              className="flex cursor-pointer items-center gap-1 text-blue-600 hover:underline dark:text-blue-400"
            >
              <LocateFixed className="w-4 h-4 shrink-0" aria-hidden="true" />
              Quitar mi ubicación
            </button>
          )}
          {!ubicacion && permiso === 'no' && (
            <button
              type="button"
              onClick={preguntar}
              className="flex cursor-pointer items-center gap-1 text-blue-600 hover:underline dark:text-blue-400"
            >
              <LocateFixed className="w-4 h-4 shrink-0" aria-hidden="true" />
              Usar mi ubicación
            </button>
          )}
        </p>

        {lista.length === 0 ? (
          <p className="mt-10 text-center text-base text-slate-500 dark:text-slate-400">
            No hay empleos con lo que elegiste. Quita algún filtro o busca otra cosa.
          </p>
        ) : (
          <>
            {grupos && ubicacion ? (
              // Por sucursal, de la más cerca a la más lejos, con todas sus vacantes juntas.
              <div className="mt-3 flex flex-col gap-6">
                {grupos.map(g => (
                  <section key={g.sede.id}>
                    <h2 className="flex flex-wrap items-baseline gap-x-2 text-base font-semibold text-slate-900 dark:text-slate-100">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-4 h-4 shrink-0 text-slate-400 dark:text-slate-500" aria-hidden="true" />
                        {g.sede.municipio}
                      </span>
                      <span className="text-sm font-normal text-slate-500 dark:text-slate-400">
                        {g.vacantes.length} {g.vacantes.length === 1 ? 'empleo' : 'empleos'}
                      </span>
                    </h2>
                    <div className="mt-2 flex flex-col gap-3">
                      {g.vacantes.map(v => (
                        <TarjetaVacante key={v.puesto.id} v={v} minutos={minutosDe(v.puesto.id, ubicacion)} km={kmDe(v.puesto.id, ubicacion)} aqui={postulado.get(v.puesto.id)} />
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            ) : (
              <div className="mt-3 flex flex-col gap-3">
                {visibles.map(({ v, min, km }) => (
                  <TarjetaVacante key={v.puesto.id} v={v} minutos={min} km={km} aqui={postulado.get(v.puesto.id)} />
                ))}
              </div>
            )}

            {paginas > 1 && (
              <nav aria-label="Páginas de empleos" className="mt-5 flex items-center justify-center gap-1">
                <Button
                  variant="ghost" size="sm" aria-label="Página anterior"
                  disabled={actual === 1} onClick={() => irA(actual - 1)}
                  leftIcon={<ChevronLeft aria-hidden="true" />}
                />
                {Array.from({ length: paginas }, (_, i) => i + 1).map(n => (
                  <Button
                    key={n}
                    variant={n === actual ? 'primary' : 'ghost'}
                    size="sm"
                    aria-label={`Página ${n} de ${paginas}`}
                    aria-current={n === actual ? 'page' : undefined}
                    onClick={() => irA(n)}
                  >
                    {n}
                  </Button>
                ))}
                <Button
                  variant="ghost" size="sm" aria-label="Página siguiente"
                  disabled={actual === paginas} onClick={() => irA(actual + 1)}
                  leftIcon={<ChevronRight aria-hidden="true" />}
                />
              </nav>
            )}
          </>
        )}
      </main>
    </>
  )
}

/** `useSearchParams` pide su propio límite para no tumbar el prerenderizado. */
export default function VacantesPage() {
  return (
    <Suspense fallback={<main className="flex-1 px-4 py-5" />}>
      <Vacantes />
    </Suspense>
  )
}

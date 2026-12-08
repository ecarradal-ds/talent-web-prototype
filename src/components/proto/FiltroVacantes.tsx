'use client'

import { useState } from 'react'
import { Check, SlidersHorizontal } from 'lucide-react'
import { Button, Dialog, DialogContent, DialogTitle } from '@/components/ds'
import { cn } from '@/lib/utils'

export type Orden = 'cerca' | 'recientes' | 'lugares'

export interface Filtros {
  orden: Orden
  /** 'todos' (todas las sucursales cerca) o el municipio de una sucursal. */
  lugar: string
  /** 'todos' o un turno: Mañana, Tarde, Noche, Fin de semana. */
  turno: string
  /** 'todos' o un tipo de trabajo: Reparto, Almacén, Supervisión… */
  tipo: string
}

export const FILTROS_INICIALES: Filtros = {
  orden: 'cerca', lugar: 'todos', turno: 'todos', tipo: 'todos',
}

/** Cada renglón del panel: se marca el elegido con una palomita, sin radios diminutos. */
function Opcion({ activa, onClick, children }: { activa: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={activa}
      className={cn(
        'flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 text-left text-base transition-colors',
        activa
          ? 'bg-blue-50 font-medium text-blue-700 dark:bg-blue-500/15 dark:text-blue-300'
          : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800',
      )}
    >
      <span className="min-w-0 truncate">{children}</span>
      {activa && <Check className="w-5 h-5 shrink-0" aria-hidden="true" />}
    </button>
  )
}

function Grupo({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="mt-5 first:mt-0">
      <h3 className="px-3 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {titulo}
      </h3>
      <div className="mt-1 flex flex-col">{children}</div>
    </section>
  )
}

interface Props {
  filtros: Filtros
  cambiar: (f: Filtros) => void
  /** Las sucursales que caen dentro del radio, de la más cerca a la más lejos. Fuera del
   *  radio no hay nada que ofrecer: esos empleos no se pueden pedir. */
  zonas: string[]
  turnos: string[]
  tipos: string[]
  conUbicacion: boolean
  radioKm: number
  /** Cuántos empleos quedan con lo elegido, para decirlo en el botón de cerrar. */
  resultados: number
  /** Hay algo distinto a lo de siempre: se marca el ícono con un punto. */
  marcado: boolean
  /** En la barra de arriba va sin caja, como los demás iconos de esa barra. */
  compacto?: boolean
}

/** Ícono de filtros y su panel. La lista se actualiza en cuanto eliges; no hay que «aplicar». */
export function FiltroVacantes({
  filtros, cambiar, zonas, turnos, tipos, conUbicacion, radioKm, resultados, marcado, compacto = false,
}: Props) {
  const [abierto, setAbierto] = useState(false)
  const set = (parte: Partial<Filtros>) => cambiar({ ...filtros, ...parte })

  return (
    <>
      <button
        type="button"
        onClick={() => setAbierto(true)}
        aria-label="Filtrar y ordenar los empleos"
        className={cn(
          'relative flex shrink-0 cursor-pointer items-center justify-center transition-colors',
          compacto
            ? 'h-11 w-11 rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
            : 'h-12 w-12 rounded-lg border border-slate-300 bg-white text-slate-600 hover:border-slate-400 hover:text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:text-slate-100',
        )}
      >
        <SlidersHorizontal className="w-5 h-5" aria-hidden="true" />
        {marcado && (
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-blue-500" aria-hidden="true" />
        )}
      </button>

      <Dialog open={abierto} onOpenChange={setAbierto}>
        {/* El título y el botón se quedan a la vista; lo que corre son las opciones. */}
        <DialogContent size="sm" className="flex max-h-[80vh] flex-col">
          <DialogTitle>Filtrar empleos</DialogTitle>

          <div className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1">
          <Grupo titulo="Ordenar por">
            {conUbicacion && (
              <Opcion activa={filtros.orden === 'cerca'} onClick={() => set({ orden: 'cerca' })}>
                Lo más cerca de mí
              </Opcion>
            )}
            <Opcion activa={filtros.orden === 'recientes'} onClick={() => set({ orden: 'recientes' })}>
              Lo más nuevo
            </Opcion>
            <Opcion activa={filtros.orden === 'lugares'} onClick={() => set({ orden: 'lugares' })}>
              Más lugares disponibles
            </Opcion>
          </Grupo>

          <Grupo titulo="Sucursal">
            <Opcion activa={filtros.lugar === 'todos'} onClick={() => set({ lugar: 'todos' })}>
              {conUbicacion ? `Todas las de cerca · ${radioKm} km` : 'Toda la ciudad'}
            </Opcion>
            {zonas.map(z => (
              <Opcion key={z} activa={filtros.lugar === z} onClick={() => set({ lugar: z })}>
                {z}
              </Opcion>
            ))}
          </Grupo>

          {/* Más allá del radio no hay filtro que valga: esos empleos no se enseñan. */}
          {conUbicacion && (
            <p className="mt-2 px-3 text-sm text-slate-500 dark:text-slate-400">
              Solo se muestran empleos a {radioKm} km o menos de donde vives.
            </p>
          )}

          <Grupo titulo="Turno">
            <Opcion activa={filtros.turno === 'todos'} onClick={() => set({ turno: 'todos' })}>
              Cualquier turno
            </Opcion>
            {turnos.map(x => (
              <Opcion key={x} activa={filtros.turno === x} onClick={() => set({ turno: x })}>
                {x}
              </Opcion>
            ))}
          </Grupo>

          <Grupo titulo="Tipo de trabajo">
            <Opcion activa={filtros.tipo === 'todos'} onClick={() => set({ tipo: 'todos' })}>
              Cualquier trabajo
            </Opcion>
            {tipos.map(x => (
              <Opcion key={x} activa={filtros.tipo === x} onClick={() => set({ tipo: x })}>
                {x}
              </Opcion>
            ))}
          </Grupo>
          </div>

          <div className="mt-6 flex shrink-0 flex-col gap-2">
            <Button size="lg" fullWidth onClick={() => setAbierto(false)}>
              {resultados === 0
                ? 'Nada con estos filtros'
                : `Ver ${resultados} ${resultados === 1 ? 'empleo' : 'empleos'}`}
            </Button>
            {marcado && (
              <Button variant="ghost" size="lg" fullWidth onClick={() => cambiar(FILTROS_INICIALES)}>
                Quitar filtros
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

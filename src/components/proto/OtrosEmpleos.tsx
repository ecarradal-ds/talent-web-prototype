'use client'

import Link from 'next/link'
import { MapPin } from 'lucide-react'
import { Badge, Card } from '@/components/ds'
import { useUbicacion } from '@/context/UbicacionContext'
import { sueldoDicho } from '@/data/descripciones'
import { enElRadio, kmA, minutosA, textoMinutos, vacantes } from '@/data/vacantes'

/**
 * En la computadora sobra espacio a un lado, y una vacante sola es un callejón: o te
 * interesa o te regresas. Aquí van las demás, las de cerca primero, para poder brincar de
 * una a otra sin volver a la lista. Al abrir otra, esta columna se arma de nuevo sin ella.
 *
 * Solo en la web: en el teléfono no hay dónde ponerla, y ahí para eso está la lista.
 */
export function OtrosEmpleos({ actual, cuantas = 6 }: { actual: string; cuantas?: number }) {
  const { ubicacion } = useUbicacion()

  // Lo que no está a 20 km tampoco se cuela por aquí: si no se puede pedir, no se enseña.
  const lista = enElRadio(vacantes, ubicacion)
    .filter(v => v.puesto.id !== actual)
    .map(v => ({
      v,
      km: ubicacion ? kmA(v.sede, ubicacion) : undefined,
      min: ubicacion ? minutosA(v.sede, ubicacion) : undefined,
    }))
    .sort((a, b) => (a.km ?? 0) - (b.km ?? 0))
    .slice(0, cuantas)

  if (lista.length === 0) return null

  return (
    <aside className="hidden lg:[.vista-web_&]:block">
      <div className="sticky top-5">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Otros empleos</h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Los que están abiertos, los de cerca primero.
        </p>

        <div className="mt-3 flex flex-col gap-2">
          {lista.map(({ v, km, min }) => (
            <Link key={v.puesto.id} href={`/vacantes/${v.puesto.id}`} className="cursor-pointer">
              <Card padding="sm" hoverable className="flex flex-col gap-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="min-w-0 font-semibold leading-tight text-slate-900 dark:text-slate-100">
                    {v.puesto.nombre}
                  </p>
                  {min !== undefined && (
                    <Badge
                      size="sm"
                      variant={min <= 30 ? 'success' : min <= 90 ? 'warning' : 'default'}
                      className="shrink-0 whitespace-nowrap"
                    >
                      {textoMinutos(min)}
                    </Badge>
                  )}
                </div>
                <p className="flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400">
                  <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                  {v.sede.municipio}
                  {km !== undefined && ` · ${Math.round(km)} km`}
                </p>
                {v.sueldoVisible && (
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {sueldoDicho(v)}
                  </p>
                )}
              </Card>
            </Link>
          ))}
        </div>

        <Link
          href="/vacantes"
          className="mt-3 inline-block cursor-pointer text-sm text-blue-600 hover:underline dark:text-blue-400"
        >
          Ver todos los empleos
        </Link>
      </div>
    </aside>
  )
}

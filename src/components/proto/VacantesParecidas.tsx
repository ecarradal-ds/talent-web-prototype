'use client'

import Link from 'next/link'
import { ChevronRight, MapPin } from 'lucide-react'
import { Card } from '@/components/ds'
import { useUbicacion } from '@/context/UbicacionContext'
import { tipoDe, tipoDeNombre } from '@/data/filtros'
import { sueldoDicho } from '@/data/descripciones'
import { enElRadio, kmA, vacantes } from '@/data/vacantes'
import { puestos } from '@/data/personas'

/**
 * Cuando un proceso se cierra, lo último que debería ver la persona es una puerta cerrada.
 * Se le enseñan vacantes del mismo tipo de trabajo, las más cercanas primero, y nunca las
 * que ya trae en curso.
 */
export function VacantesParecidas({
  puestoId, excluir, cuantas = 3,
}: { puestoId: string; excluir: string[]; cuantas?: number }) {
  const { ubicacion } = useUbicacion()

  const puesto = puestos.find(p => p.id === puestoId)
  const tipo = puesto ? tipoDeNombre(puesto.nombre, puesto.vertical === 'corporativo') : undefined
  const fuera = new Set([puestoId, ...excluir])

  const candidatas = enElRadio(vacantes, ubicacion).filter(v => !fuera.has(v.puesto.id))
  // Del mismo tipo de trabajo; si no hay ninguna abierta, lo que haya cerca.
  const delMismoTipo = tipo ? candidatas.filter(v => tipoDe(v) === tipo) : []
  const mismoTipo = delMismoTipo.length > 0
  const lista = (mismoTipo ? delMismoTipo : candidatas)
    .map(v => ({ v, km: ubicacion ? kmA(v.sede, ubicacion) : undefined }))
    .sort((a, b) => (a.km ?? 0) - (b.km ?? 0))
    .slice(0, cuantas)

  if (lista.length === 0) return null

  return (
    <>
      <h3 className="mt-6 text-lg font-semibold text-slate-900 dark:text-slate-100">
        Otras vacantes para ti
      </h3>
      <p className="mt-1 text-base text-slate-500 dark:text-slate-400">
        {mismoTipo
          ? 'Del mismo tipo de trabajo, cerca de ti.'
          : 'Ahora no hay de lo mismo, pero estas están abiertas cerca de ti.'}
      </p>

      <div className="mt-3 flex flex-col gap-3">
        {lista.map(({ v, km }) => (
          <Link key={v.puesto.id} href={`/vacantes/${v.puesto.id}`} className="cursor-pointer">
            <Card padding="md" hoverable className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="font-semibold leading-tight text-slate-900 dark:text-slate-100">
                  {v.puesto.nombre}
                </p>
                <p className="mt-1 flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400">
                  <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                  {v.sede.municipio}
                  {km !== undefined && ` · ${Math.round(km)} km`}
                </p>
                {v.sueldoVisible && (
                  <p className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-100">
                    {sueldoDicho(v)}
                  </p>
                )}
              </div>
              <ChevronRight className="w-6 h-6 shrink-0 text-slate-400 dark:text-slate-500" aria-hidden="true" />
            </Card>
          </Link>
        ))}
      </div>
    </>
  )
}

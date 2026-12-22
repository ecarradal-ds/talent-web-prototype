'use client'

import { useRouter } from 'next/navigation'
import { ClipboardCheck } from 'lucide-react'
import { Button, Card, Progress } from '@/components/ds'
import { archivoDe, useEntregas } from '@/lib/documentos'
import { usePerfil } from '@/lib/perfil'
import { comoVaElIngreso, cuantoFalta, datosIngreso, queFaltaParaEntrar, useIngresos } from '@/lib/ingreso'
import { documentosExtras } from '@/data/documentos'
import { rfcCompleto } from '@/lib/identidad'
import { puestos } from '@/data/personas'
import type { Proceso } from '@/data/procesos'

/**
 * La tarjeta de su proceso cuando ya quedó: cuánto le falta para entrar y por dónde seguir.
 * Lo que antes eran solo los documentos ahora es la lista completa del ingreso.
 */
export function TuPrimerDia({ c }: { c: Proceso }) {
  const router = useRouter()
  const entregas = useEntregas()
  const ingresos = useIngresos()
  const perfil = usePerfil()

  const puesto = puestos.find(p => p.id === c.puesto)
  const docs = puesto ? documentosExtras(puesto) : []
  const conRfc = docs.some(d => d.id === 'csf')
  const lista = queFaltaParaEntrar(datosIngreso(ingresos, c.id), {
    // El RFC cuenta con los documentos: va junto a la constancia fiscal (CH-14).
    listos: docs.filter(d => archivoDe(entregas, c.id, d.id)).length + (conRfc && rfcCompleto(perfil.rfc) ? 1 : 0),
    total: docs.length + (conRfc ? 1 : 0),
  }, { selfie: Boolean(perfil.selfie), correo: Boolean(perfil.correo && perfil.correoValidado) })
  const faltan = cuantoFalta(lista)
  const listos = lista.length - faltan

  return (
    <Card padding="md" className="mt-4 flex flex-col gap-3">
      <div className="flex items-start gap-3">
        <ClipboardCheck className="mt-0.5 w-5 h-5 shrink-0 text-blue-500 dark:text-blue-400" aria-hidden="true" />
        <div className="min-w-0">
          <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {comoVaElIngreso(faltan)}
          </p>
          <p className="mt-1 text-base text-slate-700 dark:text-slate-200">
            {faltan === 0
              ? 'Ya no tienes que llenar nada en la sede: lo que dejaste listo ya lo tenemos.'
              : 'Tus documentos y tus datos. Déjalo listo desde aquí; tu contrato lo prepara RH.'}
          </p>
        </div>
      </div>

      <p className="text-sm text-slate-500 dark:text-slate-400">
        <span className="font-semibold text-slate-900 dark:text-slate-100">{listos}</span> de {lista.length}
      </p>
      <Progress value={listos} max={lista.length} size="md" variant={faltan === 0 ? 'success' : 'default'} />

      <Button
        size="lg"
        fullWidth
        variant={faltan === 0 ? 'secondary' : 'primary'}
        onClick={() => router.push(`/mis-procesos/${c.id}/ingreso`)}
      >
        {faltan === 0 ? 'Ver lo que dejé listo' : listos > 0 ? 'Seguir' : 'Empezar'}
      </Button>
    </Card>
  )
}

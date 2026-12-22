'use client'

import { useRouter } from 'next/navigation'
import { CheckCircle2, FileText } from 'lucide-react'
import { Button, Card, Progress } from '@/components/ds'
import { documentosEsenciales } from '@/data/documentos'
import type { Proceso } from '@/data/procesos'
import { fecha } from '@/data/vacantes'
import { procesoWeb } from '@/lib/puente'
import { archivoDe, entregaDe, mandarDocumentos, useEntregas } from '@/lib/documentos'
import { usePerfil } from '@/lib/perfil'
import { curpCompleta } from '@/lib/identidad'

/**
 * Etapa «Verifica tu identidad» (D-37, CH-14): su CURP y la foto de su INE, nada más (el RFC va en el ingreso).
 * Si coinciden y no hay alerta, pasa sola (K-05) y el proceso ya no enseña esta tarjeta sino «Identidad verificada».
 */
export function TusDocumentos({ c }: { c: Proceso }) {
  const router = useRouter()
  const entregas = useEntregas()
  const perfil = usePerfil()
  const docs = documentosEsenciales()
  const total = docs.length + 1
  const listos = docs.filter(d => archivoDe(entregas, c.id, d.id)).length + (curpCompleta(perfil.curp) ? 1 : 0)
  const completo = listos === total
  // RH le pidió corregir sus datos: se vuelve a abrir aunque ya los haya mandado.
  const porCorregir = procesoWeb(c)?.docs?.ine === 'revisar'
  const enviado = porCorregir ? undefined : entregaDe(entregas, c.id).enviado

  return (
    <Card padding="md" className="mt-4 flex flex-col gap-3">
      <div className="flex items-start gap-3">
        {enviado
          ? <CheckCircle2 className="mt-0.5 w-5 h-5 shrink-0 text-emerald-500 dark:text-emerald-400" aria-hidden="true" />
          : <FileText className="mt-0.5 w-5 h-5 shrink-0 text-blue-500 dark:text-blue-400" aria-hidden="true" />}
        <div className="min-w-0">
          <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {enviado ? 'Ya mandaste tus datos' : porCorregir ? 'Corrige tus datos' : 'Verifica tu identidad'}
          </p>
          <p className="mt-1 text-base text-slate-700 dark:text-slate-200">
            {enviado
              // Solo se ve si no pasó sola (K-05): hay algo que RH revisa a mano.
              ? `Nos llegaron el ${fecha(enviado)}. RH los está revisando; si hay que corregir algo, te avisamos aquí.`
              : porCorregir
                ? 'RH encontró algo que no coincide en tu CURP o en la foto de tu INE. Revísalos y vuelve a mandarlos.'
                : 'Escribe tu CURP y toma foto de tu INE. Si coinciden, pasas directo a tu entrevista.'}
          </p>
        </div>
      </div>

      <div>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          <span className="font-semibold text-slate-900 dark:text-slate-100">{listos}</span> de {total} {enviado ? 'enviados' : 'listos'}
        </p>
        <Progress value={listos} max={total} size="md" variant={completo ? 'success' : 'default'} className="mt-2" />
      </div>

      {!enviado && porCorregir && (
        <Button size="lg" fullWidth onClick={() => router.push(`/mis-procesos/${c.id}/documentos`)}>Corregir mis datos</Button>
      )}
      {!enviado && !porCorregir && (
        completo
          ? <Button size="lg" fullWidth onClick={() => mandarDocumentos(c.id)}>Verificar mi identidad</Button>
          : <Button size="lg" fullWidth onClick={() => router.push(`/mis-procesos/${c.id}/documentos`)}>
              {listos ? `Completar lo que falta (${total - listos})` : 'Empezar'}
            </Button>
      )}
      {!enviado && !porCorregir && completo && (
        <Button size="lg" fullWidth variant="outline" onClick={() => router.push(`/mis-procesos/${c.id}/documentos`)}>Revisar mis datos</Button>
      )}
    </Card>
  )
}

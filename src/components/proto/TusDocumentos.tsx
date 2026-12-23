'use client'

import { useRouter } from 'next/navigation'
import { CheckCircle2, FileText } from 'lucide-react'
import { Button, Card } from '@/components/ds'
import { documentosEsenciales } from '@/data/documentos'
import type { Proceso } from '@/data/procesos'
import { fecha } from '@/data/vacantes'
import { procesoWeb } from '@/lib/puente'
import { documentoListo, entregaDe, mandarDocumentos, useEntregas } from '@/lib/documentos'

/**
 * Etapa «Verifica tu identidad» (D-37, CH-14): la foto de su INE, nada más. RH revisa que el
 * nombre coincida; cuando la aprueba, el proceso ya no enseña esta tarjeta sino «Identidad verificada».
 */
export function TusDocumentos({ c }: { c: Proceso }) {
  const router = useRouter()
  const entregas = useEntregas()
  const docs = documentosEsenciales()
  const total = docs.length
  const listos = docs.filter(d => documentoListo(entregas, c.id, d.id)).length
  const completo = listos === total
  // RH le pidió corregir sus datos: se vuelve a abrir aunque ya los haya mandado.
  const web = procesoWeb(c)
  const porCorregir = web?.docs?.ine === 'revisar'
  const enviado = porCorregir ? undefined : entregaDe(entregas, c.id).enviado

  return (
    <Card padding="md" className="mt-4 flex flex-col gap-3">
      <div className="flex items-start gap-3">
        {enviado
          ? <CheckCircle2 className="mt-0.5 w-5 h-5 shrink-0 text-emerald-500 dark:text-emerald-400" aria-hidden="true" />
          : <FileText className="mt-0.5 w-5 h-5 shrink-0 text-blue-500 dark:text-blue-400" aria-hidden="true" />}
        <div className="min-w-0">
          <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {enviado ? 'Ya mandaste tu INE' : porCorregir ? 'Manda otra foto de tu INE' : 'Verifica tu identidad'}
          </p>
          <p className="mt-1 text-base text-slate-700 dark:text-slate-200">
            {enviado
              ? `Nos llegó el ${fecha(enviado)}. RH la está revisando; si hay que corregir algo, te avisamos aquí.`
              : porCorregir
                ? `RH te pidió corregirla${web?.identidadMotivo ? `: ${web.identidadMotivo}` : ''}.`
                : 'Toma foto de tu INE. RH revisa que tu nombre coincida y sigue tu entrevista.'}
          </p>
        </div>
      </div>

      {!enviado && porCorregir && (
        <Button size="lg" fullWidth onClick={() => router.push(`/mis-procesos/${c.id}/documentos`)}>Tomar otra foto</Button>
      )}
      {!enviado && !porCorregir && (
        completo
          ? <Button size="lg" fullWidth onClick={() => mandarDocumentos(c.id)}>Mandar mi INE</Button>
          : <Button size="lg" fullWidth onClick={() => router.push(`/mis-procesos/${c.id}/documentos`)}>
              Subir mi INE
            </Button>
      )}
      {!enviado && !porCorregir && completo && (
        <Button size="lg" fullWidth variant="outline" onClick={() => router.push(`/mis-procesos/${c.id}/documentos`)}>Revisar mi INE</Button>
      )}
    </Card>
  )
}

'use client'

import { useRouter } from 'next/navigation'
import { CheckCircle2, FileText } from 'lucide-react'
import { Button, Card, Progress } from '@/components/ds'
import { documentosEsenciales } from '@/data/documentos'
import type { Proceso } from '@/data/procesos'
import { fecha } from '@/data/vacantes'
import { archivoDe, entregaDe, mandarDocumentos, useEntregas } from '@/lib/documentos'

/** Etapa «Documentos»: cuántos lleva, subirlos y mandarlos a RH. Lo que se manda se ve en la web, documento por documento. */
export function TusDocumentos({ c }: { c: Proceso }) {
  const router = useRouter()
  const entregas = useEntregas()
  const docs = documentosEsenciales()
  const listos = docs.filter(d => archivoDe(entregas, c.id, d.id)).length
  const completo = docs.length > 0 && listos === docs.length
  const enviado = entregaDe(entregas, c.id).enviado

  return (
    <Card padding="md" className="mt-4 flex flex-col gap-3">
      <div className="flex items-start gap-3">
        {enviado
          ? <CheckCircle2 className="mt-0.5 w-5 h-5 shrink-0 text-emerald-500 dark:text-emerald-400" aria-hidden="true" />
          : <FileText className="mt-0.5 w-5 h-5 shrink-0 text-blue-500 dark:text-blue-400" aria-hidden="true" />}
        <div className="min-w-0">
          <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {enviado ? 'Ya mandaste tus documentos' : 'Tus documentos'}
          </p>
          <p className="mt-1 text-base text-slate-700 dark:text-slate-200">
            {enviado
              ? `RH los recibió el ${fecha(enviado)} y los está revisando. Si algo falta, te escribimos.`
              : 'Súbelos desde aquí; RH ve cuáles ya mandaste.'}
          </p>
        </div>
      </div>

      <div>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          <span className="font-semibold text-slate-900 dark:text-slate-100">{listos}</span> de {docs.length} {enviado ? 'enviados' : 'listos'}
        </p>
        <Progress value={listos} max={Math.max(docs.length, 1)} size="md" variant={completo ? 'success' : 'default'} className="mt-2" />
      </div>

      {!enviado && (
        completo
          ? <Button size="lg" fullWidth onClick={() => mandarDocumentos(c.id)}>Enviar documentos</Button>
          : <Button size="lg" fullWidth onClick={() => router.push(`/mis-procesos/${c.id}/documentos`)}>
              {listos ? `Subir los que faltan (${docs.length - listos})` : 'Subir documentos'}
            </Button>
      )}
      {!enviado && completo && (
        <Button size="lg" fullWidth variant="outline" onClick={() => router.push(`/mis-procesos/${c.id}/documentos`)}>Revisar mis documentos</Button>
      )}
    </Card>
  )
}

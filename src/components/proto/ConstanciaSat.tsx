'use client'

import { useEffect } from 'react'
import { BadgeCheck, Loader2, ShieldCheck } from 'lucide-react'
import { guardarPerfil, usePerfil } from '@/lib/perfil'
import { PERFIL, entregaDe, useEntregas } from '@/lib/documentos'
import { SUBIDO } from '@/lib/ocr'

const hoy = () => new Date().toISOString().slice(0, 10)

/**
 * La constancia de situación fiscal, que se valida con el SAT leyendo su QR (en el prototipo, simulado). Se pide
 * hasta el ingreso (de ahí sale su RFC: no se le pide escribirlo), a quien ya se va a contratar (CH-14): así no se consulta al SAT por cada postulante.
 * En el perfil es opcional («Valida tu identidad y destaca con RH»); si ya la validó ahí, el ingreso no la vuelve a
 * pedir y sale lista.
 */
export function ConstanciaSat({ opcional = false }: { opcional?: boolean }) {
  const perfil = usePerfil()
  const entregas = useEntregas()
  const { archivos, datos } = entregaDe(entregas, PERFIL())
  // Con el archivo de verdad, el SAT la valida al leer su QR: si el RFC se escribió a mano, no queda verificada.
  const real = Boolean(archivos.csf && SUBIDO.test(archivos.csf))
  const tiene = Boolean(archivos.csf) && (!real || (datos?.csf?.archivo === archivos.csf && datos.csf.origen === 'ocr'))
  const verificado = perfil.satVerificado

  useEffect(() => {
    if (tiene && !verificado) {
      const t = setTimeout(() => guardarPerfil({ satVerificado: hoy() }), 1800)
      return () => clearTimeout(t)
    }
    if (!tiene && verificado) guardarPerfil({ satVerificado: undefined })
  }, [tiene, verificado])

  if (verificado) {
    return (
      <p role="status" className="flex items-start gap-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
        <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span><strong className="font-semibold">Identidad verificada con el SAT.</strong> {opcional ? 'Destacas con RH, y el día de tu ingreso ya no te la pedimos.' : 'Tu RFC salió de tu constancia: no tienes que escribirlo.'}</span>
      </p>
    )
  }
  if (tiene) {
    return (
      <p role="status" className="flex items-start gap-2 rounded-lg bg-slate-50 p-3 text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300">
        <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
        Leyendo el código QR de tu constancia y revisando tus datos en el SAT…
      </p>
    )
  }
  if (!opcional) return null
  return (
    <p className="flex items-start gap-2 text-sm text-slate-500 dark:text-slate-400">
      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-500 dark:text-blue-400" aria-hidden="true" />
      Opcional. Si subes tu constancia, la revisamos con el SAT y tu perfil destaca con RH. En tu ingreso ya no te la pedimos.
    </p>
  )
}

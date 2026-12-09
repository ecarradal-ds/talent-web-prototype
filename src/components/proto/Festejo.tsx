'use client'

import { useEffect, useState } from 'react'
import { PartyPopper } from 'lucide-react'

const colores = ['bg-amber-400', 'bg-blue-500', 'bg-emerald-500', 'bg-pink-500', 'bg-violet-500']
/** Cuando la persona queda contratada: confeti y felicitación, cada vez que abre ese proceso mientras está contratada. Se cierra solo a los 6 segundos. */
export function Festejo({ proceso, nombre }: { proceso: string; nombre: string }) {
  // `proceso` vuelve a disparar el festejo si cambia de uno a otro.
  const [ver, setVer] = useState(false)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setVer(true)
    const t = setTimeout(() => setVer(false), 6000)
    return () => clearTimeout(t)
  }, [proceso])

  if (!ver) return null
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden sm:[.marco-tel_&]:absolute" role="status" aria-live="polite">
      <style>{'@keyframes confeti-cae{0%{transform:translateY(-20px) rotate(0);opacity:1}100%{transform:translateY(105vh) rotate(540deg);opacity:.9}}'}</style>
      {Array.from({ length: 40 }, (_, i) => (
        <span
          key={i} aria-hidden="true"
          className={`absolute top-0 h-3 w-2 rounded-sm ${colores[i % colores.length]}`}
          style={{ left: `${(i * 89) % 100}%`, animation: `confeti-cae ${2.4 + (i % 5) * 0.35}s ease-in ${(i % 7) * 0.12}s forwards` }}
        />
      ))}
      <div className="pointer-events-auto mx-4 mt-8 flex items-center gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 px-5 py-4 shadow-lg dark:border-emerald-500/40 dark:bg-emerald-950">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-amber-400 text-slate-900"><PartyPopper className="h-6 w-6" aria-hidden="true" /></span>
        <div>
          <p className="text-lg font-bold text-emerald-800 dark:text-emerald-200">¡Felicidades, {nombre.split(' ')[0]}!</p>
          <p className="text-base text-emerald-700 dark:text-emerald-300">Ya eres parte de Daystore.</p>
        </div>
      </div>
    </div>
  )
}

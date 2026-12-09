'use client'

import { useEffect, useState } from 'react'
import { iniciarSincronia } from '@/lib/sincronia'
import { esCompartida } from '@/lib/claves'
import { PuenteWeb } from './PuenteWeb'

/** Antes de pintar Chamba baja de la base lo último (Mongo, por `/api/estado`); luego lo mantiene al día. */
export function Sincronia({ children }: { children: React.ReactNode }) {
  const [lista, setLista] = useState(false)
  useEffect(() => { iniciarSincronia(esCompartida).then(() => setLista(true)) }, [])
  if (!lista) return <div className="flex h-dvh items-center justify-center bg-slate-50 text-2xl font-black text-slate-900 dark:bg-slate-900 dark:text-white">Chamba</div>
  return <>{children}<PuenteWeb /></>
}

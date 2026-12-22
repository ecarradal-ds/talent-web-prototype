'use client'

import { AbrirEnMisProcesos } from '@/components/proto/AbrirEnMisProcesos'
import { BarraInferior, BarraLateral } from '@/components/proto/BarraInferior'

/**
 * El marco de Chamba. Es responsivo, sin selector de vista:
 *
 * - **Pantalla grande (`lg` para arriba)**: web. El menú va a un lado, que es donde se busca en
 *   una web, y el contenido se queda centrado en una columna con más aire.
 * - **Celular y pantallas chicas**: el menú va abajo, en pestañas al alcance del pulgar.
 *
 * La clase `vista-web` la usan las pantallas (`lg:[.vista-web_&]:…`) para lo que solo va en web.
 */
export function MarcoChamba({ children }: { children: React.ReactNode }) {
  return (
    <div className="vista-web flex min-h-0 flex-1 overflow-hidden">
      <AbrirEnMisProcesos />
      <BarraLateral />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-white lg:bg-slate-50 dark:bg-slate-900 lg:dark:bg-slate-950">
        <div className="flex min-h-0 flex-1 flex-col lg:[&_main]:mx-auto lg:[&_main]:w-full lg:[&_main]:max-w-4xl lg:[&_main]:px-8 lg:[&_main]:py-8">
          {children}
        </div>
        <BarraInferior />
      </div>
    </div>
  )
}

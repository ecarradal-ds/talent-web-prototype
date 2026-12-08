'use client'

import { BarraInferior, BarraLateral } from '@/components/proto/BarraInferior'
import { CambiarUsuario } from '@/components/proto/CambiarUsuario'
import { enTelefono, useVista } from '@/lib/vista'

/**
 * El marco de Chamba, en sus tres vistas. Es la misma app y el mismo design system: lo que
 * cambia es dónde cae el menú y cuánto aire tiene alrededor.
 *
 * - **Web**: de `lg` para arriba el menú se va a un lado, que es donde se busca en una web, y
 *   el contenido se queda en una columna angosta.
 * - **Celular con menú de lado**: se abre con el botón de barras del encabezado.
 * - **Celular con menú abajo**: las pestañas de siempre, al alcance del pulgar.
 *
 * Las dos del teléfono están para poder compararlas en una demo. En una computadora se
 * dibujan dentro de un marco de teléfono; en un teléfono de verdad el marco no se dibuja.
 */
export function MarcoChamba({ children }: { children: React.ReactNode }) {
  const vista = useVista()

  if (enTelefono(vista)) {
    return (
      <>
      <CambiarUsuario />
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto bg-white dark:bg-slate-900 sm:items-center sm:justify-center sm:bg-slate-100 sm:py-8 dark:sm:bg-slate-950">
        <div className="marco-tel relative flex min-h-0 flex-1 flex-col bg-white dark:bg-slate-900 sm:mx-auto sm:h-[860px] sm:max-h-full sm:w-full sm:max-w-[26rem] sm:flex-none sm:overflow-hidden sm:rounded-[2.5rem] sm:border-8 sm:border-slate-800 sm:shadow-xl dark:sm:border-slate-700">
          {children}
          {/* El menú de abajo solo en su vista; en la otra vive de lado, a un toque. */}
          {vista === 'inferior' && <BarraInferior siempre />}
        </div>
      </div>
      </>
    )
  }

  // El contenido está escrito para una columna; en la web se queda centrado y con más aire,
  // sin reescribir cada pantalla: `main` es el mismo en todas.
  return (
    <div className="vista-web flex min-h-0 flex-1 overflow-hidden">
      <BarraLateral />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-white lg:bg-slate-50 dark:bg-slate-900 lg:dark:bg-slate-950">
        <CambiarUsuario />

        <div className="flex min-h-0 flex-1 flex-col lg:[&_main]:mx-auto lg:[&_main]:w-full lg:[&_main]:max-w-4xl lg:[&_main]:px-8 lg:[&_main]:py-8">
          {children}
        </div>
      </div>
    </div>
  )
}

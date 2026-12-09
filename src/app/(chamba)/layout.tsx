import { MarcoChamba } from '@/components/proto/MarcoChamba'

/**
 * El marco de Chamba. Es de alto fijo, como una app: lo que corre es el contenido, no la
 * ventana, para que lo pegado —el título de arriba, la acción de abajo— se quede donde debe.
 *
 * Lo demás vive en `MarcoChamba`: web en pantalla grande y menú abajo en el celular.
 */
export default function ChambaLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-white dark:bg-slate-900 lg:bg-slate-100 lg:dark:bg-slate-950">
      <MarcoChamba>{children}</MarcoChamba>
    </div>
  )
}

'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { X } from 'lucide-react'
import { Button, Logo } from '@/components/ds'
import { useTabs } from '@/components/proto/BarraInferior'
import { UsuarioLateral } from '@/components/proto/UsuarioLateral'
import { cn } from '@/lib/utils'

/**
 * El menú del teléfono, de lado y a un toque, con los mismos destinos y las mismas palabras
 * que el de la computadora: así la app se usa igual en los dos lados.
 *
 * Se abre desde el botón de barras del encabezado y se cierra al elegir, al tocar afuera o
 * con la X, que son las tres formas en que la gente intenta cerrarlo.
 */
export function MenuLateral({ abierto, cerrar }: { abierto: boolean; cerrar: () => void }) {
  const pathname = usePathname()
  const tabs = useTabs()
  if (!abierto) return null

  return (
    // Dentro del marco de teléfono se queda adentro, como en un teléfono de verdad; en una
    // pantalla de verdad cubre todo.
    <div className="fixed inset-0 z-50 sm:[.marco-tel_&]:absolute lg:[.vista-web_&]:hidden">
      <button
        type="button"
        aria-label="Cerrar el menú"
        onClick={cerrar}
        className="absolute inset-0 cursor-pointer bg-slate-900/40"
      />

      <nav className="absolute inset-y-0 left-0 flex w-72 max-w-[85%] flex-col border-r border-slate-200 bg-white px-4 pb-[env(safe-area-inset-bottom)] pt-[max(0.75rem,env(safe-area-inset-top))] shadow-xl dark:border-slate-700 dark:bg-slate-900">
        <div className="mb-6 flex items-center justify-between gap-2 px-2 py-2">
          <Logo variant="horizontal" size="sm" theme="auto" />
          <Button variant="ghost" size="sm" aria-label="Cerrar el menú" onClick={cerrar} leftIcon={<X aria-hidden="true" />} />
        </div>

        <ul className="flex flex-col gap-1">
          {tabs.map(({ href, label, Icon }) => {
            const activo = pathname === href || pathname.startsWith(`${href}/`)
            return (
              <li key={href}>
                <Link
                  href={href}
                  onClick={cerrar}
                  aria-current={activo ? 'page' : undefined}
                  className={cn(
                    'flex min-h-12 cursor-pointer items-center gap-3 rounded-xl px-4 text-base font-medium transition-colors',
                    activo
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100',
                  )}
                >
                  <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                  {label}
                </Link>
              </li>
            )
          })}
        </ul>

        {/* Quién está usando la app; aquí no abre menú, lleva a su perfil. */}
        <UsuarioLateral alPerfil cerrar={cerrar} />
      </nav>
    </div>
  )
}

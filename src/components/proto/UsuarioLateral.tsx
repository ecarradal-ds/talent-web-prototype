'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ChevronRight, ChevronsUpDown, LogIn, LogOut, Moon, Sun, User, Users } from 'lucide-react'
import { Avatar, Button } from '@/components/ds'
import { useUsuario } from '@/context/UsuarioContext'
import { useTheme } from '@/context/ThemeContext'
import { formatoTelefono } from '@/data/usuario'
import { cn } from '@/lib/utils'

/**
 * Quién está usando la app, al pie del menú de un lado, como en las consolas de Daystore:
 * su nombre y su celular, y al tocarlo lo que es de ella y no un destino —su perfil, el
 * tema, salir—. Así el menú de arriba se queda solo con los lugares a dónde ir.
 */
export function UsuarioLateral({
  iconos = false, alPerfil = false, cerrar,
}: {
  iconos?: boolean
  /** En el teléfono no abre menú: lleva derecho a su perfil, que es lo que va a buscar. */
  alPerfil?: boolean
  /** Para cerrar el menú del teléfono al salir de él. */
  cerrar?: () => void
}) {
  const { sesion, salir } = useUsuario()
  const { theme, toggleTheme } = useTheme()
  const router = useRouter()
  const [abierto, setAbierto] = useState(false)

  const renglon = 'flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-xl px-3 text-base text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100'

  if (!sesion) {
    return (
      <div className="mt-auto border-t border-slate-200 pt-3 dark:border-slate-700">
        <Button
          variant="ghost"
          size={iconos ? 'sm' : 'md'}
          fullWidth={!iconos}
          className={iconos ? undefined : 'justify-start'}
          aria-label="Entrar con tu celular"
          leftIcon={<LogIn aria-hidden="true" />}
          onClick={() => { cerrar?.(); router.push('/entrar') }}
        >
          {iconos ? undefined : 'Entrar'}
        </Button>
      </div>
    )
  }

  const quienEs = (
    <>
      <Avatar fallback={sesion.nombre} size="sm" />
      {!iconos && (
        <span className="min-w-0 flex-1 text-left">
          <span className="block truncate text-sm font-medium text-slate-900 dark:text-slate-100">
            {sesion.nombre}
          </span>
          <span className="block truncate text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {formatoTelefono(sesion.telefono)}
          </span>
        </span>
      )}
    </>
  )

  const caja = cn(
    'flex w-full cursor-pointer items-center gap-3 rounded-xl py-2 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800',
    iconos ? 'justify-center px-0' : 'px-2',
  )

  if (alPerfil) {
    return (
      <div className="mt-auto border-t border-slate-200 pt-3 dark:border-slate-700">
        <Link href="/mi-perfil" onClick={cerrar} className={caja}>
          {quienEs}
          <ChevronRight className="w-5 h-5 shrink-0 text-slate-400 dark:text-slate-500" aria-hidden="true" />
        </Link>
      </div>
    )
  }

  return (
    <div className="relative mt-auto border-t border-slate-200 pt-3 dark:border-slate-700">
      {/* El menú sale hacia arriba: abajo ya no hay lugar. */}
      {abierto && (
        <>
          <button
            type="button"
            aria-label="Cerrar el menú"
            onClick={() => setAbierto(false)}
            className="fixed inset-0 z-40 cursor-default"
          />
          <div className="absolute bottom-full left-0 z-50 mb-2 w-60 rounded-xl border border-slate-200 bg-white p-1 shadow-lg dark:border-slate-700 dark:bg-slate-900">
            <div className="px-3 py-2">
              <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                {sesion.nombre}
              </p>
              <p className="truncate text-xs tabular-nums text-slate-500 dark:text-slate-400">
                {formatoTelefono(sesion.telefono)}
              </p>
            </div>

            <Link href="/mi-perfil" onClick={() => setAbierto(false)} className={renglon}>
              <User className="w-5 h-5 shrink-0" aria-hidden="true" /> Mi perfil
            </Link>

            <button type="button" onClick={toggleTheme} className={renglon}>
              {theme === 'dark'
                ? <Sun className="w-5 h-5 shrink-0" aria-hidden="true" />
                : <Moon className="w-5 h-5 shrink-0" aria-hidden="true" />}
              {theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
            </button>

            <div className="my-1 border-t border-slate-200 dark:border-slate-700" />

            <button
              type="button"
              onClick={() => { setAbierto(false); salir(); router.push('/entrar') }}
              className={renglon}
            >
              <Users className="w-5 h-5 shrink-0" aria-hidden="true" /> Cambiar de persona
            </button>

            <button
              type="button"
              onClick={() => { setAbierto(false); salir(); router.push('/vacantes') }}
              className={renglon}
            >
              <LogOut className="w-5 h-5 shrink-0" aria-hidden="true" /> Salir
            </button>
          </div>
        </>
      )}

      <button
        type="button"
        aria-expanded={abierto}
        aria-label={iconos ? 'Tu cuenta' : undefined}
        onClick={() => setAbierto(a => !a)}
        className={caja}
      >
        {quienEs}
        {!iconos && (
          <ChevronsUpDown className="w-4 h-4 shrink-0 text-slate-400 dark:text-slate-500" aria-hidden="true" />
        )}
      </button>
    </div>
  )
}

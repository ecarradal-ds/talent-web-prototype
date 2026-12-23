'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Briefcase, CircleQuestionMark, ClipboardList, IdCard, LogIn, User } from 'lucide-react'
import { Menu } from 'lucide-react'
import { Button, Logo, Tooltip } from '@/components/ds'
import { alternarMenu, useMenuEnIconos } from '@/lib/vista'
import { UsuarioLateral } from '@/components/proto/UsuarioLateral'
import { cn } from '@/lib/utils'
import { useUsuario } from '@/context/UsuarioContext'
import { useMiTrabajo } from '@/lib/miTrabajo'

/**
 * El menú de Chamba, según quién esté usando la app. Quien llega sin cuenta ve las vacantes
 * y la puerta para entrar: sin eso, si no se postula primero, no tendría por dónde.
 */
const conCuenta = [
  { href: '/vacantes', label: 'Vacantes', Icon: Briefcase },
  { href: '/mis-procesos', label: 'Mis procesos', Icon: ClipboardList },
  { href: '/mi-perfil', label: 'Mi perfil', Icon: User },
  // La ayuda está en el menú, con su palabra: quien no es de apps no busca un signo de
  // interrogación en una esquina.
  { href: '/ayuda', label: 'Ayuda', Icon: CircleQuestionMark },
]

/** Solo para quien ya trabaja en Daystore, y va primero: es lo suyo; buscar otra vacante es lo de menos. */
const miTrabajo = { href: '/mi-trabajo', label: 'Mi trabajo', Icon: IdCard }

const sinCuenta = [
  { href: '/vacantes', label: 'Vacantes', Icon: Briefcase },
  { href: '/entrar', label: 'Entrar', Icon: LogIn },
  { href: '/ayuda', label: 'Ayuda', Icon: CircleQuestionMark },
]

/**
 * Los mismos destinos, decididos en un solo lugar para que los dos menús no se separen.
 *
 * Su perfil y entrar no van en la lista: los dos son de quién eres, y para eso está la
 * cuenta al pie del menú.
 */
export function useTabs(donde: 'lado' | 'abajo') {
  const { sesion, listo } = useUsuario()
  // Mientras no hidrata se enseña lo mismo que pintó el servidor, para no mover el piso.
  const trabajo = useMiTrabajo()
  const destinos = !listo || !sesion ? sinCuenta : trabajo ? [miTrabajo, ...conCuenta] : conCuenta
  // Con el menú abajo no hay pie donde poner la cuenta, así que ahí sí van en la lista.
  if (donde === 'abajo') return destinos
  return destinos.filter(t => t.href !== '/mi-perfil' && t.href !== '/entrar')
}

const esActivo = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(`${href}/`)

/** Cómo se llama la sección en la que está, para el encabezado de la web. */
export const seccionDe = (pathname: string) =>
  [miTrabajo, ...conCuenta, ...sinCuenta].find(t => esActivo(pathname, t.href))?.label

/**
 * En la computadora el menú no va abajo: va a un lado, que es donde se busca en una web. Es
 * el mismo menú, con las mismas palabras; lo que cambia es dónde cae el ojo.
 */
export function BarraLateral() {
  const pathname = usePathname()
  const iconos = useMenuEnIconos()
  const tabs = useTabs('lado')

  return (
    <nav className={cn(
      'hidden shrink-0 flex-col border-r border-slate-200 bg-white py-5 lg:flex dark:border-slate-700 dark:bg-slate-900',
      iconos ? 'w-20 px-3' : 'w-64 px-4',
    )}>
      {/* El logo y el botón de encoger, en la esquina, como en cualquier app de escritorio. */}
      <div className={cn('mb-6 flex items-center', iconos ? 'flex-col gap-3' : 'justify-between gap-2 px-2')}>
        <Logo variant={iconos ? 'isologo' : 'horizontal'} size={iconos ? 'xs' : 'sm'} theme="auto" />
        <Button
          variant="ghost"
          size="sm"
          onClick={alternarMenu}
          aria-label={iconos ? 'Enseñar los nombres del menú' : 'Dejar el menú en iconos'}
          leftIcon={<Menu aria-hidden="true" />}
        />
      </div>

      <ul className="flex flex-col gap-1">
        {tabs.map(({ href, label, Icon }) => {
          const activo = esActivo(pathname, href)
          const enlace = (
            <Link
              href={href}
              aria-current={activo ? 'page' : undefined}
              aria-label={iconos ? label : undefined}
              className={cn(
                'flex min-h-12 cursor-pointer items-center rounded-xl text-base font-medium transition-colors',
                iconos ? 'w-12 justify-center' : 'gap-3 px-4',
                activo
                  ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100',
              )}
            >
              <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
              {!iconos && label}
            </Link>
          )

          // En iconos, la palabra no se pierde: sale al pasar el ratón.
          return (
            <li key={href} className={cn(iconos && 'flex justify-center')}>
              {iconos ? <Tooltip content={label} side="right">{enlace}</Tooltip> : enlace}
            </li>
          )
        })}
      </ul>

      {/* Hasta abajo, quién la está usando: su perfil, el tema y salir. */}
      <UsuarioLateral iconos={iconos} />
    </nav>
  )
}

/**
 * Navegación principal del celular: siempre visible, al alcance del pulgar. De `lg` para
 * arriba se esconde, porque ahí el menú ya está a un lado.
 */
export function BarraInferior() {
  const pathname = usePathname()
  const tabs = useTabs('abajo')

  return (
    <nav data-pie className={cn('sticky bottom-0 z-10 flex shrink-0 border-t border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 backdrop-blur pb-[env(safe-area-inset-bottom)] lg:hidden')}>
      {tabs.map(({ href, label, Icon }) => {
        const activo = esActivo(pathname, href)
        return (
          <Link
            key={href}
            href={href}
            aria-current={activo ? 'page' : undefined}
            className={cn(
              'flex min-h-16 min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-1 whitespace-nowrap font-medium transition-colors',
              // Con Mi trabajo son cinco: un punto menos para que «Mis procesos» quepa en un renglón.
              tabs.length > 4 ? 'text-[11px]' : 'text-xs',
              activo ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100',
            )}
          >
            <Icon className="w-6 h-6" aria-hidden="true" />
            {label}
          </Link>
        )
      })}
    </nav>
  )
}

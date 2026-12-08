'use client'

import { Suspense, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, Menu, Moon, Search, Sun } from 'lucide-react'
import { Button, Input, Logo } from '@/components/ds'
import { useTheme } from '@/context/ThemeContext'
import { MenuLateral } from '@/components/proto/MenuLateral'
import { useVista } from '@/lib/vista'
import { cn } from '@/lib/utils'

/** Qué se busca desde la barra de arriba, o nada si en esa pantalla no se busca. */
export type Buscable = 'empleos' | 'procesos' | false

/**
 * El buscador de arriba. Va aparte y dentro de su propio `Suspense` porque lee la URL, y eso
 * obliga a tener un límite para el prerenderizado; así el encabezado sigue siendo estático.
 */
function Buscador({ donde }: { donde: Buscable }) {
  const parametros = useSearchParams()
  const router = useRouter()
  const [texto, setTexto] = useState(parametros.get('buscar') ?? '')
  const a = donde === 'procesos' ? '/mis-procesos' : '/vacantes'

  const buscar = (e: React.FormEvent) => {
    e.preventDefault()
    router.push(texto.trim() ? `${a}?buscar=${encodeURIComponent(texto.trim())}` : a)
  }

  return (
    <form onSubmit={buscar} className="min-w-0 flex-1 lg:[.vista-web_&]:hidden">
      <Input
        size="md"
        fullWidth
        type="search"
        inputMode="search"
        value={texto}
        onChange={e => setTexto(e.target.value)}
        placeholder={donde === 'procesos' ? 'Busca un proceso' : 'Busca un empleo'}
        aria-label={donde === 'procesos'
          ? 'Buscar entre tus procesos por puesto o lugar'
          : 'Buscar empleos por puesto o lugar'}
        leftIcon={<Search aria-hidden="true" />}
      />
    </form>
  )
}

/**
 * Barra de arriba de cada pantalla.
 *
 * En el teléfono trae lo que se usa a diario: el menú de lado, el buscador de empleos y el
 * cambio de tema. En las pantallas de adentro el menú se cambia por la flecha de regreso,
 * porque ahí lo que toca es volver.
 *
 * En la web no lleva ni menú ni buscador: el menú ya está de un lado y la búsqueda vive en
 * Vacantes, que es donde hay filtros y resultados.
 */
export function Encabezado({
  titulo, volver, acciones, buscador = false, soloEnTelefono = false,
}: {
  titulo?: string
  volver?: string
  acciones?: React.ReactNode
  /** Qué se busca aquí. Por omisión no se busca: solo donde hay una lista que filtrar. */
  buscador?: Buscable
  /** La pantalla ya lleva la flecha en su propio título: esta barra sobra. */
  soloEnTelefono?: boolean
}) {
  const { theme, toggleTheme } = useTheme()
  const [menu, setMenu] = useState(false)
  // Con el menú abajo no hay cajón que abrir: ahí la esquina la ocupa el logo.
  const conCajon = useVista() !== 'inferior'

  return (
    <>
      {/*
        En la web esta barra no hace falta: el menú está de un lado y el título ya está en la
        pantalla. En las de adentro se queda solo la flecha, pegada al contenido y sin caja.
      */}
      <header className={cn(
        'sticky top-0 z-10 flex shrink-0 items-center gap-2 border-b border-slate-200 bg-white px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] dark:border-slate-700 dark:bg-slate-900',
        soloEnTelefono && 'hidden',
        volver && !soloEnTelefono
          ? 'lg:[.vista-web_&]:border-0 lg:[.vista-web_&]:bg-slate-50 lg:[.vista-web_&]:px-[max(2rem,calc((100%-64rem)/2))] lg:[.vista-web_&]:pb-3 lg:[.vista-web_&]:pt-6 dark:lg:[.vista-web_&]:bg-slate-950'
          : 'lg:[.vista-web_&]:hidden',
      )}>
        {volver ? (
          <Link
            href={volver}
            aria-label="Regresar"
            className="-ml-2 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <ArrowLeft className="w-6 h-6" aria-hidden="true" />
          </Link>
        ) : (
          conCajon ? (
            /* El menú del teléfono; en la web ya está de un lado y aquí estorbaría. */
            <button
              type="button"
              aria-label="Abrir el menú"
              aria-expanded={menu}
              onClick={() => setMenu(true)}
              className="-ml-2 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:[.vista-web_&]:hidden dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <Menu className="w-6 h-6" aria-hidden="true" />
            </button>
          ) : (
            <Logo variant="horizontal" size="xs" theme="auto" className="shrink-0" />
          )
        )}

        {/* Buscar empleos, a la mano desde donde esté. En la web vive dentro de Vacantes. */}
        {!volver && buscador && (
          <Suspense fallback={<span className="min-w-0 flex-1" />}>
            <Buscador donde={buscador} />
          </Suspense>
        )}

        {/* Sin buscador, el tema se va igual al extremo: su lugar no cambia de pantalla a pantalla. */}
        {!volver && !buscador && <span className="min-w-0 flex-1" />}

        {/* Junto a la flecha, el nombre de donde está: pegados arriba mientras se recorre. */}
        <h1 className={cn(
          'min-w-0 flex-1 truncate font-semibold text-slate-900 dark:text-slate-100',
          volver || 'hidden',
        )}>
          {titulo}
        </h1>

        {/* Lo de la pantalla va antes del tema, que es lo mismo en todas. */}
        {acciones}

        {/* En la web el tema vive en el menú de un lado, junto a lo demás que no es de aquí. */}
        <span className="lg:[.vista-web_&]:hidden">
          <Button
            variant="ghost" size="sm" onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
            leftIcon={theme === 'dark' ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
          />
        </span>
      </header>

      {conCajon && <MenuLateral abierto={menu} cerrar={() => setMenu(false)} />}
    </>
  )
}

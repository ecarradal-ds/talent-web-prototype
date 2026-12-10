'use client'

import { useEffect, useRef, useSyncExternalStore } from 'react'
import { usePathname } from 'next/navigation'
import { MessageSquarePlus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ligaRetro } from './retro'

const sinSuscripcion = () => () => {}

const ANCHO = 520
/** Aire entre el botón y lo que tiene abajo (las pestañas o la barra de acción). */
const AIRE = 12

/**
 * Botón flotante «Feedback» para la prueba con RH (copiado del de People): abre el formulario de
 * retro en una ventana a un lado, con la pantalla y la liga ya escritas. No va en un iframe porque
 * el formulario pide iniciar sesión con Google, y dentro de un iframe Google no lo deja.
 *
 * Verde lima y abajo a la derecha, igual que en People, para que se note que es del prototipo.
 * - **Web (`lg`)**: esquina inferior derecha.
 * - **Celular**: a la derecha, siempre arriba de lo que esté pegado abajo (las pestañas y la barra
 *   de acción de la pantalla, marcadas con `data-pie`).
 *
 * No aparece dentro de un iframe (Chamba dentro del modal de RH) para no duplicarse.
 */
export function BotonRetro() {
  const ruta = usePathname()
  const boton = useRef<HTMLButtonElement>(null)
  const enIframe = useSyncExternalStore(sinSuscripcion, () => window.self !== window.top, () => true)

  // En el celular se acomoda arriba de lo que esté pegado abajo. Se escribe directo en el estilo
  // del botón: cambia al recorrer, al cambiar de pantalla y cuando aparece o se va una barra.
  useEffect(() => {
    const el = boton.current
    if (!el) return
    const web = window.matchMedia('(min-width: 1024px)')
    let cuadro = 0
    const acomodar = () => {
      cancelAnimationFrame(cuadro)
      cuadro = requestAnimationFrame(() => {
        if (web.matches) { el.style.bottom = ''; return }
        // De abajo hacia arriba: las pestañas, y encima la barra de acción que se pega a ellas.
        const tope = [...document.querySelectorAll<HTMLElement>('[data-pie]')]
          .map(p => p.getBoundingClientRect())
          .filter(r => r.height > 0)
          .sort((x, y) => y.bottom - x.bottom)
          .reduce((t, r) => (r.bottom >= t - 4 ? Math.min(t, r.top) : t), window.innerHeight)
        // Con una ventana abierta, más arriba: su botón principal va al pie.
        const minimo = document.querySelector('[role=dialog]') ? 96 : 0
        el.style.bottom = `${Math.max(minimo, Math.round(window.innerHeight - tope + AIRE))}px`
      })
    }
    acomodar()
    const cambios = new MutationObserver(acomodar)
    cambios.observe(document.body, { childList: true, subtree: true })
    window.addEventListener('resize', acomodar)
    web.addEventListener('change', acomodar)
    return () => {
      cancelAnimationFrame(cuadro)
      cambios.disconnect()
      window.removeEventListener('resize', acomodar)
      web.removeEventListener('change', acomodar)
    }
  }, [ruta, enIframe])

  if (enIframe) return null

  const abrir = () => {
    const url = ligaRetro({ ruta, liga: window.location.href })
    const alto = Math.min(900, window.screen.availHeight - 80)
    const izquierda = Math.max(0, window.screen.availWidth - ANCHO - 20)
    const ventana = window.open(url, 'retro-chamba', `popup,width=${ANCHO},height=${alto},left=${izquierda},top=40`)
    if (ventana) ventana.focus()
    else window.open(url, '_blank', 'noopener') // el navegador bloqueó la ventana: abre una pestaña
  }

  return (
    <button
      ref={boton}
      type="button"
      onClick={abrir}
      aria-label="Feedback de esta pantalla"
      title="Cuéntanos qué viste en esta pantalla. Puedes subir una captura."
      className={cn(
        // Verde lima a propósito: es del prototipo, no de la app, y tiene que notarse.
        'fixed bottom-20 right-3 z-[110] flex cursor-pointer items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-bold shadow-lg transition-colors',
        'lg:bottom-4 lg:right-4 lg:[body:has([role=dialog])_&]:bottom-24',
        'bg-lime-400 text-slate-900 ring-2 ring-slate-900/15 hover:bg-lime-300 dark:bg-lime-400 dark:text-slate-900 dark:ring-white/20 dark:hover:bg-lime-300',
        'focus:outline-none focus-visible:ring-4 focus-visible:ring-lime-600',
      )}
    >
      <MessageSquarePlus className="h-5 w-5" aria-hidden="true" />
      Feedback
    </button>
  )
}

'use client'

import { usePathname, useRouter } from 'next/navigation'
import { LogIn } from 'lucide-react'
import { Button } from '@/components/ds'
import { useUsuario } from '@/context/UsuarioContext'

/**
 * Lo que es de quien ya entró. Si llega alguien sin sesión, en vez de un error ve la
 * invitación a entrar con su celular, y al terminar lo regresamos a donde estaba.
 */
export function SoloConCuenta({ children }: { children: React.ReactNode }) {
  const { sesion, listo } = useUsuario()
  const pathname = usePathname()
  const router = useRouter()

  // Mientras no hidrata no se enseña nada: si ya entró, vería un parpadeo de «sin cuenta».
  if (!listo) return <main className="flex-1 px-4 py-5" />

  if (sesion) return <>{children}</>

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-10 text-center">
      <LogIn className="w-12 h-12 text-slate-300 dark:text-slate-600" aria-hidden="true" />
      <p className="text-base text-slate-600 dark:text-slate-300">
        Entra con tu celular para ver tus procesos y tus datos.
      </p>
      <Button
        size="lg"
        fullWidth
        onClick={() => router.push(`/entrar?volver=${encodeURIComponent(pathname)}`)}
      >
        Entrar
      </Button>
      <Button variant="ghost" size="md" onClick={() => router.push('/vacantes')}>
        Ver vacantes
      </Button>
    </main>
  )
}

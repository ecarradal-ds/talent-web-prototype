'use client'

import { useRef, useState, useSyncExternalStore } from 'react'
import { Square, Volume2 } from 'lucide-react'
import { Button } from '@/components/ds'

/**
 * Leer algo en voz alta, para quien se le dificulta leer. Usa la voz que el propio teléfono
 * trae, así que no pide permisos ni descarga nada. Sirve para la vacante y para la oferta,
 * que son las dos pantallas donde se decide algo.
 */
const hayVoz = () => typeof window !== 'undefined' && 'speechSynthesis' in window

export function Escuchar({
  texto, etiqueta, soloIcono = false, className,
}: { texto: string; etiqueta: string; soloIcono?: boolean; className?: string }) {
  const [hablando, setHablando] = useState(false)
  const dicho = useRef<SpeechSynthesisUtterance | null>(null)

  // En el servidor no hay voz; se decide ya en el cliente para no pintar un botón que no sirve.
  const disponible = useSyncExternalStore(() => () => {}, hayVoz, () => false)
  if (!disponible) return null

  const parar = () => {
    window.speechSynthesis.cancel()
    setHablando(false)
  }

  const empezar = () => {
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(texto)
    u.lang = 'es-MX'
    // Un poco más lento que lo normal: se entiende mejor en la calle.
    u.rate = 0.95
    u.onend = () => setHablando(false)
    u.onerror = () => setHablando(false)
    dicho.current = u
    window.speechSynthesis.speak(u)
    setHablando(true)
  }

  // Junto a un título, donde ya se entiende qué se va a oír, basta la bocina.
  if (soloIcono) {
    return (
      <Button
        variant="ghost"
        size="sm"
        className={className}
        aria-label={hablando ? 'Parar' : etiqueta}
        leftIcon={hablando ? <Square aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
        onClick={hablando ? parar : empezar}
      />
    )
  }

  return (
    <Button
      variant="outline"
      size="lg"
      fullWidth
      className={className ?? 'mt-4'}
      leftIcon={hablando ? <Square aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
      onClick={hablando ? parar : empezar}
    >
      {hablando ? 'Parar' : etiqueta}
    </Button>
  )
}

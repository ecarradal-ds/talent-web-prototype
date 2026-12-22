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

/**
 * El teléfono lee «$» como dólares: el dinero se dice con palabras. En un rango la moneda va una sola vez
 * («de 9000 a 12000 pesos mexicanos»), y sin comas, que algunas voces leen como pausa.
 */
export const paraVoz = (texto: string) => texto
  .replace(/\$\s?([\d,]+)(?:\.00)?(\s+(?:a|–|-)\s+)\$\s?([\d,]+)(?:\.00)?/g, (_, de: string, _sep: string, hasta: string) => `${de.replace(/,/g, '')} a ${hasta.replace(/,/g, '')} pesos mexicanos`)
  .replace(/\$\s?([\d,]+)(?:\.00)?/g, (_, n: string) => `${n.replace(/,/g, '')} pesos mexicanos`)

/** La voz de México si el teléfono la trae; si no, cualquiera en español. */
const vozMexicana = () => {
  const voces = window.speechSynthesis.getVoices()
  const es = (v: SpeechSynthesisVoice) => v.lang.replace('_', '-').toLowerCase()
  return voces.find(v => es(v) === 'es-mx') ?? voces.find(v => es(v).startsWith('es'))
}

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
    const u = new SpeechSynthesisUtterance(paraVoz(texto))
    u.lang = 'es-MX'
    const voz = vozMexicana()
    if (voz) u.voice = voz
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

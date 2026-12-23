import { RefreshCw } from 'lucide-react'
import { Alert, Textarea } from '@/components/ds'

/**
 * Los turnos no se eligen: rotan. Se avisa antes de postularse y se deja un espacio para que la persona cuente
 * si tiene una situación particular; RH la ve en la llamada (retro de Jimena, 2026-12-22).
 */
export function AvisoTurnos({ className }: { className?: string }) {
  return (
    <Alert variant="info" icon={<RefreshCw className="h-5 w-5" aria-hidden="true" />} title="Los turnos son rotativos" className={className}>
      Trabajamos los 7 días de la semana, con un día de descanso que se asigna semana con semana. Los turnos rotan
      entre diurno, mixto y nocturno: tu disponibilidad es importante para considerarte como candidato principal.
    </Alert>
  )
}

export function SituacionParticular({ valor, cambiar }: { valor: string; cambiar: (texto: string) => void }) {
  return (
    <Textarea
      label="¿Tienes alguna situación particular? (opcional)"
      placeholder="Por ejemplo: prefiero el turno diurno porque estudio en la tarde."
      helperText="Cuéntanos y lo tomamos en cuenta."
      rows={3} maxLength={300} value={valor} onChange={e => cambiar(e.target.value)}
      className="text-base"
    />
  )
}

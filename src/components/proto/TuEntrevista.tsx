'use client'

import { useState } from 'react'
import { CalendarCheck, CalendarClock, CheckCircle2, MapPin } from 'lucide-react'
import { Button, Card, Dialog, DialogContent, DialogTitle, Textarea } from '@/components/ds'
import type { Proceso } from '@/data/procesos'
import { aceptarEntrevista, claveEntrevista, clavePropuesta, pedirOtraFecha, pidioOtraFecha, useEntrevistasAceptadas, usePideOtraFecha, yaAcepto } from '@/lib/entrevistas'
import { procesoWeb, usePuente } from '@/lib/puente'

const diaLargo = (iso: string) => {
  const t = new Date(`${iso}T12:00:00`).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })
  return t.charAt(0).toUpperCase() + t.slice(1)
}

/**
 * Etapa «Entrevista y pruebas»: RH la agenda desde la web y aquí aparece como aviso. La persona la
 * confirma con «Acepto»; si no puede ese día, pide otra fecha y RH le
 * manda otra propuesta. Si RH todavía no agenda, no se muestra nada.
 */
export function TuEntrevista({ c }: { c: Proceso }) {
  usePuente() // si RH la agenda o la mueve, se recalcula
  const aceptadas = useEntrevistasAceptadas()
  const pedidas = usePideOtraFecha()
  const [pidiendo, setPidiendo] = useState(false)
  const [cuando, setCuando] = useState('')
  const e = procesoWeb(c)?.entrevista
  if (!e) return null

  const clave = claveEntrevista(e)
  const paso = e.resultado === 'paso'
  if (!paso && pidioOtraFecha(pedidas, c.id, e)) {
    return (
      <Card padding="md" className="mt-4 flex items-start gap-3">
        <CalendarClock className="mt-0.5 w-5 h-5 shrink-0 text-amber-500 dark:text-amber-400" aria-hidden="true" />
        <div className="min-w-0">
          <p className="text-base font-semibold text-slate-900 dark:text-slate-100">Pediste otra fecha</p>
          <p className="mt-1 text-base text-slate-700 dark:text-slate-200">
            RH ya sabe que no puedes el {diaLargo(e.fecha).toLowerCase()} a las {e.hora}. Aquí te llega la nueva propuesta.
          </p>
        </div>
      </Card>
    )
  }
  const acepto = paso || yaAcepto(aceptadas, c.id, clave) || e.estado === 'aceptada'

  return (
    <Card padding="md" className="mt-4 flex flex-col gap-3">
      <div className="flex items-start gap-3">
        {acepto
          ? <CheckCircle2 className="mt-0.5 w-5 h-5 shrink-0 text-emerald-500 dark:text-emerald-400" aria-hidden="true" />
          : <CalendarCheck className="mt-0.5 w-5 h-5 shrink-0 text-blue-500 dark:text-blue-400" aria-hidden="true" />}
        <div className="min-w-0">
          <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {paso ? '¡Pasaste tu entrevista!' : acepto ? 'Aceptaste tu entrevista' : 'Te agendaron una entrevista'}
          </p>
          <p className="mt-1 text-base text-slate-700 dark:text-slate-200">{diaLargo(e.fecha)} · {e.hora}</p>
          <p className="mt-1 flex items-center gap-1 text-base text-slate-700 dark:text-slate-200">
            <MapPin className="w-4 h-4 shrink-0 text-slate-400" aria-hidden="true" /> {e.lugar}
          </p>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {paso ? 'RH te prepara tu oferta. Te llega aquí en cuanto esté lista.' : acepto ? 'RH ya lo sabe. Llega unos minutos antes; si algo cambia, te avisamos.' : 'Confirma que puedes ir para que RH te espere.'}
          </p>
        </div>
      </div>
      {!acepto && <Button size="lg" fullWidth onClick={() => aceptarEntrevista(c.id, clave)}>Acepto</Button>}
      {!paso && <Button size="lg" fullWidth variant={acepto ? 'ghost' : 'outline'} onClick={() => setPidiendo(true)}>No puedo en esa fecha</Button>}
      <Dialog open={pidiendo} onOpenChange={setPidiendo}>
        <DialogContent size="sm">
          <DialogTitle>Necesito reagendar</DialogTitle>
          <p className="mt-1 text-base text-slate-500 dark:text-slate-400">Le avisamos a RH y te manda otra fecha. Tu proceso sigue igual.</p>
          <div className="mt-4 flex flex-col gap-2">
            <Textarea
              label="¿Cuándo sí puedes? (opcional)" value={cuando} onChange={ev => setCuando(ev.target.value)} rows={2} maxLength={140}
              placeholder="Por ejemplo: jueves o viernes en la tarde" resize="none"
            />
            <Button size="lg" fullWidth onClick={() => { pedirOtraFecha(c.id, clavePropuesta(e), cuando); setPidiendo(false); setCuando('') }}>Pedir otra fecha</Button>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  )
}

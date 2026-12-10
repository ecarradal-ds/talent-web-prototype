'use client'

import { useState } from 'react'
import { CalendarCheck, Check, Clock, Gift, HelpCircle, MapPin, Wallet, X } from 'lucide-react'
import { Button, Card, Dialog, DialogContent, DialogTitle, Separator, Textarea } from '@/components/ds'
import { Escuchar } from '@/components/proto/Escuchar'
import { contestarOferta, MOTIVOS } from '@/lib/ofertas'
import { preguntarARH, preguntasDe, usePreguntas } from '@/lib/preguntas'
import { formatoMoneda } from '@/data/personas'
import { fecha } from '@/data/vacantes'
import type { Oferta } from '@/data/procesos'

function Renglon({ icono, etiqueta, valor }: { icono: React.ReactNode; etiqueta: string; valor: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 shrink-0 text-slate-400 dark:text-slate-500">{icono}</span>
      <div className="min-w-0">
        <p className="text-xs text-slate-500 dark:text-slate-400">{etiqueta}</p>
        <p className="text-base text-slate-900 dark:text-slate-100">{valor}</p>
      </div>
    </div>
  )
}

/**
 * La oferta: lo que gana, dónde, en qué horario y desde cuándo. Es la pantalla donde la
 * persona decide si cambia de trabajo; las dos respuestas van aparte, pegadas abajo.
 */
export function TuOferta({ oferta, id }: { oferta: Oferta; id: string }) {
  const mandadas = preguntasDe(usePreguntas(), id)

  return (
    <>
      <Card padding="md" className="mt-4 flex flex-col gap-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-amber-600 dark:text-amber-300">
              Tu oferta
            </p>
            <p className="mt-1 text-lg font-semibold leading-tight text-slate-900 dark:text-slate-100">
              {oferta.puesto}
            </p>
          </div>
          {/* Escuchar, con la bocina y en la esquina de la oferta: es lo que va a leer. */}
          <Escuchar texto={dicha(oferta)} etiqueta="Escuchar la oferta" soloIcono className="-mr-2 -mt-1" />
        </div>

        <Renglon
          icono={<Wallet className="w-5 h-5" aria-hidden="true" />}
          etiqueta="Sueldo"
          valor={oferta.sueldo > 0 ? `${formatoMoneda(oferta.sueldo)} al mes` : 'Se platica contigo'}
        />
        <Separator />
        <Renglon icono={<Clock className="w-5 h-5" aria-hidden="true" />} etiqueta="Horario" valor={oferta.horario} />
        <Separator />
        <Renglon icono={<MapPin className="w-5 h-5" aria-hidden="true" />} etiqueta="Dónde" valor={oferta.lugar} />
        <Separator />
        <Renglon
          icono={<CalendarCheck className="w-5 h-5" aria-hidden="true" />}
          etiqueta="Empiezas el"
          valor={fecha(oferta.inicio)}
        />
        {oferta.activos.length > 0 && (
          <>
            <Separator />
            <Renglon
              icono={<Gift className="w-5 h-5" aria-hidden="true" />}
              etiqueta="Te damos"
              valor={`${oferta.activos.join(', ')}, más prestaciones de ley`}
            />
          </>
        )}

        <p className="rounded-lg bg-amber-50 px-3 py-2 text-base text-amber-900 dark:bg-amber-500/10 dark:text-amber-100">
          Contéstanos antes del {fecha(oferta.limite)}. Si no puedes, también dinos: no pasa nada.
        </p>
      </Card>

      {/* Preguntar no es decir que no: la oferta se queda en pie mientras le contestan. */}
      {mandadas.length > 0 && (
        <Card padding="md" variant="accent" className="mt-4 flex flex-col gap-1">
          <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Le mandamos tu pregunta a quien lleva tu proceso
          </p>
          <p className="text-base text-slate-700 dark:text-slate-200">
            Quien lleva tu proceso la ve y te llama para resolverla. Mientras, tu oferta sigue en pie.
          </p>
          {mandadas.map((p, i) => (
            <p key={i} className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              «{p.texto}» · {fecha(p.fecha)}
            </p>
          ))}
        </Card>
      )}
    </>
  )
}

/** La oferta dicha de corrido, como se la diría alguien por teléfono. */
function dicha(o: Oferta) {
  const partes = [
    `Tu oferta es para ${o.puesto}.`,
    o.sueldo > 0
      ? `El sueldo es de ${formatoMoneda(o.sueldo)} al mes.`
      : 'El sueldo se platica contigo.',
    `El horario es ${o.horario}.`,
    `Trabajarías en ${o.lugar}.`,
    `Empiezas el ${fecha(o.inicio)}.`,
  ]
  if (o.activos.length > 0) partes.push(`Te damos ${o.activos.join(', ')}, más prestaciones de ley.`)
  partes.push(`Contéstanos antes del ${fecha(o.limite)}. Si tienes una duda, toca «Tengo una duda antes de contestar».`)
  return partes.join(' ')
}

/** Las dos respuestas, pegadas arriba del menú para que no haya que buscarlas. */
export function RespuestaOferta({ id }: { id: string }) {
  const [preguntando, setPreguntando] = useState(false)
  const [dudando, setDudando] = useState(false)
  const [otra, setOtra] = useState('')
  const [duda, setDuda] = useState('')

  const mandarDuda = () => {
    preguntarARH(id, duda)
    setDuda('')
    setDudando(false)
  }

  return (
    <>
      <div data-pie className="sticky bottom-[env(safe-area-inset-bottom)] z-10 lg:[.vista-web_&]:bottom-0 lg:[.vista-web_&]:px-[max(2rem,calc((100%-56rem)/2))] flex shrink-0 flex-col gap-2 border-t border-slate-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-900">
        {/* Preguntar no es decir que no: va aparte de las dos respuestas, como acción secundaria. */}
        <button
          type="button"
          onClick={() => setDudando(true)}
          className="flex cursor-pointer items-center justify-center gap-1.5 self-center rounded-md px-2 py-1 text-sm font-medium text-blue-600 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 dark:text-blue-400"
        >
          <HelpCircle className="h-4 w-4" aria-hidden="true" />
          Tengo una duda antes de contestar
        </button>
        <div className="flex gap-2">
        <Button
          variant="ghost"
          size="lg"
          className="shrink-0 whitespace-nowrap"
          onClick={() => setPreguntando(true)}
          leftIcon={<X aria-hidden="true" />}
        >
          No puedo
        </Button>
        <Button size="lg" fullWidth onClick={() => contestarOferta(id, 'acepto')} leftIcon={<Check aria-hidden="true" />}>
          Firmo y acepto
        </Button>
        </div>
      </div>

      <Dialog open={dudando} onOpenChange={setDudando}>
        <DialogContent size="sm">
          <DialogTitle>¿Qué nos quieres preguntar?</DialogTitle>
          <p className="mt-1 text-base text-slate-500 dark:text-slate-400">
            Preguntar no es decir que no. Tu oferta se queda en pie.
          </p>
          <div className="mt-4 flex flex-col gap-2">
            <Textarea
              value={duda}
              onChange={e => setDuda(e.target.value)}
              rows={3}
              placeholder="Por ejemplo: ¿el horario se puede recorrer?"
              resize="none"
            />
            <Button size="lg" fullWidth disabled={!duda.trim()} onClick={mandarDuda}>
              Mandar mi pregunta
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={preguntando} onOpenChange={setPreguntando}>
        <DialogContent size="sm">
          <DialogTitle>¿Por qué no puedes?</DialogTitle>
          <p className="mt-1 text-base text-slate-500 dark:text-slate-400">
            Nos sirve para no ofrecerte lo mismo otra vez.
          </p>

          <div className="mt-4 flex flex-col gap-2">
            {MOTIVOS.slice(0, -1).map(m => (
              <Button key={m} variant="outline" size="lg" fullWidth onClick={() => contestarOferta(id, 'no-puedo', m)}>
                {m}
              </Button>
            ))}
          </div>

          <div className="mt-4 flex flex-col gap-2">
            <Textarea
              value={otra}
              onChange={e => setOtra(e.target.value)}
              rows={2}
              placeholder="Otra razón (opcional)"
              resize="none"
            />
            <Button
              variant="secondary"
              size="lg"
              fullWidth
              onClick={() => contestarOferta(id, 'no-puedo', otra.trim() || undefined)}
            >
              Mandar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

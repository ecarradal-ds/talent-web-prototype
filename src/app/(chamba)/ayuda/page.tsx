'use client'

import { ShieldAlert } from 'lucide-react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, Card } from '@/components/ds'
import { Encabezado } from '@/components/proto/Encabezado'
import { dudas } from '@/data/ayuda'

/**
 * La ayuda está para que no tenga que llamar a nadie: primero las dudas que llegan todos los
 * días, contestadas de frente. Lo que no esté aquí se platica con quien lleva su proceso.
 *
 * No pide cuenta a propósito: la duda suele ser antes de postularse, no después.
 */
export default function AyudaPage() {
  return (
    <>
      {/* Aquí no se busca chamba: se resuelve una duda. */}
      <Encabezado />
      <main className="flex-1 overflow-y-auto px-4 py-5">
        <h2 className="text-2xl font-bold leading-tight text-slate-900 dark:text-slate-100">Ayuda</h2>
        <p className="mt-1 text-base text-slate-500 dark:text-slate-400">
          Lo que más nos preguntan. Si tu duda no está, pregúntale a tu reclutador.
        </p>

        <Accordion type="single" className="mt-4">
          {dudas.map((d, i) => (
            <AccordionItem key={i} value={String(i)}>
              <AccordionTrigger className="text-left text-base font-semibold text-slate-900 dark:text-slate-100">
                {d.pregunta}
              </AccordionTrigger>
              <AccordionContent className="text-base text-slate-600 dark:text-slate-300">
                {d.respuesta}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        {/* Lo que más cuida a quien busca chamba: que sepa que aquí nunca se paga. */}
        <Card padding="md" className="mt-4 flex items-start gap-3">
          <ShieldAlert className="mt-0.5 w-5 h-5 shrink-0 text-amber-500 dark:text-amber-400" aria-hidden="true" />
          <p className="min-w-0 text-sm text-slate-600 dark:text-slate-300">
            En Daystore nunca te vamos a pedir dinero por una vacante. Si alguien te lo pide a
            nuestro nombre, no es de Daystore: díselo a tu reclutador.
          </p>
        </Card>
      </main>
    </>
  )
}

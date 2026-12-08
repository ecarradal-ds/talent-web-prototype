'use client'

import { MessageCircle, ShieldAlert } from 'lucide-react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, Button, Card } from '@/components/ds'
import { Encabezado } from '@/components/proto/Encabezado'
import { useUsuario } from '@/context/UsuarioContext'
import { dudas, ligaWhatsapp, whatsapp } from '@/data/ayuda'

/**
 * La ayuda está para que no tenga que llamar a nadie: primero las dudas que llegan todos los
 * días, contestadas de frente, y abajo el WhatsApp para lo que no está aquí.
 *
 * No pide cuenta a propósito: la duda suele ser antes de postularse, no después.
 */
export default function AyudaPage() {
  const { sesion } = useUsuario()

  return (
    <>
      {/* Aquí no se busca chamba: se resuelve una duda. */}
      <Encabezado />
      <main className="flex-1 overflow-y-auto px-4 py-5">
        <h2 className="text-2xl font-bold leading-tight text-slate-900 dark:text-slate-100">Ayuda</h2>
        <p className="mt-1 text-base text-slate-500 dark:text-slate-400">
          Lo que más nos preguntan. Si tu duda no está, escríbenos.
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

        {/* Una persona, no un formulario: por WhatsApp, que es donde ya escribe todos los días. */}
        {/*<Card padding="md" variant="accent" className="mt-6 flex flex-col gap-3">
          <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
            ¿Tu duda no está aquí?
          </p>
          <p className="text-base text-slate-600 dark:text-slate-300">
            Escríbenos por WhatsApp y te contesta una persona. {whatsapp.horario}
          </p>
          <Button
            size="lg"
            fullWidth
            leftIcon={<MessageCircle aria-hidden="true" />}
            onClick={() => window.open(ligaWhatsapp(sesion?.nombre), '_blank', 'noopener')}
          >
            Escribirnos por WhatsApp
          </Button>
        </Card>

        {/* Lo que más cuida a quien busca chamba: que sepa que aquí nunca se paga. */}
        <Card padding="md" className="mt-4 flex items-start gap-3">
          <ShieldAlert className="mt-0.5 w-5 h-5 shrink-0 text-amber-500 dark:text-amber-400" aria-hidden="true" />
          <p className="min-w-0 text-sm text-slate-600 dark:text-slate-300">
            En Daystore nunca te vamos a pedir dinero por una vacante. Si alguien te lo pide a
            nuestro nombre, dinos por WhatsApp.
          </p>
        </Card>
      </main>
    </>
  )
}

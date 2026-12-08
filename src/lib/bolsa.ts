'use client'

import { candidatos, etapasSeleccion, type Candidato, type EtapaSeleccion } from '@/data/personas'
import { comoCandidato, useSolicitudes } from './solicitudes'
import { respuestaDe, useRespuestas } from './ofertas'
import { etapaForzada, useEtapas } from './etapas'

/** Una fila de la bolsa, con la marca de si acaba de llegar desde Chamba. */
export interface EnLaBolsa {
  candidato: Candidato
  deChamba: boolean
  /** Lo que pidió ganar por semana, si lo dijo al aplicar. */
  sueldoDesde?: number
  sueldoHasta?: number
}

/**
 * La bolsa como la vería quien recluta: lo que ya traía el catálogo, más lo que acaba de
 * entrar desde Chamba, de lo más reciente a lo más viejo.
 *
 * Lo que la persona contesta desde el teléfono se ve aquí: aceptar una oferta la pasa a
 * «Pasa a alta», que es como RH le dice al ingreso. Si no, aceptar no serviría de nada.
 */
export function useBolsa(): EnLaBolsa[] {
  const solicitudes = useSolicitudes()
  const respuestas = useRespuestas()
  const etapas = useEtapas()

  const comoVaAhora = (c: Candidato): Candidato => {
    // Aceptar manda sobre la etapa que forzó el prototipo, porque llegó después.
    if (respuestaDe(respuestas, c.id)?.valor === 'acepto') return { ...c, etapa: 'a-alta' }
    // Las etapas que Chamba inventó (firma, contratado) no son del catálogo de RH: para la
    // bolsa, quien ya firmó o entró sigue siendo alguien que pasó a alta.
    const forzada = etapaForzada(etapas, c.id)
    if (!forzada) return c
    const deRH = etapasSeleccion.some(e => e.id === forzada)
    return { ...c, etapa: deRH ? forzada as EtapaSeleccion : 'a-alta' }
  }

  const deChamba: EnLaBolsa[] = solicitudes.map(s => ({
    candidato: comoVaAhora(comoCandidato(s)),
    deChamba: true,
    sueldoDesde: s.sueldoDesde,
    sueldoHasta: s.sueldoHasta,
  }))

  const deRH: EnLaBolsa[] = candidatos.map(c => ({ candidato: comoVaAhora(c), deChamba: false }))

  return [...deChamba, ...deRH].sort((a, b) => b.candidato.fecha.localeCompare(a.candidato.fecha))
}

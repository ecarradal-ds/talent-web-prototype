'use client'

import { puestos } from '@/data/personas'
import { postulacionesDe } from '@/data/usuario'
import type { Proceso } from '@/data/procesos'
import type { Sesion } from '@/context/UsuarioContext'
import { comoCandidato, useSolicitudes } from './solicitudes'
import { respuestaDe, useRespuestas } from './ofertas'
import { rechazoDe } from '@/data/procesos'
import { etapaForzada, useEtapas } from './etapas'
import { etapaDeLaWeb, procesoWeb, usePuente } from './puente'

/**
 * Los procesos de quien entró: los que la app de RH ya tenía a su nombre, más los que mandó
 * desde este teléfono. Del más reciente al más viejo.
 */
export function useMisProcesos(sesion: Sesion | null): Proceso[] {
  const solicitudes = useSolicitudes()
  const respuestas = useRespuestas()
  const etapas = useEtapas()
  usePuente() // si RH movió a la persona en la web, se recalcula
  if (!sesion) return []

  const deRH: Proceso[] = postulacionesDe(sesion.nombre)
  // Una solicitud a un puesto que ya no existe (borrado en la web) no es un proceso: no se muestra.
  const mias = solicitudes.filter(s => s.telefono === sesion.telefono && puestos.some(p => p.id === s.puestoId)).map(comoCandidato)

  return [...deRH, ...mias]
    // Si aceptó la oferta, su proceso ya avanzó: no tiene por qué seguir viéndolo igual. Su
    // respuesta manda sobre la etapa que forzó el prototipo, porque llegó después; mover las
    // flechas otra vez borra lo contestado y vuelve a mandar la etapa.
    .map(c => {
      // Lo que RH tiene en la web manda sobre todo lo demás: si la contrataron allá, aquí también.
      const web = procesoWeb(c)
      // Aunque RH lo haya cerrado, se queda en la etapa a la que llegó: su línea de tiempo no se borra
      // (el cierre se pinta aparte).
      const deWeb = web ? etapaDeLaWeb(web.etapa) : undefined
      const acepto = respuestaDe(respuestas, c.id)?.valor === 'acepto'
      // Si ya aceptó y la web todavía no se entera (sigue en «oferta»), manda su respuesta: es más nueva.
      if (deWeb && !(deWeb === 'oferta' && acepto)) return { ...c, etapa: deWeb }
      if (acepto) return { ...c, etapa: 'a-alta' as const }
      const forzada = etapaForzada(etapas, c.id)
      return forzada ? { ...c, etapa: forzada } : c
    })
    .sort((a, b) => b.fecha.localeCompare(a.fecha))
}

/** Si ya se postuló a esta vacante, y si ese proceso sigue vivo. */
export interface MiProcesoAqui {
  proceso: Proceso
  cerrado: boolean
}

/**
 * Una persona no se postula dos veces a la misma vacante: si ya lo hizo, hay que decírselo y
 * llevarla a su proceso en vez de pedirle sus datos otra vez.
 */
export function useProcesoDeVacante(sesion: Sesion | null, puestoId: string): MiProcesoAqui | null {
  return useProcesosPorVacante(sesion).get(puestoId) ?? null
}

/** Lo mismo, para toda la lista de vacantes de una vez: a cuáles ya se postuló (por id de puesto). */
export function useProcesosPorVacante(sesion: Sesion | null): Map<string, MiProcesoAqui> {
  const procesos = useMisProcesos(sesion)
  const respuestas = useRespuestas()

  const porPuesto = new Map<string, MiProcesoAqui>()
  for (const proceso of procesos) {
    // Del más reciente al más viejo: si hubo dos a la misma vacante, manda el último.
    if (!proceso.puesto || porPuesto.has(proceso.puesto)) continue
    const cerrado = Boolean(rechazoDe(proceso))
      || respuestaDe(respuestas, proceso.id)?.valor === 'no-puedo'
    porPuesto.set(proceso.puesto, { proceso, cerrado })
  }
  return porPuesto
}

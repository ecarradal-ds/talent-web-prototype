'use client'

import type { Proceso } from '@/data/procesos'
import type { Sesion } from '@/context/UsuarioContext'
import { documentosObligatorios } from '@/data/documentos'
import { puestos } from '@/data/personas'
import { pendientesDe, tituloAccion, useAccionesHechas } from './acciones'
import { useCierres } from './cierre'
import { documentoListo, entregaDe, useEntregas } from './documentos'
import { claveEntrevista, pidioOtraFecha, useEntrevistasAceptadas, usePideOtraFecha, yaAcepto } from './entrevistas'
import { estadoIdentidad } from './identidad'
import { cuantoFalta, datosIngreso, queFaltaParaEntrar, useIngresos } from './ingreso'
import { useMisProcesos } from './misProcesos'
import { respuestaDe, useRespuestas } from './ofertas'
import { usePerfil } from './perfil'
import { procesoWeb, usePuente } from './puente'

const enDia = (iso: string) => iso.split('-').reverse().join('/')

/**
 * Lo que le toca hacer a la persona en cada proceso, dicho en un renglón (sin valor: no le toca nada, espera a RH).
 * De aquí sale el texto de la lista de Mis procesos y si la app abre ahí en vez de en Vacantes.
 */
export function useQueLeToca(procesos: Proceso[]): (c: Proceso) => string | undefined {
  usePuente()
  const hechas = useAccionesHechas()
  const cierreDe = useCierres(procesos)
  const entregas = useEntregas()
  const aceptadas = useEntrevistasAceptadas()
  const pedidas = usePideOtraFecha()
  const respuestas = useRespuestas()
  const ingresos = useIngresos()
  const perfil = usePerfil()

  return c => {
    // Lo que RH le pidió cuenta siempre, aunque ya trabaje aquí o vaya de salida.
    const accion = pendientesDe([c], hechas)[0]
    if (accion) return tituloAccion(accion.accion)
    if (cierreDe(c)) return undefined
    const web = procesoWeb(c)
    if (c.etapa === 'documentos') {
      const estado = estadoIdentidad({ web, enviado: Boolean(entregaDe(entregas, c.id).enviado) })
      return estado === 'pendiente' ? 'Sube la foto de tu INE' : estado === 'corregir' ? 'Manda otra foto de tu INE' : undefined
    }
    if (c.etapa === 'entrevista') {
      const e = web?.entrevista
      if (!e || e.resultado || e.estado !== 'agendada' || pidioOtraFecha(pedidas, c.id, e) || yaAcepto(aceptadas, c.id, claveEntrevista(e))) return undefined
      return `Confirma tu entrevista del ${enDia(e.fecha)} a las ${e.hora}`
    }
    if (c.etapa === 'oferta') {
      if (respuestaDe(respuestas, c.id)) return undefined
      return web?.oferta?.limite ? `Contesta tu oferta antes de que termine el ${enDia(web.oferta.limite)}` : 'Contesta tu oferta'
    }
    if (c.etapa === 'a-alta') {
      const puesto = puestos.find(p => p.id === c.puesto)
      const docs = puesto ? documentosObligatorios(puesto) : []
      const faltan = cuantoFalta(queFaltaParaEntrar(
        datosIngreso(ingresos, c.id),
        { listos: docs.filter(d => documentoListo(entregas, c.id, d.id)).length, total: docs.length },
        { selfie: Boolean(perfil.selfie), correo: Boolean(perfil.correo && perfil.correoValidado) },
      ))
      return faltan ? 'Deja listo lo de tu primer día' : undefined
    }
    return undefined
  }
}

/** Si tiene algo por hacer en cualquiera de sus procesos. */
export function useTieneAlgoQueHacer(sesion: Sesion | null): boolean {
  const procesos = useMisProcesos(sesion)
  const queLeToca = useQueLeToca(procesos)
  return procesos.some(c => Boolean(queLeToca(c)))
}

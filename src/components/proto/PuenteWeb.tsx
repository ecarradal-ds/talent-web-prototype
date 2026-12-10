'use client'

import { useEffect } from 'react'
import { recibirResumen, retomarPuente, type ResumenPuente } from '@/lib/puente'
import { datosIngreso } from '@/lib/ingreso'
import { documentosDeIngreso, documentosDelPuesto } from '@/data/documentos'
import { puestos } from '@/data/personas'

const CADA_MS = 2000
const leer = <T,>(k: string, v: T): T => { try { return JSON.parse(localStorage.getItem(k) ?? '') as T } catch { return v } }

/** La hora de una respuesta a oferta sin hora guardada: se fija una vez para que el resumen no cambie a cada vuelta. */
const msDe = new Map<string, number>()

/** Lo que la persona hizo en Chamba y que RH tiene que ver en People. */
function armar() {
  const solicitudes = leer<{ id: string; puestoId: string; telefono?: string }[]>('chamba-solicitudes', [])
  const ofertas = leer<{ id: string; ms?: number }[]>('chamba-ofertas', []).map(r => {
    if (r.ms) return r
    if (!msDe.has(r.id)) msDe.set(r.id, Date.now())
    return { ...r, ms: msDe.get(r.id)! }
  })
  const entrevistas = Object.entries(leer<Record<string, string>>('chamba-entrevistas', {})).map(([id, clave]) => ({ id, clave }))

  const entregas = leer<Record<string, { archivos: Record<string, string>; enviado?: string }>>('chamba-documentos', {})
  const perfilDe = (id: string) => entregas[`perfil:${solicitudes.find(s => s.id === id)?.telefono ?? ''}`]?.archivos ?? {}
  const envios: Record<string, Record<string, number>> = {}
  const archivos: Record<string, Record<string, string>> = {}
  for (const [id, e] of Object.entries(entregas)) {
    if (!e.enviado || id === 'perfil' || id.startsWith('perfil:')) continue
    const ms = Date.parse(e.enviado) || 1
    const suyos = { ...perfilDe(id), ...e.archivos }
    envios[id] = Object.fromEntries(Object.keys(suyos).map(d => [d, ms]))
    archivos[id] = suyos
  }

  const ing = leer<Record<string, never>>('chamba-ingreso', {})
  // Los procesos con solicitud también cuentan aunque todavía no hayan llenado nada de su ingreso.
  for (const sol of solicitudes) if (!(sol.id in ing)) (ing as Record<string, unknown>)[sol.id] = {}
  const ingreso: Record<string, Record<string, boolean>> = {}
  for (const id of Object.keys(ing)) {
    const sol = solicitudes.find(s => s.id === id)
    // Lo adelantado en el perfil es de la persona de ESA solicitud, no de quien usa este teléfono.
    const d = datosIngreso(ing, id, `perfil:${sol?.telefono ?? ''}`)
    const puesto = puestos.find(x => x.id === sol?.puestoId)
    const tiene = (doc: string) => Boolean(entregas[id]?.archivos?.[doc] ?? perfilDe(id)[doc])
    ingreso[id] = {
      emergencia: Boolean(d.emergencia), clabe: Boolean(d.cuenta), talla: Boolean(d.talla),
      'docs-ingreso': documentosDeIngreso().every(x => tiene(x.id)),
      'docs-puesto': !puesto || documentosDelPuesto(puesto).every(x => tiene(x.id)),
    }
  }
  // Dudas sobre la oferta: RH las ve en el panel de la persona.
  const preguntas = leer<{ id: string; texto: string; fecha: string }[]>('chamba-preguntas', [])
  return { solicitudes, ofertas, entrevistas, documentos: { envios, archivos }, ingreso, preguntas }
}

/**
 * Puente con People por la base (`/api/puente`): publica lo que hace la persona y recibe lo que hace RH
 * (vacantes, puestos, procesos, invitaciones y bajas). Funciona con Chamba sola o dentro de People.
 */
export function PuenteWeb() {
  useEffect(() => {
    retomarPuente() // lo último que mandó la web, mientras llega lo nuevo
    let publicado = ''
    let visto = 0

    const publicar = () => {
      const texto = JSON.stringify(armar())
      if (texto === publicado) return
      fetch('/api/puente', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: texto })
        .then(r => { if (r.ok) publicado = texto })
        .catch(() => { /* se reintenta en la siguiente vuelta */ })
    }
    const recibir = async () => {
      try {
        const r = await fetch('/api/puente', { cache: 'no-store' })
        if (!r.ok) return
        const { datos, v } = (await r.json()) as { datos: ResumenPuente | null; v: number }
        if (datos && v !== visto) { visto = v; recibirResumen(datos) }
      } catch { /* sin API: se reintenta */ }
    }
    const ciclo = () => { publicar(); void recibir() }

    ciclo()
    const t = setInterval(ciclo, CADA_MS)
    window.addEventListener('storage', publicar)
    return () => { clearInterval(t); window.removeEventListener('storage', publicar) }
  }, [])
  return null
}

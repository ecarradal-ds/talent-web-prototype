'use client'

import { useEffect } from 'react'
import { recibirResumen, retomarPuente, type ResumenPuente } from '@/lib/puente'
import { datosIngreso } from '@/lib/ingreso'
import { documentosDeIngreso, documentosDelPuesto } from '@/data/documentos'
import { puestos } from '@/data/personas'

const CLAVES = ['chamba-solicitudes', 'chamba-ofertas', 'chamba-documentos', 'chamba-ingreso', 'chamba-entrevistas'] as const
const leer = <T,>(k: string, v: T): T => { try { return JSON.parse(localStorage.getItem(k) ?? '') as T } catch { return v } }

/** Habla con la web de RH cuando Chamba va dentro de su iframe: recibe vacantes y procesos, manda lo que hace la persona. */
export function PuenteWeb() {
  useEffect(() => {
    retomarPuente() // también fuera del iframe: los puestos que mandó la web siguen valiendo
    if (window.parent === window) return
    const mandar = () => {
      const p = window.parent
      p.postMessage({ tipo: 'puente-solicitudes', solicitudes: leer('chamba-solicitudes', []) }, '*')
      p.postMessage({ tipo: 'puente-ofertas', respuestas: leer<{ id: string; ms?: number }[]>('chamba-ofertas', []).map(r => ({ ...r, ms: r.ms ?? Date.now() })) }, '*')
      const aceptadas = leer<Record<string, string>>('chamba-entrevistas', {})
      p.postMessage({ tipo: 'puente-entrevistas', aceptadas: Object.entries(aceptadas).map(([id, clave]) => ({ id, clave })) }, '*')
      const entregas = leer<Record<string, { archivos: Record<string, string>; enviado?: string }>>('chamba-documentos', {})
      const solicitudes = leer<{ id: string; puestoId: string; telefono?: string }[]>('chamba-solicitudes', [])
      const perfilDe = (id: string) => entregas[`perfil:${solicitudes.find(s => s.id === id)?.telefono ?? ''}`]?.archivos ?? {}
      const envios: Record<string, Record<string, number>> = {}
      const archivos: Record<string, Record<string, string>> = {}
      for (const [id, e] of Object.entries(entregas)) {
        if (!e.enviado) continue
        if (id === 'perfil' || id.startsWith('perfil:')) continue
        const ms = Date.parse(e.enviado) || 1
        const suyos = { ...perfilDe(id), ...e.archivos }
        envios[id] = Object.fromEntries(Object.keys(suyos).map(d => [d, ms]))
        archivos[id] = suyos
      }
      p.postMessage({ tipo: 'puente-documentos', envios, archivos }, '*')
      const ing = leer<Record<string, never>>('chamba-ingreso', {})
      // Los procesos con solicitud también cuentan aunque todavía no hayan llenado nada de su ingreso.
      for (const sol of solicitudes) if (!(sol.id in ing)) (ing as Record<string, unknown>)[sol.id] = {}
      const datos: Record<string, Record<string, boolean>> = {}
      for (const id of Object.keys(ing)) {
        const d = datosIngreso(ing, id)
        const sol = solicitudes.find(s => s.id === id)
        const puesto = puestos.find(x => x.id === sol?.puestoId)
        const tiene = (doc: string) => Boolean(entregas[id]?.archivos?.[doc] ?? perfilDe(id)[doc])
        datos[id] = {
          emergencia: Boolean(d.emergencia), clabe: Boolean(d.cuenta), talla: Boolean(d.talla),
          'docs-ingreso': documentosDeIngreso().every(x => tiene(x.id)),
          'docs-puesto': !puesto || documentosDelPuesto(puesto).every(x => tiene(x.id)),
        }
      }
      p.postMessage({ tipo: 'puente-ingreso', datos }, '*')
    }
    const alRecibir = (e: MessageEvent) => {
      if (e.source !== window.parent) return
      if (e.data?.tipo === 'puente-web' && e.data.resumen) recibirResumen(e.data.resumen as ResumenPuente)
    }
    const alCambiar = (e: StorageEvent) => { if (e.key && (CLAVES as readonly string[]).includes(e.key)) mandar() }
    window.addEventListener('message', alRecibir)
    window.addEventListener('storage', alCambiar)
    const t = setInterval(mandar, 1500) // lo que cambia en esta misma pestaña no dispara `storage`
    window.parent.postMessage({ tipo: 'puente-listo' }, '*')
    mandar()
    return () => { window.removeEventListener('message', alRecibir); window.removeEventListener('storage', alCambiar); clearInterval(t) }
  }, [])
  return null
}

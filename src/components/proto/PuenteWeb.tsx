'use client'

import { useEffect } from 'react'
import { recibirResumen, retomarPuente, type ResumenPuente } from '@/lib/puente'
import { datosIngreso } from '@/lib/ingreso'

const CLAVES = ['chamba-solicitudes', 'chamba-ofertas', 'chamba-documentos', 'chamba-ingreso'] as const
const leer = <T,>(k: string, v: T): T => { try { return JSON.parse(localStorage.getItem(k) ?? '') as T } catch { return v } }

/** Habla con la web de RH cuando Chamba va dentro de su iframe: recibe vacantes y procesos, manda lo que hace la persona. */
export function PuenteWeb() {
  useEffect(() => {
    if (window.parent === window) return
    retomarPuente()
    const mandar = () => {
      const p = window.parent
      p.postMessage({ tipo: 'puente-solicitudes', solicitudes: leer('chamba-solicitudes', []) }, '*')
      p.postMessage({ tipo: 'puente-ofertas', respuestas: leer<{ id: string; ms?: number }[]>('chamba-ofertas', []).map(r => ({ ...r, ms: r.ms ?? Date.now() })) }, '*')
      const entregas = leer<Record<string, { archivos: Record<string, string>; enviado?: string }>>('chamba-documentos', {})
      const envios: Record<string, Record<string, number>> = {}
      for (const [id, e] of Object.entries(entregas)) {
        if (!e.enviado) continue
        const ms = Date.parse(e.enviado) || 1
        envios[id] = Object.fromEntries(Object.keys(e.archivos).map(d => [d, ms]))
      }
      p.postMessage({ tipo: 'puente-documentos', envios }, '*')
      const ing = leer<Record<string, never>>('chamba-ingreso', {})
      const datos: Record<string, Record<string, boolean>> = {}
      for (const id of Object.keys(ing)) {
        const d = datosIngreso(ing, id)
        datos[id] = { emergencia: Boolean(d.emergencia), cuenta: Boolean(d.cuenta), talla: Boolean(d.talla) }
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

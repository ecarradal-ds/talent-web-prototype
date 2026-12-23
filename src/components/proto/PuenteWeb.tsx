'use client'

import { useEffect } from 'react'
import { recibirResumen, retomarPuente, type ResumenPuente } from '@/lib/puente'
import { datosIngreso } from '@/lib/ingreso'
import { documentosDeIngreso, documentosDelPuesto, esOpcional } from '@/data/documentos'
import { puestos } from '@/data/personas'
import { conSusDatos } from '@/lib/documentos'
import type { DatosDocumento } from '@/lib/datosDocumento'
import { accionesHechas } from '@/lib/acciones'
import { DOCUMENTOS_BASE, perfilDe as perfilDeTelefono, queTanCompleto } from '@/lib/perfil'

const CADA_MS = 2000
const leer = <T,>(k: string, v: T): T => { try { return JSON.parse(localStorage.getItem(k) ?? '') as T } catch { return v } }

/** La hora de una respuesta a oferta sin hora guardada: se fija una vez para que el resumen no cambie a cada vuelta. */
const msDe = new Map<string, number>()

/** Qué tanto llenó su perfil (0-100): lo mismo que ella ve en «Mi perfil». */
const avanceDe = (telefono: string, archivos: Record<string, string>) => {
  const q = queTanCompleto(perfilDeTelefono(telefono), DOCUMENTOS_BASE.filter(d => archivos[d]).length)
  return Math.round((q.listos / q.total) * 100)
}

/** Lo que la persona hizo en Chamba y que RH tiene que ver en People. */
function armar() {
  const solicitudes = leer<{ id: string; puestoId: string; telefono?: string; correo?: string; escolaridad?: string }[]>('chamba-solicitudes', [])
  const ofertas = leer<{ id: string; ms?: number }[]>('chamba-ofertas', []).map(r => {
    if (r.ms) return r
    if (!msDe.has(r.id)) msDe.set(r.id, Date.now())
    return { ...r, ms: msDe.get(r.id)! }
  })
  const entrevistas = Object.entries(leer<Record<string, string>>('chamba-entrevistas', {})).map(([id, clave]) => ({ id, clave }))
  // «No puedo en esa fecha»: RH lo ve en su tablero y le propone otra.
  const reagendar = Object.entries(leer<Record<string, { clave: string; cuandoPuede?: string }>>('chamba-reagendar', {})).map(([id, r]) => ({ id, clave: r.clave, cuandoPuede: r.cuandoPuede }))

  const entregas = leer<Record<string, { archivos: Record<string, string>; datos?: Record<string, DatosDocumento>; enviado?: string; enviadoMs?: number }>>('chamba-documentos', {})
  const perfilDe = (id: string) => entregas[`perfil:${solicitudes.find(s => s.id === id)?.telefono ?? ''}`]?.archivos ?? {}
  const datosDe = (id: string) => ({ ...(entregas[`perfil:${solicitudes.find(s => s.id === id)?.telefono ?? ''}`]?.datos ?? {}), ...(entregas[id]?.datos ?? {}) })
  const envios: Record<string, Record<string, number>> = {}
  const archivos: Record<string, Record<string, string>> = {}
  const perfiles = leer<Record<string, { curp?: string; rfc?: string; satVerificado?: string; selfie?: { foto: string; tomada: string }; colonia?: string; cp?: string; cv?: string; notaVoz?: number; sinExperiencia?: boolean; situacion?: string; correo?: string; correoValidado?: boolean; turnos?: string[]; oficios?: string[]; escolaridad?: string }>>('chamba-perfiles', {})
  for (const [id, e] of Object.entries(entregas)) {
    if (!e.enviado || id === 'perfil' || id.startsWith('perfil:')) continue
    const ms = e.enviadoMs ?? (Date.parse(e.enviado) || 1)
    const suyos = { ...perfilDe(id), ...e.archivos }
    envios[id] = Object.fromEntries(Object.keys(suyos).map(d => [d, ms]))
    archivos[id] = suyos
  }

  const ing = leer<Record<string, never>>('chamba-ingreso', {})
  // Los procesos con solicitud también cuentan aunque todavía no hayan llenado nada de su ingreso.
  for (const sol of solicitudes) if (!(sol.id in ing)) (ing as Record<string, unknown>)[sol.id] = {}
  const ingreso: Record<string, Record<string, boolean>> = {}
  // El detalle (no solo «listo»): RH lo ve al picar cada renglón de «Completar ingreso» en People (M-28).
  const detalleIngreso: Record<string, { emergencia?: unknown; beneficiario?: unknown; personales?: unknown; domicilio?: unknown; cuenta?: unknown; talla?: { uniforme?: string; calzado?: string }; documentos: Record<string, string>; datos?: Record<string, DatosDocumento> }> = {}
  for (const id of Object.keys(ing)) {
    const sol = solicitudes.find(s => s.id === id)
    // Lo adelantado en el perfil es de la persona de ESA solicitud, no de quien usa este teléfono.
    const d = datosIngreso(ing, id, `perfil:${sol?.telefono ?? ''}`)
    const puesto = puestos.find(x => x.id === sol?.puestoId)
    const tiene = (doc: string) => conSusDatos(doc, entregas[id]?.archivos?.[doc] ?? perfilDe(id)[doc], datosDe(id)[doc])
    const perfil = perfiles[sol?.telefono ?? '']
    ingreso[id] = {
      // M-26: las dos tallas (uniforme y calzado) se piden a todos. M-13: el correo se verifica en el ingreso.
      emergencia: Boolean(d.emergencia && d.beneficiario), clabe: Boolean(d.cuenta), talla: Boolean(d.talla && d.calzado),
      personales: Boolean(d.personales), domicilio: Boolean(d.domicilio),
      correo: Boolean(perfil?.correo && perfil?.correoValidado),
      // El RFC sale de la constancia fiscal: no se le pide escribirlo.
      fiscal: tiene('csf'),
      'docs-ingreso': documentosDeIngreso().filter(x => x.id !== 'csf' && !esOpcional(x.id)).every(x => tiene(x.id)),
      'docs-puesto': !puesto || documentosDelPuesto(puesto).every(x => esOpcional(x.id) || tiene(x.id)),
      selfie: Boolean(perfiles[sol?.telefono ?? '']?.selfie),
    }
    const docs = [...documentosDeIngreso(), ...(puesto ? documentosDelPuesto(puesto) : [])]
    detalleIngreso[id] = {
      emergencia: d.emergencia, beneficiario: d.beneficiario, personales: d.personales, domicilio: d.domicilio, cuenta: d.cuenta,
      talla: d.talla || d.calzado ? { uniforme: d.talla, calzado: d.calzado } : undefined,
      ...(Object.keys(datosDe(id)).length ? { datos: datosDe(id) } : {}),
      documentos: Object.fromEntries(docs.flatMap(x => { const a = entregas[id]?.archivos?.[x.id] ?? perfilDe(id)[x.id]; return a ? [[x.id, a]] : [] })),
    }
  }
  // Lo que RH le pidió y ya resolvió: el documento que volvió a subir va en `documentos` (con su acción) y la
  // encuesta de salida en `encuestas`.
  const resueltas: Record<string, Record<string, string>> = {}
  const encuestas: { id: string; accion: string; respuestas: string[]; ms: number }[] = []
  for (const [accion, h] of Object.entries(accionesHechas())) {
    if (h.tipo === 'encuesta-salida' && h.respuestas) { encuestas.push({ id: h.proceso, accion, respuestas: h.respuestas, ms: h.ms }); continue }
    if (!h.documento || !h.archivo) continue
    resueltas[h.proceso] = { ...(resueltas[h.proceso] ?? {}), [h.documento]: accion }
    envios[h.proceso] = { ...(envios[h.proceso] ?? {}), [h.documento]: h.ms }
    archivos[h.proceso] = { ...(archivos[h.proceso] ?? {}), [h.documento]: h.archivo }
  }
  // Dudas sobre la oferta: RH las ve en el panel de la persona.
  const preguntas = leer<{ id: string; texto: string; fecha: string }[]>('chamba-preguntas', [])
  // Cada postulación lleva lo que hoy dice su perfil de identidad: si verificó con el SAT, RH lo ve y le suma puntos.
  const conIdentidad = solicitudes.map(s => {
    const p = perfiles[s.telefono ?? '']
    // Dónde vive (su colonia, si la puso en su perfil): RH lo ve en «Vive en» (M-15). Y su correo, ya verificado en el ingreso.
    const conColonia = { ...s, ...(p?.colonia?.trim() ? { colonia: p.colonia.trim() } : {}), ...(!s.correo && p?.correo && p.correoValidado ? { correo: p.correo } : {}),
      // Lo que contó en su perfil: RH lo ve junto a las preguntas de la llamada, para no volver a preguntárselo.
      ...(p?.cp ? { cp: p.cp } : {}), ...(p?.situacion?.trim() ? { situacion: p.situacion.trim() } : {}),
      // Cómo contó su experiencia: RH ve lo que sí dio, no una lectura de un CV que no mandó.
      ...(p?.cv ? { cv: p.cv } : {}), ...(p?.notaVoz ? { notaVoz: p.notaVoz } : {}), ...(p?.sinExperiencia ? { sinExperiencia: true } : {}),
      ...(p ? { perfil: avanceDe(s.telefono ?? '', perfilDe(s.id)) } : {}),
      ...(p?.oficios?.length ? { oficios: p.oficios } : {}),
      ...(!s.escolaridad && p?.escolaridad ? { escolaridad: p.escolaridad } : {}) }
    return p?.curp || p?.rfc || p?.satVerificado ? { ...conColonia, identidad: { curp: p.curp, rfc: p.rfc, sat: p.satVerificado } } : conColonia
  })
  // La selfie de cada postulación (la de su perfil): RH la ve en People y es la que se manda a Odoo y a Dayclock.
  const selfies: Record<string, { foto: string; tomada: string }> = {}
  for (const s of solicitudes) { const f = perfiles[s.telefono ?? '']?.selfie; if (f) selfies[s.id] = f }
  return { solicitudes: conIdentidad, ofertas, entrevistas, reagendar, documentos: { envios, archivos, resueltas }, ingreso, preguntas, selfies, detalleIngreso, encuestas }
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

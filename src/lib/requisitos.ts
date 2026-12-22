import type { Puesto } from '@/data/personas'

/**
 * Los requisitos de una vacante llegan de People como una sola lista de textos (escolaridad,
 * certificaciones, licencias, experiencia y distancia, todo junto). Para la persona se ordenan
 * y se dicen con su nombre: «Escolaridad mínima: Prepa terminada», «Certificaciones:» y su
 * lista, y luego la experiencia (M-12, revisión del 2026-12-15).
 *
 * Se reconocen por cómo se escriben en el catálogo de People (`categoriasRequisitos`); lo que no
 * se reconoce se enseña igual, al final y sin etiqueta.
 */
export interface RequisitosOrdenados {
  escolaridad?: string
  certificaciones: string[]
  licencias: string[]
  experiencia: string[]
  otros: string[]
}

/** Las certificaciones del catálogo de People: se piden por su nombre, sin «Certificación de». */
const CERTIFICACIONES = new Set([
  'Montacargas', 'Manejo de alimentos', 'Trabajo en alturas', 'Primeros auxilios', 'Manejo defensivo',
  'Manejo de materiales peligrosos', 'Protección civil', 'Contador público titulado',
  'Nómina y seguridad social (IMSS)', 'Auditor interno ISO 9001', 'NOM-035 (riesgo psicosocial)', 'PMP', 'Scrum Master',
].map(c => c.toLowerCase()))

const ES_ESCOLARIDAD = /^(primaria|secundaria|prepa|bachillerato|carrera t[eé]cnica|licenciatura|ingenier[ií]a|posgrado|maestr[ií]a)/i
const ES_CERTIFICACION = /^certificaci[oó]n/i
// «Licenciatura» también empieza con «Licencia»: la escolaridad se revisa antes.
const ES_LICENCIA = /^licencia\b/i
const ES_EXPERIENCIA = /^(\d|sin experiencia|un año|medio año)/i

export function ordenarRequisitos(puesto: Puesto): RequisitosOrdenados {
  const r: RequisitosOrdenados = { certificaciones: [], licencias: [], experiencia: [], otros: [] }
  for (const texto of puesto.requisitos) {
    const t = texto.trim()
    if (!t) continue
    if (ES_ESCOLARIDAD.test(t) && !r.escolaridad) r.escolaridad = t
    else if (ES_CERTIFICACION.test(t)) r.certificaciones.push(t.replace(/^certificaci[oó]n( de| en)?\s*/i, '').replace(/^./, c => c.toUpperCase()))
    else if (CERTIFICACIONES.has(t.toLowerCase())) r.certificaciones.push(t)
    else if (ES_LICENCIA.test(t)) r.licencias.push(t)
    else if (ES_EXPERIENCIA.test(t)) r.experiencia.push(t)
    else r.otros.push(t)
  }
  return r
}

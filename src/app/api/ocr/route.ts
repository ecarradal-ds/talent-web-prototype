import { NextResponse } from 'next/server'
import { MAX_BYTES, TIPOS, extensionDe } from '@/lib/archivos'
import { tipoOcr } from '@/lib/ocr'

// Pasa un documento a la API de OCR (repo document-ocr, `OCR_URL`) y regresa lo que leyó, sin guardarlo. Va por el servidor
// porque esa API no tiene CORS y su llave (`OCR_API_KEY`) no debe llegar al navegador. Si falla, se pasa su código
// (401, 422, 504…) y su mensaje para que RH lo vea.

export const dynamic = 'force-dynamic'
// La API espera hasta 60 s antes de contestar.
export const maxDuration = 90

const URL_OCR = process.env.OCR_URL ?? 'http://127.0.0.1:8000'
// Sin llave solo sirve en local: el servicio publicado la exige.
const LLAVE: Record<string, string> = process.env.OCR_API_KEY ? { 'X-API-Key': process.env.OCR_API_KEY } : {}

interface Trabajo {
  message?: string
  result?: {
    data?: Record<string, unknown>; confidence?: Record<string, number>; alerts?: { code?: string; message: string }[]
    /** Lo impreso contra su QR (CURP) o contra el SAT (constancia). */
    comparisons?: { field: string; qr?: unknown; sat?: unknown; matches: boolean }[]
  } | null
  error?: { message?: string } | null
  detail?: string | { message?: string }
}

const falla = (status: number, error: string) => NextResponse.json({ error }, { status })

async function pedir(ruta: string, init?: RequestInit) {
  const r = await fetch(`${URL_OCR}${ruta}`, { cache: 'no-store', signal: AbortSignal.timeout(75_000), headers: LLAVE, ...init })
  const texto = await r.text()
  let cuerpo: Trabajo = {}
  try { cuerpo = JSON.parse(texto) as Trabajo } catch { /* un 500 puede venir en texto plano */ }
  const detalle = typeof cuerpo.detail === 'string' ? cuerpo.detail : cuerpo.detail?.message
  return { r, cuerpo, mensaje: detalle ?? cuerpo.error?.message ?? (texto.slice(0, 300) || r.statusText) }
}

export async function POST(req: Request) {
  const form = await req.formData().catch(() => undefined)
  const nombre = form?.get('nombre')
  const archivo = form?.get('archivo')
  if (typeof nombre !== 'string' || !(archivo instanceof File)) return falla(400, 'Falta el archivo')
  const tipo = tipoOcr(nombre)
  if (!tipo) return falla(400, 'El OCR no lee este documento')
  if (archivo.size > MAX_BYTES) return falla(413, 'Pesa más de 4 MB')
  const datos = new Uint8Array(await archivo.arrayBuffer())
  const ext = extensionDe(datos)
  if (!ext) return falla(415, 'Usa una foto JPG o PNG, o un PDF')

  const cuerpo = new FormData()
  cuerpo.append('type', tipo)
  cuerpo.append('file', new Blob([datos], { type: TIPOS[ext] }), nombre)

  // La API no guarda nada: el resultado solo viene en esta respuesta.
  try {
    // Contesta con el resultado, o 504 si no terminó en 60 s (y entonces no guarda nada).
    const res = await pedir('/v1/documents?wait=60', { method: 'POST', body: cuerpo })
    if (!res.r.ok) return falla(res.r.status, res.mensaje)
    const t = res.cuerpo
    if (!t.result) return falla(502, t.error?.message ?? t.message ?? 'El OCR no regresó resultado')
    return NextResponse.json({
      mensaje: t.message, datos: t.result.data ?? {}, confianza: t.result.confidence ?? {},
      // People no manda `compare`: el aviso de que faltó con qué comparar no dice nada del documento.
      alertas: (t.result.alerts ?? []).filter(a => a.code !== 'compare_missing').map(a => a.message),
      cruces: (t.result.comparisons ?? []).flatMap(x => (x.qr !== undefined || x.sat !== undefined)
        ? [{ campo: x.field, contra: x.qr !== undefined ? 'el QR' : 'el SAT', coincide: x.matches }] : []),
    })
  } catch (e) {
    const tarde = e instanceof Error && e.name === 'TimeoutError'
    return falla(tarde ? 504 : 503, tarde ? 'El OCR tardó demasiado en contestar' : `No se pudo conectar con el OCR en ${URL_OCR}. ¿Está corriendo?`)
  }
}

/** ¿Hay OCR configurado? Sin `OCR_URL`, Chamba sigue con la subida simulada. */
export const GET = () => NextResponse.json({ activo: Boolean(process.env.OCR_URL) })

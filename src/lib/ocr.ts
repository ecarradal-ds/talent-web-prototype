// Qué se subió de verdad y con qué tipo lo lee la API de OCR. El nombre lo pone `subirArchivo`: documento + sufijo.

export const SUBIDO = /^[A-Z][A-Z-]{1,19}-[0-9a-f]{12}\.(jpg|png|webp|pdf)$/

/** Id del documento en People → `type` de la API. La licencia y el montacargas no los lee. */
const TIPO_OCR: Record<string, string> = {
  ine: 'ine', curp: 'curp', nss: 'nss', csf: 'tax_certificate', domicilio: 'proof_of_address', cuenta: 'bank_statement', acta: 'birth_certificate',
}

export const tipoOcr = (nombre: string): string | undefined =>
  SUBIDO.test(nombre) ? TIPO_OCR[nombre.replace(/-[0-9a-f]{12}\.\w+$/, '').toLowerCase()] : undefined

export interface Lectura {
  mensaje?: string; datos: Record<string, unknown>; confianza: Record<string, number>; alertas: string[]
  cruces: { campo: string; contra: string; coincide: boolean }[]
}
export type RespuestaOcr = { lectura: Lectura } | { status?: number; error: string }

const pedidas = new Map<string, Promise<RespuestaOcr>>()
/** Los archivos recién subidos, solo en memoria y solo mientras se leen: no se guardan en ningún lado. */
const aLaMano = new Map<string, File>()
export const tenerALaMano = (nombre: string, archivo: File) => { if (tipoOcr(nombre)) aLaMano.set(nombre, archivo) }
/** ¿Se subió en esta pantalla? Si no, ya no hay archivo que leer: valen los datos que se guardaron. */
export const seSubioAqui = (nombre: string) => aLaMano.has(nombre) || pedidas.has(nombre)

/** Una sola lectura por archivo (tarda); si falla se olvida, para poder reintentar. */
export function leerOcr(archivo: string) {
  let p = pedidas.get(archivo)
  if (!p) {
    const f = aLaMano.get(archivo)
    if (!f) return Promise.resolve<RespuestaOcr>({ error: 'El archivo ya no está aquí: súbelo otra vez o escribe los datos.' })
    const cuerpo = new FormData()
    cuerpo.append('nombre', archivo)
    cuerpo.append('archivo', f)
    p = fetch('/api/ocr', { method: 'POST', body: cuerpo })
      .then(async (r): Promise<RespuestaOcr> => {
        const c = await r.json().catch(() => null) as (Lectura & { error?: string }) | null
        return r.ok && c ? { lectura: c } : { status: r.status, error: c?.error ?? (r.statusText || 'Error sin mensaje') }
      })
      .catch((): RespuestaOcr => ({ error: 'No se pudo pedir la lectura' }))
      .then(res => { if ('error' in res) pedidas.delete(archivo); else aLaMano.delete(archivo); return res })
    pedidas.set(archivo, p)
  }
  return p
}

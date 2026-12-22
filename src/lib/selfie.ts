'use client'

/**
 * La selfie de la persona. Es la foto de su expediente en Odoo y la que Dayclock usa para reconocerla al
 * checar, así que tiene que salir igual para todos: fondo de un solo color, de frente, con buena luz y sin
 * accesorios. Se toma en vivo con la cámara frontal: no se puede subir de la galería, para que no llegue
 * editada, de otra persona ni hecha con IA.
 *
 * Al tomarla, la persona pica «Verificar foto» y se le dice «Tu foto cumple» o qué arreglar (M-27). Qué se revisa:
 *
 * Solo, al tomarla (ya en el prototipo, con los pixeles de la foto, `revisarFoto`):
 * - Luz: la cara (el centro del óvalo) no está oscura ni a contraluz.
 * - Fondo: las orillas, fuera del óvalo, son de un solo color.
 * - Que sea en vivo y no de la galería: solo se puede tomar con la cámara frontal (no hay botón de subir).
 *
 * Necesita un detector de rostro en el producto (aquí se da por bueno):
 * - De frente, con la cara completa y dentro del óvalo (una sola cara).
 * - Sin lentes, gorra, cubrebocas ni audífonos.
 * - Persona en vivo, no foto de una foto ni pantalla (prueba de vida: parpadeo o giro).
 * - Que sea la misma persona de la INE (comparar contra la foto de la INE); si no cuadra, RH lo ve en People.
 * - Sin edición ni filtros (detector de manipulación / IA).
 */

/** Las cuatro condiciones, en el orden en que se le explican. */
export const CONDICIONES_SELFIE = [
  { id: 'fondo', texto: 'Fondo de un solo color, como una pared lisa' },
  { id: 'frente', texto: 'De frente, mirando a la cámara, con la cara completa' },
  { id: 'luz', texto: 'Con buena luz, sin sombras en la cara ni luz detrás' },
  { id: 'accesorios', texto: 'Sin lentes, gorra, cubrebocas ni audífonos' },
] as const

export type CondicionSelfie = typeof CONDICIONES_SELFIE[number]['id']

/** Lo que se le dice cuando una condición no se cumple: qué pasó y qué hacer. */
export const ARREGLO: Record<CondicionSelfie, string> = {
  fondo: 'El fondo tiene cosas o varios colores. Párate frente a una pared lisa.',
  frente: 'No se ve tu cara de frente. Mira a la cámara y acomódate dentro del óvalo.',
  luz: 'Hay poca luz o tienes luz detrás. Ponte de frente a una ventana o a una lámpara.',
  accesorios: 'Parece que traes lentes, gorra o cubrebocas. Quítatelos para la foto.',
}

/** Tamaño de la foto que se guarda: suficiente para Dayclock, ligera para el teléfono. */
export const ANCHO = 360
export const ALTO = 450

const luz = (d: Uint8ClampedArray, i: number) => 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]

/**
 * Revisa luz y fondo de la foto. Luz: el brillo promedio de la cara (el centro) no puede ser muy bajo, ni
 * mucho menor que el del fondo (contraluz). Fondo: las orillas, fuera del óvalo, deben ser parejas.
 */
export function revisarFoto(ctx: CanvasRenderingContext2D, w: number, h: number): CondicionSelfie[] {
  const { data } = ctx.getImageData(0, 0, w, h)
  let cara = 0, nCara = 0
  const orillas: number[] = []
  for (let y = 0; y < h; y += 3) {
    for (let x = 0; x < w; x += 3) {
      const i = (y * w + x) * 4
      const v = luz(data, i)
      const dx = (x - w / 2) / (w * 0.3), dy = (y - h * 0.45) / (h * 0.3)
      if (dx * dx + dy * dy < 1) { cara += v; nCara++ }
      else if (x < w * 0.12 || x > w * 0.88 || y < h * 0.1) orillas.push(v)
    }
  }
  const promCara = nCara ? cara / nCara : 0
  const promFondo = orillas.reduce((a, b) => a + b, 0) / (orillas.length || 1)
  const desv = Math.sqrt(orillas.reduce((a, b) => a + (b - promFondo) ** 2, 0) / (orillas.length || 1))
  const fallas: CondicionSelfie[] = []
  if (promCara < 70 || promFondo - promCara > 60) fallas.push('luz')
  if (desv > 40) fallas.push('fondo')
  return fallas
}

/**
 * Una selfie de muestra para cuando no hay cámara (la vista de escritorio del prototipo): una silueta sobre
 * fondo liso, para que RH vea en People cómo llega.
 */
export function selfieDeMuestra(): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${ANCHO}" height="${ALTO}" viewBox="0 0 360 450"><rect width="360" height="450" fill="#e2e8f0"/><circle cx="180" cy="180" r="78" fill="#94a3b8"/><path d="M50 450c0-90 58-150 130-150s130 60 130 150z" fill="#94a3b8"/></svg>`
  return `data:image/svg+xml;base64,${btoa(svg)}`
}

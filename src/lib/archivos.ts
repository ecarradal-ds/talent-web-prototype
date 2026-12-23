// Qué archivos se aceptan y cómo se reconocen (igual en People y en Chamba).

/** Vercel no acepta peticiones de más de 4.5 MB: las fotos más pesadas se reducen antes de mandarlas. */
export const MAX_BYTES = 4 * 1024 * 1024

export const TIPOS = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', pdf: 'application/pdf' } as const

/** Por su contenido, no por lo que diga el nombre. */
export function extensionDe(d: Uint8Array): keyof typeof TIPOS | undefined {
  const empieza = (...b: number[]) => b.every((x, i) => d[i] === x)
  if (empieza(0xff, 0xd8, 0xff)) return 'jpg'
  if (empieza(0x89, 0x50, 0x4e, 0x47)) return 'png'
  if (empieza(0x25, 0x50, 0x44, 0x46, 0x2d)) return 'pdf'
}

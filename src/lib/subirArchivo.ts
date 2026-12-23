import { MAX_BYTES, extensionDe } from '@/lib/archivos'
import { tenerALaMano } from '@/lib/ocr'

/** El lado más largo de una foto reducida, de más a menos: con el primero el OCR lee de sobra. */
const LADOS = [2400, 1800, 1200]

/** Una foto que pesa de más se vuelve a guardar como JPG más chico. Un PDF no se puede reducir aquí. */
async function reducir(archivo: File): Promise<File> {
  if (archivo.size <= MAX_BYTES) return archivo
  if (!archivo.type.startsWith('image/')) throw new Error('El PDF pesa más de 4 MB. Sube uno más ligero o una foto.')
  const foto = await createImageBitmap(archivo).catch(() => null)
  if (!foto) throw new Error('No se pudo abrir la foto')
  try {
    for (const lado of LADOS) {
      const escala = Math.min(1, lado / Math.max(foto.width, foto.height))
      const lienzo = document.createElement('canvas')
      lienzo.width = Math.round(foto.width * escala)
      lienzo.height = Math.round(foto.height * escala)
      const pincel = lienzo.getContext('2d')
      if (!pincel) break
      // Fondo blanco: un PNG transparente quedaría negro al pasarlo a JPG.
      pincel.fillStyle = 'white'
      pincel.fillRect(0, 0, lienzo.width, lienzo.height)
      pincel.drawImage(foto, 0, 0, lienzo.width, lienzo.height)
      const jpg = await new Promise<Blob | null>(listo => lienzo.toBlob(listo, 'image/jpeg', 0.85))
      if (jpg && jpg.size <= MAX_BYTES) return new File([jpg], 'foto.jpg', { type: 'image/jpeg' })
    }
  } finally {
    foto.close()
  }
  throw new Error('La foto pesa demasiado')
}

/**
 * Recibe el archivo y regresa el nombre con el que queda. El prototipo no guarda documentos: se queda en la memoria de
 * esta pantalla solo para que el OCR lo lea (`leerOcr`), y después se ve una imagen de ejemplo. En el producto irá a un
 * almacén de archivos.
 */
export async function subirArchivo(archivo: File, documento = 'ine'): Promise<string> {
  const listo = await reducir(archivo)
  const ext = extensionDe(new Uint8Array(await listo.slice(0, 8).arrayBuffer()))
  if (!ext) throw new Error('Usa una foto JPG o PNG, o un PDF')
  // Los que crea RH traen espacios, acentos o números en su id («nuevo:Título universitario»): en el nombre van solo letras.
  const id = documento.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toUpperCase().replace(/[^A-Z]+/g, '-').replace(/^-/, '').slice(0, 20).replace(/-$/, '')
  const azar = [...crypto.getRandomValues(new Uint8Array(6))].map(b => b.toString(16).padStart(2, '0')).join('')
  const nombre = `${id.length < 2 ? 'DOC' : id}-${azar}.${ext}`
  tenerALaMano(nombre, listo)
  return nombre
}

export const ACEPTA = 'image/jpeg,image/png,application/pdf'

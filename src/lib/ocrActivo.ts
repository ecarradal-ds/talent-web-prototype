'use client'

import { useSyncExternalStore } from 'react'

// ¿Está prendida la lectura de documentos (`OCR_URL`)? Si no, la subida se simula, como siempre en la demo publicada.
// Mientras no se sabe es `undefined`: no se deja subir, para no simular un documento que sí se iba a leer.
let activo: boolean | undefined
let pedido = false
const oyentes = new Set<() => void>()

const suscribir = (f: () => void) => {
  oyentes.add(f)
  if (!pedido) {
    pedido = true
    fetch('/api/ocr').then(r => r.json() as Promise<{ activo?: boolean }>)
      .then(r => { activo = Boolean(r.activo); oyentes.forEach(o => o()) })
      .catch(() => { pedido = false; activo = false; oyentes.forEach(o => o()) })
  }
  return () => { oyentes.delete(f) }
}
export const useOcrActivo = () => useSyncExternalStore(suscribir, () => activo, () => undefined)

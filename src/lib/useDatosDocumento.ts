'use client'

// Lee un documento recién subido y guarda sus datos solos si salieron completos y bien. Si algo falta o el OCR
// falla, regresa los campos para llenarlos a mano. Igual en People y en Chamba (`src/lib/useDatosDocumento.ts`).

import { useEffect, useRef, useState } from 'react'
import { camposDe, completo, desdeOcr, type DatosDocumento, type ValoresDoc } from './datosDocumento'
import { leerOcr, seSubioAqui, tipoOcr } from './ocr'

export type EstadoLectura = 'leyendo' | 'guardado' | 'incompleto' | 'fallo' | 'sin-archivo'

export function useDatosDocumento({ doc, archivo, guardados, por, guardar }: {
  doc: string; archivo?: string; guardados?: DatosDocumento; por: DatosDocumento['por']; guardar: (d: DatosDocumento) => void
}) {
  const campos = camposDe(doc)
  const vigentes = guardados && (!archivo || guardados.archivo === archivo) ? guardados : undefined
  const [lectura, setLectura] = useState<{ archivo: string; valores: ValoresDoc; mensaje?: string; fallo: boolean }>()
  const [intento, setIntento] = useState(0)
  const alGuardar = useRef(guardar)
  useEffect(() => { alGuardar.current = guardar })
  const leer = campos.length > 0 && !vigentes && archivo && tipoOcr(archivo) && seSubioAqui(archivo) ? archivo : undefined

  useEffect(() => {
    if (!leer) return
    let vivo = true
    void leerOcr(leer).then(r => {
      if (!vivo) return
      const valores = 'lectura' in r ? desdeOcr(doc, r.lectura.datos) : {}
      if (completo(doc, valores)) alGuardar.current({ archivo: leer, valores, origen: 'ocr', por, ms: Date.now() })
      setLectura({ archivo: leer, valores, mensaje: 'lectura' in r ? r.lectura.mensaje : r.error, fallo: Object.keys(valores).length === 0 })
    })
    return () => { vivo = false }
  }, [leer, doc, por, intento])

  const leida = lectura && lectura.archivo === archivo ? lectura : undefined
  const estado: EstadoLectura = vigentes ? 'guardado' : !archivo ? 'sin-archivo' : leer && !leida ? 'leyendo' : leida && !leida.fallo ? 'incompleto' : 'fallo'
  return {
    campos, estado, vigentes,
    valores: vigentes?.valores ?? leida?.valores ?? {},
    mensaje: leida?.mensaje,
    /** Todavía tenemos el archivo en esta pantalla: se puede volver a leer. */
    sePuedeLeer: Boolean(archivo && seSubioAqui(archivo)),
    reintentar: () => { setLectura(undefined); setIntento(n => n + 1) },
    aMano: (valores: ValoresDoc) => guardar({ ...(archivo ? { archivo } : {}), valores, origen: 'mano', por, ms: Date.now() }),
  }
}

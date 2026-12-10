import { NextResponse } from 'next/server'
import { db } from './mongo'
import { fusionarTexto } from '../fusion'

// API de estado (clave → valor) que usa `src/lib/sincronia.ts`. `v` es la hora del servidor en ms:
// el cliente pide «lo que cambió desde v». Borrar deja la clave con valor null para que se entere el resto.
//
// Al guardar no gana el último: el cliente manda su valor y la base de la que partió, y aquí se aplica
// solo lo que él cambió sobre lo que ya hay (`src/lib/fusion.ts`). Cada documento lleva una revisión `r`
// para que dos guardados de la misma clave al mismo tiempo no se pisen: si otro escribió en medio,
// se vuelve a leer y a fusionar. Este archivo es igual en People y en Chamba.

interface Doc { _id: string; valor: string | null; v: number; r?: number }
interface CambioEntrante { clave: string; valor: string | null; base?: string | null }

export async function leerEstado(coleccion: string, req: Request) {
  const desde = Number(new URL(req.url).searchParams.get('desde') ?? 0) || 0
  const docs = await (await db()).collection<Doc>(coleccion)
    .find(desde ? { v: { $gte: desde } } : {})
    .toArray()
  return NextResponse.json({ cambios: docs.map(d => ({ clave: d._id, valor: d.valor, v: d.v })) })
}

export async function guardarEstado(coleccion: string, req: Request) {
  const { cambios } = (await req.json()) as { cambios?: CambioEntrante[] }
  if (!Array.isArray(cambios) || !cambios.length) return NextResponse.json({ ok: true, guardados: [] })
  const col = (await db()).collection<Doc>(coleccion)
  const guardados: { clave: string; valor: string | null; v: number }[] = []

  for (const c of cambios) {
    if (typeof c.clave !== 'string' || c.clave.length >= 200) continue
    const valor = c.valor ?? null
    for (let intento = 0; ; intento++) {
      const actual = await col.findOne({ _id: c.clave })
      // Sin `base` (cliente viejo) o borrado: gana lo que llega.
      const final = valor === null || !('base' in c) ? valor : fusionarTexto(c.base, valor, actual?.valor)
      const v = Math.max(Date.now(), (actual?.v ?? 0) + 1)
      const r = (actual?.r ?? 0) + 1
      try {
        const res = actual
          ? await col.updateOne({ _id: c.clave, ...(actual.r === undefined ? { r: { $exists: false } } : { r: actual.r }) }, { $set: { valor: final, v, r } })
          : await col.insertOne({ _id: c.clave, valor: final, v, r }).then(() => ({ matchedCount: 1 }))
        if (res.matchedCount === 1) { guardados.push({ clave: c.clave, valor: final, v }); break }
      } catch (e) {
        if ((e as { code?: number }).code !== 11000) throw e // 11000: otro lo creó al mismo tiempo
      }
      if (intento >= 8) throw new Error(`No se pudo guardar ${c.clave}: demasiados cambios al mismo tiempo`)
    }
  }
  return NextResponse.json({ ok: true, guardados })
}

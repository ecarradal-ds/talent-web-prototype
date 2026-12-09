import { NextResponse } from 'next/server'
import { db } from './mongo'

// API de estado (clave → valor) que usa `src/lib/sincronia.ts`. `v` es la hora del servidor en ms:
// el cliente pide «lo que cambió desde v». Borrar deja la clave con valor null para que se entere el resto.

interface Doc { _id: string; valor: string | null; v: number }

export async function leerEstado(coleccion: string, req: Request) {
  const desde = Number(new URL(req.url).searchParams.get('desde') ?? 0) || 0
  const docs = await (await db()).collection<Doc>(coleccion)
    .find(desde ? { v: { $gte: desde } } : {})
    .toArray()
  return NextResponse.json({ cambios: docs.map(d => ({ clave: d._id, valor: d.valor, v: d.v })) })
}

export async function guardarEstado(coleccion: string, req: Request) {
  const { cambios } = (await req.json()) as { cambios?: { clave: string; valor: string | null }[] }
  if (!Array.isArray(cambios) || !cambios.length) return NextResponse.json({ ok: true })
  const v = Date.now()
  await (await db()).collection<Doc>(coleccion).bulkWrite(cambios
    .filter(c => typeof c.clave === 'string' && c.clave.length < 200)
    .map(c => ({ updateOne: { filter: { _id: c.clave }, update: { $set: { valor: c.valor ?? null, v } }, upsert: true } })))
  return NextResponse.json({ ok: true, v })
}

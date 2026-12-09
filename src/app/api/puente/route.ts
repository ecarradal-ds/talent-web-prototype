import { NextResponse } from 'next/server'
import { COL, db } from '@/lib/servidor/mongo'

// Puente con People por la base: Chamba publica lo que hace la persona (doc `chamba`) y lee lo que publica RH (doc `web`).

export const dynamic = 'force-dynamic'

interface Doc { _id: string; datos: unknown; v: number }

export async function GET() {
  const doc = await (await db()).collection<Doc>(COL.puente).findOne({ _id: 'web' })
  return NextResponse.json({ datos: doc?.datos ?? null, v: doc?.v ?? 0 })
}

export async function PUT(req: Request) {
  const datos = await req.json()
  const v = Date.now()
  await (await db()).collection<Doc>(COL.puente).updateOne({ _id: 'chamba' }, { $set: { datos, v } }, { upsert: true })
  return NextResponse.json({ ok: true, v })
}
